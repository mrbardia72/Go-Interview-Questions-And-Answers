# ‏Makefile Templates

این پوشه سه نمونهٔ آمادهٔ `Makefile` برای پروژه‌های Go دارد. همهٔ آن‌ها از POSIX `sh` استفاده می‌کنند و با `make` روی Linux/macOS (و WSL/Git Bash در Windows) کار می‌کنند.

## نحوهٔ استفاده

```sh
# یکی از Templateها را به ریشهٔ پروژه کپی کنید:
cp go-project-templates/makefiles/Makefile.standard Makefile

# سپس فهرست دستورها را ببینید:
make help
```

نکته: فایل‌های Makefile باید با Tab واقعی برای Recipeها ذخیره شوند؛ Templateها از قبل Tab دارند. اگر فایل را در ویرایشگر کپی/ویرایش کردید، Tabها را با Space جایگزین نکنید.

## مقایسهٔ سریع

| Target | basic | standard | advanced |
| --- | --- | --- | --- |
| `help` | ✅ | ✅ | ✅ |
| `build` | ✅ | ✅ | ✅ |
| `run` | ✅ | ✅ | ✅ |
| `test` | ✅ | ✅ | ✅ |
| `test-coverage` | ✅ | ✅ | ✅ |
| `bench` | ✅ | ✅ | ✅ |
| `fmt` | ✅ | ✅ | ✅ |
| `vet` | ✅ | ✅ | ✅ |
| `lint` | ✅ | ✅ | ✅ |
| `tidy` | ✅ | ✅ | ✅ |
| `clean` | ✅ | ✅ | ✅ |
| `install` | ✅ | ✅ | ✅ |
| `test-race` | — | ✅ | ✅ |
| `coverage-html` | — | ✅ | ✅ |
| `fmt-check` | — | ✅ | ✅ |
| `ci` | — | ✅ | ✅ |
| `build-all` | — | — | ✅ |
| `generate` | — | — | ✅ |
| `security` | — | — | ✅ |

## ‏Makefile.basic

### چه کاربردی دارد؟

نسخهٔ ساده و کم‌تنظیم برای پروژه‌های کوچک، اسکریپت‌ها و تمرین‌های یادگیری. فرض می‌کند پکیج `main` در ریشهٔ پروژه است (`PKG ?= .`).

### چه زمانی مناسب است؟

- برنامه‌های تک‌فایلی یا پکیج‌های کوچک
- وقتی نمی‌خواهید متغیرها و تنظیمات زیادی داشته باشید
- نمونه‌کد و پروژه‌های آموزشی

### نصب و پیش‌نیاز

```sh
cp go-project-templates/makefiles/Makefile.basic Makefile
```

- ‏`make` و `go` (بدون Dependency اضافه)
- برای `make lint` باید `golangci-lint` نصب باشد
- برای `make test-coverage` از `go tool cover` استفاده می‌شود (همراه Go)

### ‏Targetها

| Target | کار |
| --- | --- |
| `help` | نمایش فهرست Targetها |
| `build` | ساخت فایل اجرایی در `bin/<APP_NAME>` |
| `run` | اجرای برنامه با `go run` (آرگومان‌ها با `ARGS`) |
| `test` | اجرای همهٔ تست‌ها |
| `test-coverage` | تست با Coverage و نمایش درصد هر تابع |
| `bench` | اجرای Benchmarkها با `-benchmem` |
| `fmt` | فرمت کد با `go fmt ./...` |
| `vet` | اجرای `go vet ./...` |
| `lint` | اجرای `golangci-lint run ./...` |
| `tidy` | `go mod tidy` |
| `clean` | حذف `bin/`، `coverage.out` و `coverage.html` |
| `install` | `go install` (نصب در `GOBIN`/`GOPATH/bin`) |

### شخصی‌سازی

```sh
# نام و مسیر پکیج main را عوض کنید
make build APP_NAME=api PKG=./cmd/api

# یا مقادیر را داخل Makefile تغییر دهید:
# APP_NAME ?= app
# PKG      ?= ./cmd/api
```

