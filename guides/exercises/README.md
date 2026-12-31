# تمرین‌ها و پروژه‌های پیشنهادی

برای یادگیری واقعی Go، خواندن کافی نیست؛ باید کد بنویسید و پروژه بسازید. در این بخش تمرین‌ها و پروژه‌هایی در سه سطح مبتدی تا پیشرفته آمده است. برای هر مورد مهارت‌های هدف و معیار پذیرش را مشخص کرده‌ایم.

## قواعد کلی برای همهٔ پروژه‌ها

- کد را با `gofmt` فرمت کنید و `go vet ./...` را بدون خطا نگه دارید.
- تست بنویسید و `go test -race -count=1 ./...` را اجرا کنید.
- برای پروژه‌های وب/دیتابیس، Graceful Shutdown و Timeout را فراموش نکنید.
- یک `README.md` کوتاه با روش اجرا و تصمیم‌های طراحی بنویسید.
- کد را در Git با Commitهای کوچک و پیام‌های معنادار نگه دارید.

## سطح مبتدی

### ۱. ماشین‌حساب CLI

- **هدف**: `fmt`، `os.Args` یا `flag`، `strconv`، `switch`، Error Handling.
- **کار**: چهار عمل اصلی را از خط فرمان بگیرد و نتیجه را چاپ کند.
- **معیار پذیرش**: ورودی نامعتبر خطای مناسب بدهد؛ تقسیم بر صفر مدیریت شود؛ تست‌های Table-Driven داشته باشد.
- **مباحث مرتبط**: [مبانی](../basics/syntax-and-types.md)

### ‏۲. To-Do List در حافظه

- **هدف**: Slice/Map، Struct و متد، Struct Tag، ذخیره و خواندن JSON.
- **کار**: افزودن، حذف، علامت‌گذاری انجام‌شده و ذخیره در فایل JSON.
- **معیار پذیرش**: قابلیت ذخیره/بارگذاری در فایل با `encoding/json`؛ تست‌های Unit.

### ۳. آمارگیر متن

- **هدف**: خواندن فایل، `bufio.Scanner`، Map، `strings`، `unicode`، مرتب‌سازی با `slices`.
- **کار**: تعداد خطوط، کلمات، کاراکترها و پرارزش‌ترین کلمات یک فایل متنی را گزارش کند.
- **معیار پذیرش**: فایل‌های بزرگ را به‌صورت Stream بخواند؛ کاراکترهای فارسی را درست بشمارد.

### ۴. دانلودر هم‌زمان فایل‌ها

- **هدف**: Goroutine، WaitGroup، Channel، Error Handling.
- **کار**: لیستی از URLها را هم‌زمان دانلود کند و تعداد موفق/ناموفق را گزارش دهد.
- **معیار پذیرش**: تعداد Workerها محدود باشد (Worker Pool)؛ `go test -race` پاس شود.

## سطح متوسط

### ‏۵. REST API با `net/http` و SQLite

- **هدف**: Routing جدید `net/http` یا `chi`، `encoding/json`، `database/sql`، Migration.
- **کار**: API برای مدیریت Books (CRUD) با `sqlite` (modernc).
- **معیار پذیرش**: Validation ورودی، Status Code درست، Graceful Shutdown، تست Handlerها با `httptest`.
- **مباحث مرتبط**: [net/http](../stdlib/net-http.md)، [database/sql](../stdlib/database-sql.md)

### ‏۶. URL Shortener

- **هدف**: HTTP Handler، Map با Mutex یا Redis، Base62، میانه‌راه (Middleware) Logging.
- **کار**: Endpoint کوتاه‌کننده و Redirect با آمار بازدید.
- **معیار پذیرش**: هم‌زمانی امن (`-race`)، تست‌های Unit و Integration.

### ۷. فایل‌سازماندهی CLI (File Organizer)

