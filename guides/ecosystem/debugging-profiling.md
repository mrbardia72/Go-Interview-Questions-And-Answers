# ‏Debugging و Profiling در Go

‏Go ابزارهای داخلی قدرتمندی برای Debugging، Profiling و Diagnostics دارد. در این سند مهم‌ترین آن‌ها را می‌بینید.

## ‏Delve (دیباگر Go)

‏Delve دیباگر رسمی پروژهٔ Go است:

```sh
# نصب
go install github.com/go-delve/delve/cmd/dlv@latest

# دیباگ یک برنامه (در ریشهٔ ماژول)
dlv debug .

# دیباگ یک پکیج مشخص
dlv debug ./cmd/api

# دیباگ تست‌ها
dlv test ./pkg/foo

# اتصال به یک Process در حال اجرا
dlv attach <pid>

# اجرای یک Binary با دیباگر
dlv exec ./bin/app
```

دستورهای مهم داخل Delve:

```text
break main.main       # تنظیم Breakpoint
continue              # ادامه اجرا
next                  # اجرای خط بعد
step                  # ورود به تابع
print variable        # چاپ مقدار متغیر
locals                # نمایش متغیرهای محلی
goroutines            # لیست Goroutineها
stack                 # Stack Trace
quit                  # خروج
```

- برای Debug بهتر، Binary را با غیرفعال شدن Optimization بسازید: `go build -gcflags="all=-N -l" ./cmd/api`.
- ‏VS Code با Go Extension به‌صورت یکپارچه از Delve استفاده می‌کند (`launch.json` با `type: "go"`).
- ‏GoLand هم دیباگر اختصاصی دارد که روی Delve/Dlv ساخته شده است.

## ‏Race Detector

```sh
go test -race ./...
go run -race .
go build -race ./cmd/app
```

- ‏Race Detector در زمان اجرا دسترسی هم‌زمان بدون همگام‌سازی را پیدا می‌کند.
- همیشه در CI تست‌ها را با `-race` اجرا کنید.

## ‏Profiling با pprof

‏`pprof` برای بررسی CPU، حافظه، Goroutine، Lock و Block استفاده می‌شود.

### فعال کردن پروفایل در برنامه

```go
import (
    _ "net/http/pprof"
    "net/http"
    "log"
)

func main() {
    // در محیط Production این مسیر را پشت احراز هویت/شبکهٔ خصوصی قرار دهید
    go func() {
        log.Println(http.ListenAndServe("localhost:6060", nil))
    }()
    // ...
}
```

یا با `runtime/pprof` مستقیماً فایل Profile بنویسید:

```go
f, err := os.Create("cpu.out")
if err != nil {
    log.Fatal(err)
}
defer f.Close()

if err := pprof.StartCPUProfile(f); err != nil {
    log.Fatal(err)
}
defer pprof.StopCPUProfile()
```

### دستورهای pprof

```sh
# CPU Profile (۳۰ ثانیه از مسیر HTTP)
go tool pprof http://localhost:6060/debug/pprof/profile?seconds=30

# Heap / Alloc
go tool pprof http://localhost:6060/debug/pprof/heap
go tool pprof -alloc_space http://localhost:6060/debug/pprof/allocs

# Goroutine
go tool pprof http://localhost:6060/debug/pprof/goroutine

# Block و Mutex
go tool pprof http://localhost:6060/debug/pprof/block
go tool pprof http://localhost:6060/debug/pprof/mutex

# باز کردن UI تعاملی
go tool pprof -http=:8080 cpu.out
```

دستورهای داخل pprof: `top`، `list <function>`، `web`، `peek`، `traces` و `help`.

- ‏`top` پرمصرف‌ترین توابع را نشان می‌دهد.
- ‏`list FunctionName` خطوط داغ (Hot) آن تابع را نمایش می‌دهد.
- ‏`-http=:8080` یک رابط وب با Flame Graph، Top و List فراهم می‌کند.
- برای Goroutine Leak، پروفایل `goroutineleak` در Go 1.27+ (و آزمایشی در 1.26) در دسترس است؛ ببینید [Go 1.26](../../history/release/go1.26.md) و [Go 1.27](../../history/release/go1.27.md).

## ‏Execution Trace

```sh
go test -trace=trace.out ./...
go run -trace=trace.out .   # در صورت پشتیبانی Flag
go tool trace trace.out
```

- ‏Trace برای تحلیل زمان‌بندی Goroutineها، Block شدن‌ها و استفاده از Processorها مفید است.
- در تست‌ها: `go test -trace=trace.out ./...` و سپس `go tool trace trace.out`.

## ابزارهای دیگر

- ‏`go tool objdump -s <symbol> ./bin/app` برای مشاهدهٔ Assembly.
- ‏`go build -gcflags="-m" ./...` برای Escape Analysis و Inlining.
- ‏`go vet`، `staticcheck` و `golangci-lint` برای یافتن باگ‌های ایستا (به [ابزارهای Lint](../../tools/lint/README.md) مراجعه کنید).
- ‏`runtime/metrics` و `runtime.ReadMemStats` برای متریک‌های Runtime.
- ‏`GODEBUG=gctrace=1` برای مشاهدهٔ رویدادهای GC.

## ‏Logging و Diagnostics

- از `log/slog` برای Structured Logging استفاده کنید و در Errorها `err` را به‌صورت Field ثبت کنید.
- در Middlewareهای HTTP، Panic را Recover کنید و Stack Trace را لاگ کنید (`debug.Stack()`).
- از `context` برای Timeout و Cancellation استفاده کنید تا Goroutineها معلق نمانند.
- در Production از Endpointهای pprof محافظت کنید (یا فقط روی localhost فعال کنید).

## اشتباهات رایج

- فراموش کردن `defer pprof.StopCPUProfile()` و از دست دادن Profile.
- باز کردن `net/http/pprof` روی اینترنت عمومی (خطر امنیتی).
- ‏Debug کردن Binary بهینه‌شده بدون `-N -l` و دیدن متغیرهای حذف‌شده.
- اجرای `go test -race` فقط روی سیستم لوکال و نه در CI.
- نادیده گرفتن Profileهای Goroutine و Block در برنامه‌های Concurrent.

## تمرین

1. یک برنامه ساده را با Delve اجرا کنید، Breakpoint بگذارید و مقدار متغیرها را ببینید.
2. یک Race Condition عمدی بسازید و با `go test -race` پیدا کنید.
3. یک Endpoint کند بسازید، CPU Profile بگیرید و تابع داغ را پیدا کنید.
4. یک Goroutine Leak ایجاد کنید و با `pprof goroutine` یا `goroutineleak` پیدا کنید.
5. یک تست Benchmark را با `-trace` اجرا کنید و Trace را در مرورگر بررسی کنید.

## منابع رسمی

- ‏https://go.dev/doc/diagnostics
- ‏https://go.dev/blog/pprof
- ‏https://pkg.go.dev/runtime/pprof
- ‏https://go.dev/doc/gc-guide
- ‏https://github.com/go-delve/delve
- ‏https://go.dev/blog/race-detector