- ‏`APP_NAME`: نام فایل خروجی
- ‏`BIN_DIR`: پوشهٔ خروجی (پیش‌فرض `bin`)
- ‏`PKG`: پکیج اصلی برای Build/Run/Install (پیش‌فرض `.`)
- ‏`ARGS`: آرگومان‌های برنامه هنگام `make run` (مثلاً `make run ARGS="-name test"`)
- ‏`GO`: مسیر یا نام دستور Go

## ‏Makefile.standard

### چه کاربردی دارد؟

نسخهٔ متعادل برای سرویس‌ها و برنامه‌های معمولی Go. فرض می‌کند پکیج `main` در `./cmd/<APP_NAME>` است (قابل تغییر با `PKG`) و امکاناتی مثل نسخه‌گذاری در Build، Coverage HTML، بررسی فرمت و `ci` را اضافه می‌کند.

### چه زمانی مناسب است؟

- ‏REST API، سرویس یا CLI با ساختار `cmd/`
- پروژه‌هایی که می‌خواهند در Build اطلاعات `version`/`commit`/`date` تزریق کنند
- تیم‌هایی که می‌خواهند یک `make ci` برای بررسی‌های محلی داشته باشند

### نصب و پیش‌نیاز

```sh
cp go-project-templates/makefiles/Makefile.standard Makefile
```

- ‏`make` و `go` و `git` (برای خواندن نسخه/Commit)
- برای `lint` و `ci`: `golangci-lint`

```sh
# نصب golangci-lint (روش Binary رسمی)
curl -sSfL https://golangci-lint.run/install.sh | sh -s -- -b "$(go env GOPATH)/bin" v2.16.0
```

### متغیرهای قابل‌شخصی‌سازی

| متغیر | پیش‌فرض | توضیح |
| --- | --- | --- |
| `APP_NAME` | `app` | نام Binary و پوشهٔ `cmd` |
| `PKG` | `./cmd/$(APP_NAME)` | مسیر پکیج main |
| `BIN_DIR` | `bin` | مسیر خروجی Build |
| `GOFLAGS` | خالی | Flagهای اضافه برای `go` (مثلاً `-tags=...`) |
| `ARGS` | خالی | آرگومان‌های برنامه برای `make run` |
| `GOLANGCI_LINT` | `golangci-lint` | مسیر/نام اجرایی Linter |
| `LINT_FLAGS` | خالی | Flagهای اضافه برای golangci-lint |
| `VERSION` | `git describe ...` یا `dev` | نسخهٔ تزریق‌شده در Build |
| `COMMIT` | `git rev-parse --short HEAD` یا `none` | Commit کوتاه |
| `DATE` | زمان UTC فعلی | تاریخ Build |
| `LDFLAGS` | `-s -w -X main.version=... -X main.commit=... -X main.date=...` | Flagهای Linker |

اگر پکیج `main` متغیرهای `version`، `commit` و `date` از نوع `string` داشته باشد، مقدارها تزریق می‌شوند:

```go
package main

var version = "dev"
var commit = "none"
var date = "unknown"
```

اگر این متغیرها وجود نداشته باشند، Linker گزینه‌های `-X` ناموجود را نادیده می‌گیرد؛ اما بهتر است یا متغیرها را تعریف کنید یا `LDFLAGS` را در Makefile تنظیم کنید.

### ‏Targetها و نمونه‌ها

```sh
make help
make build
make run ARGS="-port 8080"
make test
make test-race
make test-coverage
make coverage-html   # ساخت coverage.html
make bench
make fmt
make fmt-check
make vet
make lint
make tidy
make clean
make install
make ci              # fmt-check + vet + test + lint
```

- ‏`coverage-html` فایل `coverage.html` را برای مشاهده در مرورگر می‌سازد.
- ‏`fmt-check` در صورت وجود فایل‌های بدون فرمت، خروجی آن‌ها را چاپ و با کد خطا خارج می‌شود.
- ‏`ci` برای اجرای محلی بررسی‌های رایج قبل از Push مناسب است.

## ‏Makefile.advanced

### چه کاربردی دارد؟

نسخهٔ کامل‌تر برای پروژه‌های بزرگ‌تر یا تیمی: Cross Compilation، `go generate`، بررسی امنیتی (`gosec` و `govulncheck`) و `test-race` را اضافه می‌کند و متغیرهای بیشتری برای شخصی‌سازی دارد.

