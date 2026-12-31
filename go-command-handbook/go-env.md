# ‏go env

‏`go env` اطلاعات محیطی Go (متغیرهایی مثل `GOOS`، `GOARCH`، `GOPATH`، `GOPROXY` و ...) را نمایش می‌دهد و می‌تواند تنظیمات کاربر را ذخیره یا حذف کند.

## ‏Syntax

```sh
go env [-json] [-changed] [-u] [-w] [var ...]
```

## نمونه‌ها

```sh
# چاپ همهٔ متغیرهای محیطی (به‌صورت Shell Script)
go env

# مقدار یک یا چند متغیر به‌صورت جداگانه
go env GOOS GOARCH
go env GOPATH GOMODCACHE GOCACHE GOBIN

# خروجی JSON
go env -json GOOS GOARCH GOPATH

# فقط متغیرهایی که مقدارشان با پیش‌فرض فرق دارد
go env -changed

# ذخیرهٔ مقدار در تنظیمات کاربر
go env -w GOFLAGS=-mod=readonly
go env -w GOPRIVATE=github.com/mycorp/*

# حذف تنظیم ذخیره‌شدهٔ کاربر
go env -u GOFLAGS
```

- ‏`-w NAME=VALUE`: مقدار را در فایل تنظیمات کاربر ذخیره می‌کند (در Unix معمولاً زیر `$HOME/.config/go/env`).
- ‏`-u NAME`: تنظیم ذخیره‌شدهٔ کاربر را حذف می‌کند.
- ‏`-json`: خروجی را به‌صورت JSON می‌دهد.
- ‏`-changed`: فقط مقادیری را نشان می‌دهد که از پیش‌فرض متفاوت‌اند.

## متغیرهای مهم

| متغیر | کاربرد |
| --- | --- |
| `GOOS` / `GOARCH` | سیستم‌عامل و معماری هدف (Cross Compilation) |
| `GOPATH` | مسیر فضای کاری قدیمی Go (ماژول‌ها در `GOMODCACHE`) |
| `GOROOT` | مسیر نصب Go |
| `GOMODCACHE` | مسیر Cache ماژول‌ها |
| `GOCACHE` | مسیر Build Cache |
| `GOBIN` | مسیر نصب فایل‌های اجرایی `go install` |
| `GOPROXY` | Proxy دانلود ماژول‌ها (مثلاً `https://proxy.golang.org,direct`) |
| `GOSUMDB` | سرور بررسی Checksum ماژول‌ها |
| `GOPRIVATE` | الگوی ماژول‌های خصوصی که از Proxy/SumDB رد می‌شوند |
| `GONOSUMDB` | استثناهای SumDB (در کنار `GOPRIVATE`) |
| `GOFLAGS` | Flagهای پیش‌فرض `go` (مثلاً `-mod=readonly` یا `-trimpath`) |
| `GOGC` / `GOMEMLIMIT` | تنظیمات Garbage Collector |
| `CGO_ENABLED` | فعال/غیرفعال کردن Cgo (`0` یا `1`) |
| `GOTOOLCHAIN` | کنترل انتخاب Toolchain (مثلاً `local` یا `auto`) |

## استفاده‌های رایج

### ‏Cross Compilation

```sh
GOOS=linux GOARCH=amd64 go build -o bin/app ./cmd/app
go env GOOS GOARCH
```

### ماژول‌های خصوصی

```sh
go env -w GOPRIVATE=github.com/mycorp/*
```

### ‏Flagهای پیش‌فرض در CI

```sh
go env -w GOFLAGS=-mod=readonly
# در CI بهتر است به‌جای go env -w از محیط استفاده کنید:
GOFLAGS=-mod=readonly go test ./...
```

### تنظیم Toolchain

```sh
go env GOTOOLCHAIN
go env -w GOTOOLCHAIN=local
```

## نکته‌ها

- مقادیر `go env -w` در فایل تنظیمات کاربر ذخیره می‌شوند و روی همهٔ پروژه‌های کاربر اثر دارند؛ برای CI یا اسکریپت‌ها بهتر است از Environment Variable موقت استفاده کنید.
- برای دیدن معنی همهٔ متغیرها `go help environment` را اجرا کنید.
- ‏`go env` برای عیب‌یابی Build، Cross Compilation و مشکلات Related به Module Cache یا Proxy بسیار مفید است.
- بعضی متغیرها (مثل `GOPROXY` و `GOSUMDB`) را فقط در صورت نیاز تغییر دهید؛ پیش‌فرض‌ها برای امنیت مناسب هستند.

## منابع رسمی

- ‏https://pkg.go.dev/cmd/go
- ‏https://go.dev/ref/mod#environment
- ‏https://go.dev/ref/mod#private-modules
- ‏https://go.dev/doc/toolchain
- ‏https://go.dev/doc/gc-guide
