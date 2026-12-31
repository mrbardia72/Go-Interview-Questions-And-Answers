# ‏go run

‏`go run` یک پکیج `main` را کامپایل و بلافاصله اجرا می‌کند. برای اجرای سریع برنامه‌ها، نمونه‌کدها و ابزارهای CLI بدون ساخت Binary جداگانه مناسب است.

## ‏Syntax

```sh
go run [build flags] [-exec xprog] package [arguments...]
```

- ‏`package` می‌تواند لیستی از فایل‌های `.go` در یک پوشه، یک Import Path، یک مسیر فایل‌سیستم یا Pattern ای باشد که دقیقاً یک پکیج main را مشخص کند:

  ```sh
  go run .
  go run main.go
  go run main.go helper.go
  go run ./cmd/app
  go run example.com/pkg/cmd
  ```

- اگر `package` پسوند نسخه داشته باشد (مثل `@latest` یا `@v1.0.0`)، `go run` در حالت Module-aware و مستقل از `go.mod` پوشهٔ فعلی Build می‌کند. این برای اجرای ابزارها بدون دست زدن به وابستگی‌های ماژول مفید است.

## مثال‌های پایه

```sh
# اجرای پکیج پوشهٔ فعلی
go run .

# اجرای فایل مشخص (همهٔ فایل‌ها باید در یک پوشه باشند)
go run main.go
go run main.go helper.go

# اجرای یک پکیج main در زیرپوشه
go run ./cmd/app

# اجرای یک پکیج از مسیر Import
go run example.com/pkg/cmd
```

## آرگومان‌های برنامه

آرگومان‌هایی که بعد از `package` بیایند، به برنامه پاس داده می‌شوند:

```sh
go run . -port 8080 --verbose
go run ./cmd/app arg1 arg2
go run -race -tags=dev . -port 8080
```

- ‏Flagهای Build (مثل `-race`، `-tags`، `-ldflags` و `-gcflags`) باید قبل از `package` بیایند.
- آرگومان‌های برنامه (حتی اگر با `-` شروع شوند) بعد از `package` می‌آیند.
- فایل‌های `.go` داده‌شده باید همگی در یک پوشه باشند و نمی‌توان فایل `_test.go` را با `go run` اجرا کرد.

## ‏Flagهای Build

‏`go run` بیشتر Flagهای Build را می‌پذیرد:

```sh
# Race Detector
go run -race .

# Build Tag
go run -tags=integration ./cmd/app

# تزریق اطلاعات نسخه
go run -ldflags="-X main.version=dev" .

# Escape Analysis
go run -gcflags="-m" .

# حذف مسیرهای فایل‌سیستم
go run -trimpath .

# استفاده از Vendor
go run -mod=vendor .

# نمایش فرمان‌ها و محل Work Directory
go run -x .
go run -n .
go run -work .
```

### ‏-exec

اجرای Binary کامپایل‌شده با یک برنامهٔ واسط:

```sh
go run -exec ./myexec .
```

- اگر `-exec` داده نشود ولی `GOOS` یا `GOARCH` با سیستم فعلی متفاوت باشد و برنامهٔ `go_$GOOS_$GOARCH_exec` در `PATH` وجود داشته باشد، `go run` به‌صورت خودکار از آن برای اجرای Binary استفاده می‌کند.
- این قابلیت برای اجرای برنامه‌های Cross-compiled (مثلاً WebAssembly) مفید است.

## اجرای ابزارها با @version (بدون تغییر go.mod)

اگر پکیج به‌صورت `path@version` داده شود، `go run` آن را در حالت Module-aware و خارج از وابستگی‌های ماژول فعلی Build می‌کند:

```sh
go run example.com/pkg/cmd@v1.2.3
go run golang.org/x/tools/cmd/goimports@latest -w .
go run golang.org/x/tools/cmd/stringer@latest -type MyType
```

این روش برای اجرای ابزارهای Go بدون نصب دائمی آن‌ها (و بدون افزودن به `go.mod`) بسیار رایج است.

## ‏Exit Code و Debug

- ‏Exit Code دستور `go run` با Exit Code برنامهٔ کامپایل‌شده یکسان نیست: اگر برنامه با کد غیرصفر خارج شود، `go run` معمولاً کد `1` را برمی‌گرداند و پیام `exit status N` چاپ می‌کند. برای اسکریپت‌ها و CI که به Exit Code دقیق نیاز دارند، با `go build` خروجی را بسازید و مستقیم اجرا کنید.
- ‏`go run` به‌طور پیش‌فرض بدون Debug Information کامپایل می‌کند تا سریع‌تر باشد؛ برای Debug با Delve یا Profiling، از `go build` استفاده کنید.
- ‏`go run` هر بار کامپایل می‌کند (از Build Cache استفاده می‌کند) و برای Deployment یا اجرای مکرر و پربازده مناسب نیست.
- پوشهٔ کاری برنامه همان پوشهٔ فعلی است و `os.Args[0]` مسیر Binary موقت است.
- ‏`go run` فقط یک پکیج `main` را اجرا می‌کند؛ اگر Pattern چند پکیج را Match کند خطا می‌دهد.

## نکته‌ها و کاربردها

- اسکریپت‌ها و نمونه‌کدهای سریع: `go run main.go`
- اجرای ابزارهای CLI بدون نصب: `go run golang.org/x/tools/cmd/goimports@latest -w .`
- تست سریع یک ایده قبل از ساخت Binary
- اگر برنامه Flagی هم‌نام با Flagهای `go` دارد، آن را بعد از `package` بگذارید: `go run . -v`
- برای اجرای مکرر یا برنامه‌های Production، آن را با `go build` بسازید و اجرا کنید.
