# دیتابیس‌ها و ذخیره‌سازی در اکوسیستم Go

برای کار با دیتابیس‌ها در Go، `database/sql` پایهٔ مشترک است (به [کتابخانه استاندارد database/sql](../stdlib/database-sql.md) مراجعه کنید). در این سند Driverها، ابزارهای Migration، `sqlc`، ORMها و Redis را معرفی می‌کنیم.

## ‏Driverها

| دیتابیس | Driver پیشنهادی | نکته |
| --- | --- | --- |
| PostgreSQL | `github.com/jackc/pgx/v5` (نسخهٔ `stdlib` برای `database/sql` یا API Native) | سریع و کامل؛ پشتیبانی از Batch، COPY و Types |
| MySQL/MariaDB | `github.com/go-sql-driver/mysql` | رایج‌ترین Driver |
| SQLite | `modernc.org/sqlite` (خالص Go) یا `github.com/mattn/go-sqlite3` (Cgo) | نسخهٔ خالص Go برای Cross Compile ساده‌تر |
| SQL Server | `github.com/microsoft/go-mssqldb` | — |
| CockroachDB | `pgx` یا Driver مخصوص | سازگار با PostgreSQL |

```go
import (
    "database/sql"

    _ "github.com/jackc/pgx/v5/stdlib"
)

db, err := sql.Open("pgx", dsn)
```

## ‏Migration

‏Schema را با ابزار Migration مدیریت کنید، نه با SQL دستی:

| ابزار | توضیح |
| --- | --- |
| `golang-migrate/migrate` | ساده و رایج؛ فایل‌های `up`/`down` |
| `pressly/goose` | پشتیبانی از Go Migration و SQL |
| `ariga.io/atlas` | اعلانی (Declarative) و قدرتمند |

```sh
# نمونه با golang-migrate
go install -tags 'postgres' github.com/golang-migrate/migrate/v4/cmd/migrate@latest
migrate -path ./migrations -database "$DATABASE_URL" up
migrate -path ./migrations -database "$DATABASE_URL" down 1
```

- ‏Migrationها باید Idempotent یا قابل Rollback باشند و در Git Version شوند.
- در Production قبل از اجرا، Backup و تست Migration روی کپی داده را فراموش نکنید.

## ‏sqlc (تولید کد Type-Safe از SQL)

‏`sqlc` SQL شما را می‌خواند و Structها و توابع Type-Safe تولید می‌کند؛ تعادل خوبی بین Control روی SQL و Type Safety است.

```yaml
# sqlc.yaml
version: "2"
sql:
  - engine: "postgresql"
    schema: "migrations"
    queries: "internal/db/queries"
    gen:
      go:
        package: "dbgen"
        out: "internal/db/dbgen"
```

```sql
-- internal/db/queries/user.sql
-- name: GetUser :one
SELECT id, name FROM users WHERE id = $1;

-- name: CreateUser :one
INSERT INTO users (name) VALUES ($1) RETURNING id, name;
```

```sh
go install github.com/sqlc-dev/sqlc/cmd/sqlc@latest
sqlc generate
```

```go
user, err := queries.GetUser(ctx, id)
if err != nil {
    if errors.Is(err, sql.ErrNoRows) {
        // NotFound
    }
    return err
}
```

- مزیت: SQL واقعی را می‌نویسید، کد تکراری Scan و Query را تولید می‌شود، خطاهای تایپ زودتر پیدا می‌شوند.
- عیب: برای Queryهای داینامیک پیچیده ممکن است به SQL Builder یا دستی نیاز داشته باشید.

## ‏ORMها

| ابزار | ویژگی‌ها |
| --- | --- |
| `gorm` | ORM کامل، Associationها، Auto Migration، Community بزرگ |
| `ent` | Schema-as-Code، Graph API، Type-Safe، مناسب پروژه‌های بزرگ‌تر |

- ‏ORM برای CRUD ساده سرعت توسعه می‌دهد، اما برای Queryهای پیچیده و Performance-critical، SQL مستقیم/`sqlc` را در نظر بگیرید.
- از N+1 Query با Preload/Join جلوگیری کنید.
- در SQL، همیشه Placeholder و Parameter استفاده کنید تا از SQL Injection جلوگیری شود.

## ‏Redis و NoSQL

```go
import "github.com/redis/go-redis/v9"

rdb := redis.NewClient(&redis.Options{
    Addr: "localhost:6379",
})

ctx := context.Background()
if err := rdb.Set(ctx, "key", "value", time.Minute).Err(); err != nil {
    return err
}
val, err := rdb.Get(ctx, "key").Result()
```

- ‏`go-redis` برای Redis رایج است.
- برای MongoDB از `go.mongodb.org/mongo-driver` و برای Elasticsearch از Client رسمی یا `olivere/elastic` استفاده کنید.
- برای Message Queue: `nats-io/nats.go`، `segmentio/kafka-go`، `rabbitmq/amqp091-go`.
- همیشه Timeout و Connection Pool را تنظیم کنید.

## تست دیتابیس

- برای Integration Test می‌توانید از `testcontainers-go` یا `ory/dockertest` استفاده کنید.
- برای Unit Test، Repository را با Interface جدا کنید و Fake بسازید.
- دیتابیس واقعی را در CI با Docker Service راه‌اندازی کنید.

## اشتباهات رایج

- استفاده از Connection جدید به‌جای `sql.DB` مشترک.
- اجرای Migration در زمان Startup بدون کنترل همزمانی چند Instance (از ابزار Migration یا Lock استفاده کنید).
- ‏ORM برای همه چیز و افت Performance.
- ‏Query داینامیک با `fmt.Sprintf` و خطر SQL Injection.
- نداشتن Index مناسب و N+1 Query.
- ذخیرهٔ Secretها در کد یا Repo.

## تمرین

1. یک جدول با `golang-migrate` ایجاد کنید و یک Repository با `database/sql` بنویسید.
2. همان Queryها را با `sqlc` تولید کنید و کد را مقایسه کنید.
3. یک مدل ساده با GORM یا Ent بسازید و تفاوت کد و Performance را بررسی کنید.
4. یک Cache ساده با Redis برای یک Endpoint بنویسید و TTL را تست کنید.
5. با `testcontainers-go` یک PostgreSQL موقت برای Integration Test راه‌اندازی کنید.

## منابع رسمی

- ‏https://go.dev/doc/database/
- ‏https://pkg.go.dev/database/sql
- ‏https://github.com/jackc/pgx
- ‏https://github.com/golang-migrate/migrate
- ‏https://sqlc.dev/
- ‏https://gorm.io/docs/
- ‏https://entgo.io/docs/
- ‏https://redis.uptrace.dev/
