# ‏go doc

‏`go doc` مستندات Packageها، تایپ‌ها، توابع، متغیرها، ثابت‌ها و متدها را از Doc Commentهای سورس کد نمایش می‌دهد. برای مرور سریع API کتابخانهٔ استاندارد یا کدهای پروژه، بدون باز کردن Browser مفید است.

## ‏Syntax

```sh
go doc [doc flags] [package|[package.]symbol[.methodOrField]]
```

نکته: `go doc` همان Package/Patternهای معمول `go` را برای `.` و `...` نمی‌پذیرد؛ برای Package باید مسیر یا نام آن را بدهید.

## نمونه‌ها

```sh
# مستندات Package پوشهٔ فعلی
go doc

# یک Package از کتابخانهٔ استاندارد
go doc fmt
go doc encoding/json
go doc json              # میان‌بر برای encoding/json

# یک Symbol یا متد
go doc fmt.Println
go doc net/http.Server
go doc net/http.Server.ListenAndServe
go doc json.Number

# یک Symbol از Package فعلی
go doc MyFunc
go doc MyType.MyMethod

# همهٔ مستندات Package (شامل موارد Exportشده)
go doc -all encoding/json

# نمایش سورس یک Symbol
go doc -src fmt.Println

# نمایش موارد Unexported
go doc -u .
```

## ‏Flagها

| Flag | کاربرد |
| --- | --- |
| `-all` | نمایش همهٔ مستندات Package یا Symbol شامل زیرآیتم‌ها |
| `-c` | حساس به بزرگی/کوچکی حروف در نام Package |
| `-cmd` | در Packageهای `main` هم شناسه‌های Exportشده را نمایش بده |
| `-ex` | لیست Exampleهای قابل اجرا برای Package یا Symbol |
| `-http` | سرو کردن مستندات HTML روی HTTP برای Package فعلی |
| `-short` | خروجی کوتاه‌تر (یک خطی برای هر آیتم) |
| `-src` | نمایش سورس کد Symbol |
| `-u` | نمایش شناسه‌های Unexported |

## مثال‌های کاربردی

```sh
# جستجوی سریع امضای یک تابع
go doc strings.Builder
go doc os.File

# دیدن همهٔ متدهای یک تایپ استاندارد
go doc -all net/http.Server

# مستندات یک Package از ماژول فعلی
go doc ./internal/user    # در صورت نیاز از مسیر نسبی استفاده کنید
go doc example.com/myapp/internal/user

# در Go 1.27+: مشاهدهٔ مستندات یک نسخهٔ مشخص از Package
go doc example.com/pkg@v1.2.3
```

- ‏`go doc` از Doc Commentهای سورس استفاده می‌کند؛ بنابراین نوشتن Comment خوب برای شناسه‌های Exportشده (طبق [سبک کدنویسی](../guides/practices/coding-style.md)) مستندات بهتری می‌سازد.
- برای مستندات کامل‌تر و نسخه‌های مختلف Packageها از [pkg.go.dev](https://pkg.go.dev) استفاده کنید.
- ‏`go doc -http` یک صفحهٔ وب محلی برای مستندات Package فعلی باز می‌کند.

## نکته‌ها و اشتباهات رایج

- با `go doc` و `go help` اشتباه نگیرید: `go help` راهنمای خود ابزار `go` را نشان می‌دهد؛ `go doc` مستندات کتابخانه‌ها را.
- برای `go doc`، نام Package باید Qualified یا Suffix معتبر باشد؛ مسیر فایل را نمی‌پذیرد.
- اگر `go doc` خروجی نشان نداد، ممکن است Package در ماژول فعلی یا Cache نباشد؛ ابتدا `go mod tidy` و `go mod download` را اجرا کنید.
- ‏`go doc -http` را در محیط‌های اشتراکی بدون کنترل باز نکنید.

## منابع رسمی

- ‏https://pkg.go.dev/cmd/go
- ‏https://go.dev/doc/effective_go#commentary
- ‏https://pkg.go.dev