- **هدف**: `os`، `filepath.WalkDir`، `io.Copy`، `flag`، Dry-Run.
- **کار**: فایل‌ها را بر اساس پسوند در پوشه‌های مناسب مرتب کند.
- **معیار پذیرش**: حالت `--dry-run`، مدیریت خطا و لاگ با `log/slog`؛ فایل‌های موجود بازنویسی نشوند مگر با Flag.

### ‏۸. Retry و Rate Limiter Utility

- **هدف**: Context، `time.Timer`، `golang.org/x/time/rate`، API طراحی.
- **کار**: تابع Retry با Backoff و Context و یک Rate Limiter ساده.
- **معیار پذیرش**: تست با `testing/synctest` یا Clock تزریقی؛ بدون `time.Sleep` واقعی در تست‌ها.

### ‏۹. TODO API با gRPC

- **هدف**: Protobuf، gRPC Server/Client، Interceptor، Context/Deadline.
- **کار**: سرویس CRUD با gRPC و ذخیره در Postgres.
- **معیار پذیرش**: تست با `bufconn`، Interceptorهای Logging و Recovery، Context Timeout.
- **مباحث مرتبط**: [HTTP و gRPC](../ecosystem/http-grpc.md)

## سطح پیشرفته

### ‏۱۰. Job Queue با Redis

- **هدف**: Worker Pool، Redis، Graceful Shutdown، Retry/Deadlock، Observability.
- **کار**: صف کار با Workerهای Concurrent و پشتیبانی از Retry و Dead Letter.
- **معیار پذیرش**: تست هم‌زمانی، Metrics، Graceful Shutdown، Resilience در برابر خطای Worker.

### ‏۱۱. Mini Key-Value Store با HTTP

- **هدف**: Concurrent Map یا WAL، HTTP API، Persistence، Snapshot.
- **کار**: KV Store ساده با ذخیره‌سازی فایل و پشتیبانی از Get/Set/Delete.
- **معیار پذیرش**: Race-free با `-race`، تست Load سبک، مستندات API.

### ‏۱۲. Caching Proxy

- **هدف**: Reverse Proxy (`net/http/httputil`)، Cache با TTL، محدودیت اندازه، ETag.
- **کار**: Proxy با Cache در حافظه/Redis و Rate Limiting.
- **معیار پذیرش**: تست‌های Cache Hit/Miss، Timeout و Context، Benchmark با وب‌سرویس محلی.

### ‏۱۳. Distributed Tracing Microservice

- **هدف**: OpenTelemetry، Middleware/Interceptor، Prometheus، Logging ساخت‌یافته.
- **کار**: دو سرویس (HTTP و gRPC) که با Trace ID و Metrics به هم متصل‌اند.
- **معیار پذیرش**: Dashboard یا تست‌های End-to-End که Trace را نشان دهد.

### ‏۱۴. Project: URL Shortener کامل (Production-like)

- **هدف**: ترکیب همهٔ مباحث: CLI، Config، HTTP/gRPC، Database، Migration، Logging، Metrics، Tests، Docker.
- **کار**: پروژه‌ای با ساختار `cmd/`، `internal/`، Dockerfile چندمرحله‌ای، CI و Makefile.
- **معیار پذیرش**: `go test -race`، Lint پاک، Graceful Shutdown، README کامل، Benchmark Queryهای داغ.

## پیشنهاد روند یادگیری

1. مدل و تایپ‌های پایه را با تمرین‌های ۱ تا ۴ مسلط شوید.
2. ‏Concurrency و تست را با تمرین‌های ۴ و ۸ تمرین کنید.
3. یک API کامل با تمرین ۵ یا ۶ بسازید.
4. وارد مباحث Production شوید (۱۱ تا ۱۴) و ابزارهای Profiling/Lint را تجربه کنید.

## منابع تمرین و چالش بیشتر

- ‏https://go.dev/play
- ‏https://gophercises.com
- ‏https://pkg.go.dev
- ‏https://github.com/golang/go/wiki/LearnServerProgramming
- ‏https://go.dev/doc/tutorial/