### چه زمانی مناسب است؟

- ساخت Binary برای چند OS/Arch (Linux، macOS، Windows)
- پروژه‌هایی که از کد Generated (`go generate`) استفاده می‌کنند
- تیم‌هایی که Security Scan را محلی یا قبل از Release می‌خواهند

### نصب و پیش‌نیاز

```sh
cp go-project-templates/makefiles/Makefile.advanced Makefile
```

- ‏`make`، `go`، `git`
- برای `lint`: `golangci-lint`
- برای `security`: `gosec` و `govulncheck` (در صورت نصب نبودن، فقط پیام راهنما چاپ می‌شود و Makefile ادامه می‌دهد)

```sh
# نصب ابزارهای اختیاری
go install github.com/securego/gosec/v2/cmd/gosec@latest
go install golang.org/x/vuln/cmd/govulncheck@latest
```

### متغیرهای اضافه (نسبت به standard)

| متغیر | پیش‌فرض | توضیح |
| --- | --- | --- |
| `DIST_DIR` | `dist` | پوشهٔ خروجی `build-all` |
| `PLATFORMS` | `linux/amd64 linux/arm64 darwin/amd64 darwin/arm64 windows/amd64` | لیست پلتفرم‌ها برای Cross Compile |
| `VERSION_PKG` | `main` | نام پکیج برای تزریق `-X` (اگر پکیج اصلی `main` نیست، تنظیم کنید) |
| `GOSEC` | `gosec` | نام/مسیر gosec |
| `GOVULNCHECK` | `govulncheck` | نام/مسیر govulncheck |

### ‏Targetهای اضافه

| Target | کار |
| --- | --- |
| `build-all` | ساخت خروجی برای همهٔ `PLATFORMS` در `DIST_DIR` (نام فایل‌ها شامل نام برنامه، نسخه، OS و Arch است) |
| `test-race` | اجرای تست‌ها با Race Detector و `-count=1` |
| `coverage-html` | ساخت گزارش HTML از Coverage |
| `fmt-check` | بررسی فرمت همهٔ فایل‌های Go |
| `generate` | اجرای `go generate ./...` |
| `security` | اجرای `gosec ./...` و `govulncheck ./...` در صورت نصب بودن |
| `ci` | `fmt-check` + `vet` + `test-race` + `lint` |

### نمونه‌ها

```sh
# ساخت فقط برای دو پلتفرم مشخص
make build-all PLATFORMS="linux/amd64 windows/amd64"

# تنظیم صریح نسخه و Commit
make build VERSION=1.2.3 COMMIT=abc1234

# بررسی امنیتی و اجرای Linter
make security
make lint
```

- ‏`build-all` از `CGO_ENABLED=0` استفاده می‌کند تا Binary استاتیک ساخته شود؛ اگر پروژه به CGO وابسته است، آن را در Makefile تغییر دهید.
- نام خروجی‌ها به شکل `dist/<APP_NAME>_<VERSION>_<GOOS>_<GOARCH>[.exe]` است.

## نکته‌های مشترک و اشتباهات رایج

- تغییر ساختار پروژه: اگر پکیج `main` شما در `./cmd/api` است، `APP_NAME=api` بدهید یا `PKG` را مستقیماً روی `./cmd/api` تنظیم کنید.
- ‏`make` در Windows به‌صورت پیش‌فرض نیست؛ از WSL، Git Bash یا MinGW استفاده کنید.
- برای `lint` در CI یا سیستم لوکال، نسخهٔ `golangci-lint` را Pin کنید تا رفتار لینتر بین اجراها تغییر نکند.
- اگر پروژه به CGO نیاز دارد، `CGO_ENABLED=0` در `build-all` را حذف/تغییر دهید و Cross Compiler مناسب نصب کنید.
- در پروژه‌هایی با چند پکیج `main`، ساختار متغیرها را گسترش دهید (مثلاً یک Makefile برای هر سرویس یا استفاده از `WORKDIR`/Directoryهای جدا).
- برای افزودن Build Tag به همهٔ دستورها می‌توانید از `GOFLAGS=-tags=integration` استفاده کنید.
