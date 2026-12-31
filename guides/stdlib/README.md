# کتابخانهٔ استاندارد Go (Standard Library)

کتابخانهٔ استاندارد Go بخش بزرگی از نیازهای روزمره را بدون وابستگی خارجی پوشش می‌دهد: فرمت‌دهی و رشته‌ها، I/O و فایل، JSON، HTTP، دیتابیس (با Driver)، تست و بنچمارک، لاگ ساخت‌یافته و ... . آشنایی خوب با Standard Library اولین قدم نوشتن کد ساده، سریع و قابل‌اعتماد است.

## فایل‌ها

- [پکیج‌های پرکاربرد](common-packages.md) — `fmt`، `strings`، `bytes`، `strconv`، `slices`/`maps`/`sort`، `time`، `log/slog`، `regexp`
- ‏[io، os و filepath](io-os-filepath.md) — Streamها، خواندن/نوشتن فایل، پیمایش پوشه، `embed`
- ‏[encoding/json](encoding-json.md) — Marshal/Unmarshal، Struct Tagها، JSON Stream و Custom Marshaler
- ‏[net/http](net-http.md) — HTTP Server و Client، Routing، Middleware، Graceful Shutdown
- ‏[database/sql](database-sql.md) — اتصال به دیتابیس، Query، Transaction، Connection Pool
- ‏[testing و Benchmarking](testing.md) — تست‌های Table-Driven، Mock/Fake، Benchmark، Fuzz و Example

## نکته‌ها

- مستندات هر پکیج را با `go doc <pkg>` یا `go doc <pkg>.<Symbol>` ببینید؛ مثلاً `go doc net/http.Server`.
- همیشه نسخهٔ پکیج را در [pkg.go.dev](https://pkg.go.dev/std) بررسی کنید؛ برخی ویژگی‌ها (مثل Routing جدید `net/http` در Go 1.22) به نسخهٔ Go وابسته‌اند.
- قبل از اضافه کردن کتابخانهٔ خارجی، بررسی کنید کتابخانهٔ استاندارد جواب نیاز شما را می‌دهد یا نه؛ کد کمتر وابستگی کمتر دارد.
- برای دستورهای مربوط به `go test` و `go build` به [Go Command Handbook](../../go-command-handbook/README.md) مراجعه کنید.

## منابع رسمی

- ‏https://pkg.go.dev/std
- ‏https://go.dev/doc/effective_go
- ‏https://go.dev/blog/
