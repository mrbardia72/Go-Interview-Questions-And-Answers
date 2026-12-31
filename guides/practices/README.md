# ‏Best Practices و معماری در Go

این بخش به کیفیت کد، ساختار پروژه، الگوهای طراحی و بهینه‌سازی Performance می‌پردازد؛ موضوعاتی که تفاوت بین «کد کار می‌کند» و «کد قابل‌نگهداری در Production» را مشخص می‌کنند.

## فایل‌ها

- [سبک کدنویسی و نام‌گذاری](coding-style.md)
- [ساختار پروژه و ماژول](project-structure.md)
- ‏[Design Patterns و Clean Architecture](design-patterns-and-clean-architecture.md)
- ‏[Performance Optimization](performance.md)

## اصول کلی

- **سادگی**: ساده‌ترین کدی که کار می‌کند را بنویسید؛ پیچیدگی را فقط با دلیل اضافه کنید.
- **خوانایی**: کد بیشتر خوانده می‌شود تا نوشته شود؛ نام‌گذاری و ساختار را جدی بگیرید.
- ‏**Explicit بهتر از Implicit**: خطاها، وابستگی‌ها و رفتار را صریح بنویسید.
- ‏**Interfaceهای کوچک**: Interface را در محل مصرف تعریف کنید و تا جای ممکن کوچک نگه دارید.
- **ترکیب به‌جای ارث‌بری**: از Embedding و Composition استفاده کنید.
- **پایداری و تست‌پذیری**: وابستگی‌ها را تزریق کنید تا کد قابل تست باشد.
- **اندازه‌گیری قبل از بهینه‌سازی**: ابتدا Benchmark و Profile بگیرید.
- **ابزارها**: `gofmt`، `go vet`، `go test -race` و Linterها را در CI داشته باشید؛ ببینید [ابزارهای Lint](../../tools/lint/README.md).
- **مدیریت خطا**: خطاها را صریح Wrap و مدیریت کنید؛ ببینید [Error Handling](../advanced/error-handling.md).

## منابع رسمی

- ‏https://go.dev/doc/effective_go
- ‏https://go.dev/wiki/CodeReviewComments
- ‏https://go.dev/doc/faq
- ‏https://go.dev/doc/modules/layout
- ‏https://go.dev/blog/package-names
