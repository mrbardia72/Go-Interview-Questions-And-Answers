# ‏go install

‏`go install` پکیج‌ها یا ابزارهای Go را کامپایل و در مسیر `GOBIN` نصب می‌کند. برای نصب ابزارهای CLI (مثل `stringer`، `golangci-lint`، `dlv` و ...) پرکاربردترین دستور است.

## ‏Syntax

```sh
go install [build flags] [packages]
```

## مقصد نصب

- فایل‌های اجرایی در مسیری که `GOBIN` تعیین می‌کند نصب می‌شوند؛ اگر `GOBIN` تنظیم نشده باشد، `$GOPATH/bin` یا در نبود `GOPATH`، `$HOME/go/bin` استفاده می‌شود.
- باینری‌های Cross-compiled در زیرپوشه‌های `GOOS_GOARCH` نصب می‌شوند.
- برنامه‌هایی که در `$GOROOT` هستند در `$GOROOT/bin` یا `$GOTOOLDIR` نصب می‌شوند.

```sh
# بررسی مسیر نصب
go env GOBIN GOPATH

# افزودن مسیر GOPATH/bin به PATH (در صورت نبودن)
export PATH="$PATH:$(go env GOPATH)/bin"
```

## نصب ابزارها با نسخه

اگر آرگومان پسوند نسخه داشته باشد (`@latest` یا `@v1.0.0`)، `go install` در حالت Module-aware و مستقل از `go.mod` پوشهٔ فعلی Build می‌کند:

```sh
go install example.com/cmd/myapp@latest
go install example.com/cmd/myapp@v1.2.3
go install golang.org/x/tools/cmd/stringer@latest
go install golang.org/x/tools/cmd/goimports@latest
go install github.com/go-delve/delve/cmd/dlv@latest
go install honnef.co/go/tools/cmd/staticcheck@latest
```

- این حالت برای نصب ابزارها عالی است چون `go.mod` پروژهٔ فعلی را تغییر نمی‌دهد.
- قوانین مهم برای آرگومان‌های `path@version`:
  - آرگومان باید Package Path یا Pattern (با `...`) باشد؛ مسیر فایل نسبی/مطلق مجاز نیست.
  - همهٔ آرگومان‌ها باید همان پسوند نسخه را داشته باشند.
  - همه باید به Packageهای `main` در یک ماژول با یک نسخه اشاره کنند.
  - ‏Packageهای استاندارد مثل `fmt` و Meta-Patternهایی مثل `std`، `cmd` و `all` مجاز نیستند.
  - پوشهٔ `vendor` استفاده نمی‌شود.

## نصب از داخل ماژول

اگر پسوند نسخه ندهید، `go install` در Context ماژول فعلی اجرا می‌شود:

```sh
# نصب یک دستور از ماژول فعلی
go install ./cmd/myapp

# نصب در مسیر دلخواه
GOBIN=/usr/local/bin go install ./cmd/myapp
```

- در حالت Module-aware (Go 1.20+)، Packageهای غیر-main فقط Build و Cache می‌شوند و نصب نمی‌شوند؛ کتابخانهٔ استاندارد هم دیگر نصب نمی‌شود.
- ‏`GOBIN` بهتر است یک مسیر مطلق باشد.

## تفاوت go build، go install و go get

| دستور | کاربرد |
| --- | --- |
| `go build` | کامپایل کردن و ساخت خروجی محلی (با `-o`) |
| `go install` | کامپایل و نصب برنامه یا ابزار در `GOBIN`/`GOPATH/bin` |
| `go get` | اصلاح وابستگی‌ها در `go.mod` (و افزودن Tool Directive) |

## ‏Tool Directive (Go 1.24+)

می‌توانید ابزارها را به‌عنوان Tool در `go.mod` ثبت کنید و بدون وابستگی به GOBIN از آن‌ها استفاده کنید:

```sh
go get -tool golang.org/x/tools/cmd/stringer@latest
go tool stringer -type=Status ./...
```

- برای حذف Tool: `go get -tool example.com/cmd/myapp@none`.
- این روش برای Teamها و CI تکرارپذیرتر است چون نسخهٔ ابزارها در `go.mod` ثبت می‌شود.

## نکته‌ها و اشتباهات رایج

- فراموش کردن افزودن `GOBIN`/`GOPATH/bin` به `PATH` و دیدن پیام `command not found`.
- نصب ابزار با `@latest` بدون Pin کردن نسخه در CI؛ برای CI از نسخهٔ مشخص استفاده کنید.
- استفاده از `go install fmt` یا مسیرهای فایل نسبی؛ این‌ها با `@version` مجاز نیستند.
- انتظار نصب کتابخانه‌ها در Go 1.20+؛ فقط Packageهای `main` نصب می‌شوند.
- تغییر `GOBIN` در یک Session و فراموش کردن آن در Session بعدی؛ از `go env -w GOBIN=...` یا تنظیم محیط CI استفاده کنید.

## منابع رسمی

- ‏https://go.dev/ref/mod#go-install
- ‏https://go.dev/doc/install
- ‏https://go.dev/doc/toolchain
- ‏https://pkg.go.dev/cmd/go
