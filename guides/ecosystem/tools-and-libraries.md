# ابزارها و کتابخانه‌های پرکاربرد Go

در این سند دسته‌بندی‌شده‌ای از ابزارها و کتابخانه‌هایی را می‌بینید که در پروژه‌های واقعی Go رایج‌اند. همیشه قبل از اضافه کردن Dependency، از کتابخانهٔ استاندارد شروع کنید و معیارهای [اکوسیستم](README.md) را بسنجید.

## ابزارهای توسعه

| ابزار | کاربرد | نصب / لینک |
| --- | --- | --- |
| `gofmt` / `goimports` | فرمت و مرتب‌سازی Import | داخلی / `golang.org/x/tools/cmd/goimports` |
| `go vet` | تحلیل ایستای پایه | داخلی |
| `staticcheck` | Linter قوی | `honnef.co/go/tools/cmd/staticcheck` |
| `golangci-lint` | Meta-linter | [راهنما](../../tools/lint/golangci-lint.md) |
| `gosec` | بررسی امنیتی | [راهنما](../../tools/lint/gosec.md) |
| `govulncheck` | آسیب‌پذیری وابستگی‌ها | [راهنما](../../tools/lint/govulncheck.md) |
| `dlv` (Delve) | دیباگر | [راهنما](debugging-profiling.md) |
| `air` | Hot Reload برای توسعه | `github.com/air-verse/air` |
| `goreleaser` | Release خودکار Multi-platform | `github.com/goreleaser/goreleaser` |
| `mockery` / `gomock` | تولید Mock | `github.com/vektra/mockery` / `go.uber.org/mock` |
| `stringer` | تولید `String()` برای Enum | `golang.org/x/tools/cmd/stringer` |
| `protoc` + `buf` | تولید کد gRPC/Protobuf | [راهنما](http-grpc.md) |

## دستورهای مفید Go

- ‏`go generate ./...`: اجرای Directiveهای `//go:generate` برای تولید کد. مثال: `//go:generate stringer -type=Status`.
- ‏`go embed` (`//go:embed`): قرار دادن فایل‌های استاتیک در Binary ([io/os/filepath](../stdlib/io-os-filepath.md)).
- ‏`go work`: مدیریت چند ماژول در Workspace ([ساختار پروژه](../practices/project-structure.md)).
- ‏`go tool`: ابزارهای داخلی مثل `pprof`، `trace`، `cover`، `vet`.
- ‏`go env -w`: ذخیرهٔ تنظیمات محیطی Go.
- ‏`go clean -cache` / `go clean -testcache`: پاک کردن Cache.

## کتابخانه‌های پرکاربرد بر اساس دسته

### ‏CLI

- ‏`github.com/spf13/cobra` — ساخت CLIهای زیرفرمان‌دار (مثل kubectl).
- ‏`github.com/urfave/cli/v3` — CLI سبک و ساده.
- ‏`flag` (کتابخانه استاندارد) برای ابزارهای کوچک.

### ‏Config و Environment

- ‏`github.com/spf13/viper` — پشتیبانی از YAML/JSON/ENV و Watch.
- ‏`github.com/caarlos0/env/v11` — خواندن Config از Environment Variable.
- برای پروژه‌های ساده `os.LookupEnv` + Struct کافی است.

### ‏Logging و Observability

- ‏`log/slog` (استاندارد، Go 1.21+) — Structured Logging.
- ‏`go.uber.org/zap` و `github.com/rs/zerolog` — لاگ پرسرعت برای حجم بالا.
- ‏`go.opentelemetry.io/otel` — Tracing، Metrics و Logs (OpenTelemetry).
- ‏`github.com/prometheus/client_golang` — متریک Prometheus.

### ‏Testing و Assertions

- ‏`testing` (استاندارد) — پایهٔ تست‌ها.
- ‏`github.com/stretchr/testify` — Assert/Require و Mock.
- ‏`github.com/google/go-cmp` — مقایسهٔ دقیق Structها با Diff.
- ‏`github.com/air-verse/air` (توسعه) — Hot Reload.

### ‏HTTP و Microservice

- ‏`net/http` (استاندارد) + `chi` (`github.com/go-chi/chi/v5`).
- ‏`github.com/gin-gonic/gin`، `github.com/labstack/echo/v4` — Frameworkهای محبوب.
- ‏`github.com/go-playground/validator/v10` — اعتبارسنجی.
- ‏`google.golang.org/grpc` و `connectrpc.com/connect` — RPC.
- ‏`golang.org/x/time/rate` — Rate Limiting.

### دیتابیس

- ‏`github.com/jackc/pgx/v5` — PostgreSQL.
- ‏`github.com/jmoiron/sqlx` — راحتی بیشتر روی `database/sql`.
- ‏`github.com/sqlc-dev/sqlc` و `gorm.io/gorm` و `entgo.io/ent` — Query/Toolkit/ORM.
- ‏`github.com/golang-migrate/migrate`، `github.com/pressly/goose/v3` — Migration.
- ‏`github.com/redis/go-redis/v9` — Redis.

### ‏Dependency Injection

- ‏`github.com/google/wire` — تولید کد برای Wiring.
- ‏`go.uber.org/fx` — Framework DI با Lifecycle.
- برای پروژه‌های کوچک، Constructor Injection دستی در `main` کافی است.

### ابزارهای کاربردی دیگر

- ‏`golang.org/x/sync` — `errgroup`، `singleflight`، `semaphore`.
- ‏`golang.org/x/time/rate` — Rate Limiter.
- ‏`github.com/cenkalti/backoff/v4` — Retry با Backoff.
- ‏`github.com/google/uuid` — UUID.
- ‏`github.com/golang-jwt/jwt/v5` — JWT.
- ‏`github.com/rs/cors` — CORS Middleware.
- ‏`github.com/joho/godotenv` — بارگذاری `.env` در توسعه.

## اشتباهات رایج

- اضافه کردن کتابخانه برای کاری که کتابخانهٔ استاندارد بهتر انجام می‌دهد (مثلاً Router سنگین برای یک API ساده).
- استفاده از کتابخانه‌های بدون نگهداری فعال یا با Dependency زیاد.
- نادیده گرفتن Context و Timeout در کتابخانه‌ها.
- وارد کردن چند کتابخانهٔ هم‌پوشان (مثلاً دو Logger یا دو ORM) بدون دلیل.
- استفاده از نسخه‌های قدیمی Major بدون بررسی Migration Guide.

## تمرین

1. یک CLI با `cobra` و Config با `env` بنویسید.
2. یک پروژه با `sqlc` + `pgx` + `golang-migrate` بسازید.
3. برای یک Client HTTP، Retry با Backoff و Rate Limiter اضافه کنید.
4. یک سرور gRPC را با OpenTelemetry Tracing و Logging (`slog`) مجهز کنید.
5. با `go generate` و `stringer` برای یک Enum متد `String()` تولید کنید.

## منابع رسمی

- ‏https://pkg.go.dev/golang.org/x/sync
- ‏https://pkg.go.dev/golang.org/x/time/rate
- ‏https://pkg.go.dev/log/slog
- ‏https://opentelemetry.io/docs/languages/go/
- ‏https://golangci-lint.run/
- ‏https://sqlc.dev/
- ‏https://gorm.io/
- ‏https://entgo.io/
