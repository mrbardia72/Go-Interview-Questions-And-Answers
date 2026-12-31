# ‏database/sql: کار با دیتابیس‌ها در Go

پکیج `database/sql` یک Interface مشترک برای کار با دیتابیس‌های رابطهای (SQL) فراهم می‌کند. برای هر دیتابیس یک Driver لازم است که با `import _` و نام Driver Register می‌شود.

## نصب Driverها

```sh
# PostgreSQL (pgx)
go get github.com/jackc/pgx/v5
go get github.com/jackc/pgx/v5/stdlib

# MySQL
go get github.com/go-sql-driver/mysql

# SQLite (خالص Go)
go get modernc.org/sqlite
```

```go
import (
    "database/sql"

    _ "github.com/jackc/pgx/v5/stdlib" // PostgreSQL
    // _ "github.com/go-sql-driver/mysql" // MySQL
    // _ "modernc.org/sqlite"             // SQLite
)
```

## اتصال و Connection Pool

```go
db, err := sql.Open("pgx", "postgres://user:pass@localhost:5432/app?sslmode=disable")
if err != nil {
    return err
}
defer db.Close()

// sql.Open اتصال برقرار نمی‌کند؛ برای تست اتصال از PingContext استفاده کنید
ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
defer cancel()
if err := db.PingContext(ctx); err != nil {
    return err
}

// تنظیم Connection Pool
db.SetMaxOpenConns(25)
db.SetMaxIdleConns(25)
db.SetConnMaxLifetime(5 * time.Minute)
db.SetConnMaxIdleTime(2 * time.Minute)
```

- ‏`sql.DB` را یک بار در طول برنامه بسازید و بین Goroutineها به اشتراک بگذارید؛ خودش Connection Pool ایمن برای استفادهٔ هم‌زمان است.
- ‏`sql.Open` فقط Config را Validate می‌کند و اتصال واقعی با اولین Query یا `Ping` برقرار می‌شود.
- در Production `SetMaxOpenConns`، `SetMaxIdleConns` و `SetConnMaxLifetime` را با توجه به دیتابیس و بار کاری تنظیم کنید.

## ‏Query، QueryRow و Exec

```go
func getUser(ctx context.Context, db *sql.DB, id int) (string, error) {
    var name string
    err := db.QueryRowContext(ctx, `SELECT name FROM users WHERE id = $1`, id).Scan(&name)
    if errors.Is(err, sql.ErrNoRows) {
        return "", ErrNotFound
    }
    if err != nil {
        return "", err
    }
    return name, nil
}

func listUsers(ctx context.Context, db *sql.DB) ([]string, error) {
    rows, err := db.QueryContext(ctx, `SELECT name FROM users ORDER BY id`)
    if err != nil {
        return nil, err
    }
    defer rows.Close()

    var names []string
    for rows.Next() {
        var name string
        if err := rows.Scan(&name); err != nil {
            return nil, err
        }
        names = append(names, name)
    }
    if err := rows.Err(); err != nil {
        return nil, err
    }
    return names, nil
}

func createUser(ctx context.Context, db *sql.DB, name string) (int64, error) {
    res, err := db.ExecContext(ctx, `INSERT INTO users (name) VALUES ($1)`, name)
    if err != nil {
        return 0, err
    }
    return res.LastInsertId()
}
```

- ‏Placeholderها بین Driverها متفاوت‌اند: PostgreSQL از `$1`، MySQL و SQLite از `?`.
- هیچ‌وقت Query را با `fmt.Sprintf` با مقادیر کاربر بسازید (خطر SQL Injection)؛ همیشه از Placeholder و Parameter استفاده کنید.
- همیشه `rows.Close()` و `rows.Err()` را بررسی کنید.
- برای Queryی که حداکثر یک ردیف برمی‌گرداند از `QueryRowContext` استفاده کنید؛ `sql.ErrNoRows` را جداگانه مدیریت کنید.

## مقادیر NULL و اسکن

```go
type User struct {
    ID    int
    Name  string
    Email *string // NULL ممکن است
}

var email sql.NullString
err := db.QueryRowContext(ctx, `SELECT email FROM users WHERE id = $1`, id).Scan(&email)
if err != nil {
    return err
}
if email.Valid {
    // استفاده از email.String
}
```

