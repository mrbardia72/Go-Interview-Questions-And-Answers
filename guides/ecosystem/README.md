# اکوسیستم Go: ابزارها و کتابخانه‌ها

‏Go یک کتابخانهٔ استاندارد قوی دارد، اما اکوسیستم آن (Routerها، Driverهای دیتابیس، ابزارهای Profiling و ...) بخش بزرگی از قدرت آن در پروژه‌های واقعی است. در این بخش ابزارها و کتابخانه‌های کاربردی را می‌شناسید.

## فایل‌ها

- ‏[Debugging و Profiling](debugging-profiling.md) — Delve، pprof، trace و ابزارهای Diagnostics
- ‏[HTTP و gRPC](http-grpc.md) — Routerها و Frameworkها، OpenAPI، gRPC و Protobuf
- ‏[Databases](databases.md) — Driverها، Migration، sqlc، ORM و Redis
- [ابزارها و کتابخانه‌های پرکاربرد](tools-and-libraries.md) — CLI، Config، Logging، Testing، DI، Observability و ...

## معیار انتخاب کتابخانه

- **اول کتابخانهٔ استاندارد**: اگر `net/http`، `database/sql`، `log/slog` یا `encoding/json` نیاز را برآورده می‌کند، Dependency اضافه نکنید.
- **نگهداری فعال** و پشتیبانی از نسخه‌های جدید Go.
- **لایسنس و امنیت** مشخص؛ تاریخچهٔ آسیب‌پذیری را با `govulncheck` بررسی کنید.
- **پشتیبانی از Context** در توابع I/O و شبکه.
- **مستندات و تست‌های خوب** و API پایدار.
- **تعداد Dependencyهای transitive** کم؛ هر Dependency اضافه، هزینهٔ نگهداری دارد.
- ‏**Benchmark و مقایسه** قبل از انتخاب برای مسیرهای حساس.

## ابزارهای مرتبط در همین ریپو

- ‏[Go Command Handbook](../../go-command-handbook/README.md) — دستورهای `go mod`، `go build`، `go run` و `go test`
- [ابزارهای Lint و کیفیت کد](../../tools/lint/README.md) — golangci-lint، gosec، govulncheck، staticcheck و ...
- [تاریخچهٔ انتشار Go](../../history/release/README.md) — تغییرات مهم نسخه‌های اخیر

## تمرین

یک پروژهٔ کوچک (مثلاً URL Shortener) را یک بار فقط با کتابخانهٔ استاندارد و یک بار با یک Framework/Router محبوب پیاده‌سازی کنید و تفاوت‌های سادگی، Performance، حجم Dependency و خوانایی را مقایسه کنید.
