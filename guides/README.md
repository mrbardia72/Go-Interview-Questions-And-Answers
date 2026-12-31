# راهنمای جامع یادگیری Go

این پوشه یک مسیر یادگیری ساختاریافته و عملی برای Go است: از مفاهیم پایه تا مباحث پیشرفته، کتابخانهٔ استاندارد، Best Practices و اکوسیستم. هر سند شامل توضیح، مثال‌های قابل اجرا، نکته‌های رایج و تمرین است.

## نقشهٔ راه یادگیری

| مرحله | مسیر | موضوعات |
| --- | --- | --- |
| ۱. مبانی | [basics](basics/README.md) | سینتکس، متغیرها و تایپ‌ها، کنترل جریان، توابع، Structها، Slice/Map، Package |
| ۲. مباحث پیشرفته | [advanced](advanced/README.md) | Interface، Generics، Error Handling، Concurrency و Context، مدیریت حافظه |
| ۳. کتابخانهٔ استاندارد | [stdlib](stdlib/README.md) | fmt/strings/bytes/strconv/time، io/os/filepath، encoding/json، net/http، database/sql، testing |
| ۴. Best Practices | [practices](practices/README.md) | سبک کدنویسی، ساختار پروژه، Design Patterns، Clean Architecture، Performance |
| ۵. اکوسیستم | [ecosystem](ecosystem/README.md) | Debug/Profiling، HTTP و gRPC، Database، کتابخانه‌ها و ابزارها |
| ۶. تمرین و پروژه | [exercises](exercises/README.md) | تمرین‌های سطح‌بندی‌شده و ایده‌های پروژه |

## هماهنگی با سایر بخش‌های ریپو

- [نقشهٔ راه کامل Go](../roadmap/golang.md) و [برنامهٔ ۲۰ هفته‌ای](../roadmap/week_by_week.md)
- ‏[Go Command Handbook](../go-command-handbook/README.md) برای دستورهای `go mod`، `go build`، `go run` و `go test`
- [ابزارهای Lint و کیفیت کد](../tools/lint/README.md)
- [پرسش‌وپاسخ‌های Concurrency](../interview/Concurrency/Fundamentals/main.md)
- [پرسش‌وپاسخ‌های Types](../interview/Types/Fundamentals/main.md)
- [تاریخچهٔ انتشار Go](../history/release/README.md)

## پیشنهاد مسیر بر اساس سطح

### تازه‌کار

1. [مبانی](basics/README.md)
2. [پکیج‌های پرکاربرد کتابخانهٔ استاندارد](stdlib/common-packages.md) و [io/os/filepath](stdlib/io-os-filepath.md)
3. ‏[Interface و Generics](advanced/interfaces-and-generics.md)، [Error Handling](advanced/error-handling.md) و [Concurrency و Context](advanced/concurrency-and-context.md)
4. ‏[go test](../go-command-handbook/go-test.md) و [تست و بنچمارک](stdlib/testing.md)
5. [تمرین‌های سطح مبتدی](exercises/README.md)

### توسعه‌دهندهٔ باتجربه

1. ‏[Interface و Generics](advanced/interfaces-and-generics.md)، [Concurrency و Context](advanced/concurrency-and-context.md) و [مدیریت حافظه](advanced/memory-management.md)
2. ‏[Best Practices و معماری](practices/README.md)
3. [اکوسیستم و ابزارها](ecosystem/README.md)
4. [پرسش‌های مصاحبه](../interview/Concurrency/Fundamentals/main.md)

## پیش‌نیازها

- ‏Go نصب‌شده؛ برای بررسی نسخه `go version`. مثال‌ها با نسخه‌های جدید Go سازگار هستند و در صورت استفاده از قابلیت نسخه‌های خاص (مثل Go 1.22 یا 1.24) به آن اشاره می‌شود.
- یک ویرایشگر با پشتیبانی Go (مثل VS Code + Go Extension یا GoLand)
- آشنایی مقدماتی با Git و خط فرمان
- برای اجرای سریع نمونه‌ها می‌توانید از [Go Playground](https://go.dev/play) استفاده کنید.

## منابع رسمی

- ‏https://go.dev/doc
- ‏https://go.dev/tour
- ‏https://go.dev/play
- ‏https://go.dev/blog
- ‏https://pkg.go.dev
- ‏https://gobyexample.com
- ‏https://roadmap.sh/golang

## قواعد نگهداری این پوشه

- هر مفهوم در فایل مناسب خودش و بدون تکرار نوشته می‌شود؛ برای پرسش‌وپاسخ عمیق‌تر به `interview/` و برای دستورها به `go-command-handbook/` لینک می‌دهیم.
- مثال‌های کد باید قابل اجرا و سازگار با نسخه‌های معتبر Go باشند.
- برای هر مبحث، بخش تمرین و منابع رسمی در نظر گرفته می‌شود.
- همهٔ بلوک‌های فارسی که با متن انگلیسی شروع می‌شوند باید RLM (U+200F) داشته باشند تا راست‌چین بمانند؛ `make ci` این را بررسی می‌کند.