- برای فیلدهای Nullable از Pointer، `sql.NullString`/`sql.NullInt64`/`sql.NullTime` یا `sql.Null[T]` (Go 1.22+) استفاده کنید.
- ‏`Scan` تعداد و ترتیب ستون‌ها را باید دقیقاً مطابق Query بدهید.

## ‏Transactionها

```go
func transfer(ctx context.Context, db *sql.DB, from, to int, amount int64) error {
    tx, err := db.BeginTx(ctx, &sql.TxOptions{Isolation: sql.LevelDefault})
    if err != nil {
        return err
    }
    defer tx.Rollback() // اگر Commit موفق شود، Rollback خطای ErrTxDone می‌دهد که نادیده گرفته می‌شود

    if _, err := tx.ExecContext(ctx, `UPDATE accounts SET balance = balance - $1 WHERE id = $2`, amount, from); err != nil {
        return err
    }
    if _, err := tx.ExecContext(ctx, `UPDATE accounts SET balance = balance + $1 WHERE id = $2`, amount, to); err != nil {
        return err
    }

    if err := tx.Commit(); err != nil {
        return err
    }
    return nil
}
```

- ‏Transaction را از `db.BeginTx` شروع کنید، نه با `db.Exec("BEGIN")`.
- ‏`defer tx.Rollback()` را بعد از `BeginTx` بگذارید تا در صورت خطا یا Panic، Transaction باز نماند.
- در Transactionها همان `tx` را برای همهٔ Queryها استفاده کنید.

## ‏Context و Timeout

همیشه از نسخه‌های `Context` استفاده کنید:

```go
ctx, cancel := context.WithTimeout(context.Background(), 3*time.Second)
defer cancel()

row := db.QueryRowContext(ctx, `SELECT count(*) FROM users`)
```

- این کار از بلوکه شدن نامحدود Query و در نتیجه اشغال Connection Pool جلوگیری می‌کند.
- ‏Chain کردن Timeoutها (HTTP Request Context به دیتابیس) باعث می‌شود در صورت Cancel شدن Request، Query هم لغو شود.

## ‏Migration و ابزارها

- تغییر Schema را با ابزار Migration مدیریت کنید؛ مثل `golang-migrate/migrate`، `pressly/goose` یا `atlas`.
- برای تولید کد Type-Safe از Queryها می‌توانید از `sqlc` استفاده کنید (جزئیات در [اکوسیستم دیتابیس](../ecosystem/databases.md)).
- ‏ORMهایی مثل GORM و Ent برای CRUDهای ساده سریع‌اند، اما برای Queryهای پیچیده و Performance بهتر است SQL مستقیم یا `sqlc` را در نظر بگیرید.

## اشتباهات رایج

- باز کردن `sql.DB` در هر Request (ساخت Pool جدید)؛ آن را یک بار بسازید و تزریق کنید.
- فراموش کردن `rows.Close()` یا بررسی نکردن `rows.Err()`.
- ساختن Query با `Sprintf` و مقادیر کاربر (SQL Injection).
- استفاده از `db.Exec("BEGIN")` به‌جای `BeginTx`.
- عدم تنظیم Connection Pool در Production و اتمام Connectionها.
- نادیده گرفتن Context و Timeout برای Queryها.

## تمرین

1. یک جدول `users` بسازید و عملیات CRUD را با `database/sql` پیاده‌سازی کنید.
2. یک Transaction برای انتقال وجه بین دو حساب بنویسید و Rollback را تست کنید.
3. یک Query با `errors.Is(err, sql.ErrNoRows)` مدیریت کنید و پاسخ مناسب برگردانید.
4. برای Queryهای خود `context.WithTimeout` بگذارید و لغو شدن Query را مشاهده کنید.
5. اتصال به SQLite در تست‌های Unit با `modernc.org/sqlite` و Migration ساده.

## منابع رسمی

- ‏https://pkg.go.dev/database/sql
- ‏https://go.dev/doc/database/
- ‏https://go.dev/doc/database/open-handle
- ‏https://go.dev/doc/database/manage-connections
- ‏https://go.dev/doc/database/querying
- ‏https://go.dev/doc/database/execute-transactions
