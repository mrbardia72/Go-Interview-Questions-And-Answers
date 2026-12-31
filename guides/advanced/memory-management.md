# مدیریت حافظه و Garbage Collector در Go

‏Go مدیریت حافظه را با Garbage Collector و Escape Analysis ساده کرده است، اما برای نوشتن برنامه‌های سریع و بدون نشتی باید بدانید تخصیص‌ها (Allocationها) کجا رخ می‌دهند و چطور آن‌ها را کاهش دهید.

## ‏Stack و Heap

- ‏**Stack**: فضای سریع و خودکار برای متغیرهایی که Lifetime آن‌ها در Scope فعلی مشخص است.
- ‏**Heap**: فضای بلندمدت‌تر که توسط Garbage Collector مدیریت می‌شود.
- تصمیم Stack یا Heap بودن یک متغیر توسط **Escape Analysis** کامپایلر گرفته می‌شود، نه صرفاً Pointer بودن آن.

برای دیدن تصمیم‌های Escape Analysis:

```sh
go build -gcflags="-m" ./...
go build -gcflags="all=-m" ./...
```

- اگر Compiler تشخیص دهد Lifetime یک مقدار از Scope فراتر می‌رود یا به تایپی Unexported/Interface منتقل می‌شود، ممکن است Escape کند.
- خیلی از Pointerها می‌توانند روی Stack بمانند؛ «همهٔ Pointerها روی Heap هستند» یک تصور اشتباه رایج است.

## ‏Garbage Collector

- ‏Go Garbage Collector از نوع Concurrent Mark-and-Sweep است و تا حد امکان بدون توقف طولانی اجرا می‌شود.
- در Go 1.26 به بعد GC جدید (Green Tea) به‌صورت پیش‌فرض فعال است و در برنامه‌های حساس به GC می‌تواند سربار قابل‌توجهی را کاهش دهد (جزئیات در [Go 1.26](../../history/release/go1.26.md)).
- دو تنظیم مهم:

| تنظیم | کاربرد |
| --- | --- |
| `GOGC` | درصد رشد Heap قبل از اجرای GC (پیش‌فرض 100)؛ مقدار بیشتر = GC کمتر، حافظه بیشتر، مقدار کمتر = GC بیشتر |
| `GOMEMLIMIT` | سقف نرم حافظهٔ Go (مثلاً `GOMEMLIMIT=512MiB`) برای جلوگیری از OOM |

```sh
GOGC=200 go run .
GOMEMLIMIT=512MiB go run .
GODEBUG=gctrace=1 go run .
```

- با `runtime.ReadMemStats` یا `runtime/metrics` می‌توانید آمار حافظه را اندازه‌گیری کنید.
- ‏`debug.FreeOSMemory()` می‌تواند حافظه را به سیستم برگرداند، اما معمولاً لازم نیست.

## نشتی حافظه (Memory Leak) و Goroutine Leak

‏Go دارد ولی Memory Leak همچنان ممکن است:

- ‏**Goroutine Leak**: Goroutineهایی که روی Channel، Mutex یا I/O منتظر می‌مانند و هیچ‌وقت آزاد نمی‌شوند. با Context/Close/timeout جلوگیری کنید.
- ‏**Slice big backing array**: یک Slice کوچک از یک Array بزرگ می‌تواند کل Array را زنده نگه دارد:

  ```go
  large := make([]byte, 1<<20)
  small := large[:10]

  // کپی کردن تا Array بزرگ آزاد شود
  smallCopy := slices.Clone(small)
  ```

- ‏**Cacheها و Mapها**: Cache بدون محدودیت یا Entryهای حذف‌نشده. سقف حجم/زمان یا TTL بگذارید.
- ‏**Global State**: متغیرهای Global که هرگز آزاد نمی‌شوند.
- ‏**Timer/Ticker**: `time.NewTicker` باید `Stop` شود؛ در Loop از `time.After` بی‌رویه استفاده نکنید.
- ‏**Resources**: فایل، Network Connection و Response Body را همیشه Close کنید.
- ‏**Finalizer** و Referenceهای چرخه‌ای در ساختارهای خاص می‌توانند Free را به تأخیر بیندازند.

### پیدا کردن Leak و Profiling

```sh
# Goroutine profile در تست‌ها
go test -run TestX -memprofile=mem.out ./...
go tool pprof -alloc_space mem.out

# اجرای برنامه با pprof HTTP
# در برنامه از net/http/pprof استفاده کنید:
# import _ "net/http/pprof"
go tool pprof http://localhost:6060/debug/pprof/heap
go tool pprof http://localhost:6060/debug/pprof/goroutine
```

- ‏`go test -bench=. -benchmem` آمار Allocation هر Benchmark را نشان می‌دهد.
- ‏`testing.AllocsPerRun` تعداد Allocation هر اجرا را اندازه می‌گیرد.
- ‏`runtime.NumGoroutine()` برای تشخیص سریع رشد Goroutineها مفید است.

## کاهش Allocationها

- برای Slice و Map اندازهٔ اولیه بدهید:

  ```go
  s := make([]int, 0, 100)
  m := make(map[string]int, 100)
  ```

- برای اتصال رشته‌ها در Loop از `strings.Builder` و برای ساخت داده‌های بایتی از `bytes.Buffer` استفاده کنید.
- از `sync.Pool` برای Objectهای موقت و پرتکرار (مثل Bufferها) استفاده کنید:

  ```go
  var bufPool = sync.Pool{
      New: func() any { return new(bytes.Buffer) },
  }

  buf := bufPool.Get().(*bytes.Buffer)
  buf.Reset()
  defer bufPool.Put(buf)
  ```

- برای فایل‌های بزرگ به‌جای `io.ReadAll` از Stream و `bufio.Scanner`/`io.Copy` استفاده کنید (و در صورت خواندن کامل، `io.LimitReader` بگذارید).
- از Interfaceهای غیرضروری و Boxing (تبدیل مقدار به `any`) پرهیز کنید.
- برای Structهای کوچک که تغییر نمی‌کنند Value Receiver/Value انتقال بهتر است.
- از `slices.Clone` یا `copy` برای جدا کردن Slice از Array بزرگ استفاده کنید.

## تمرین

1. با `go build -gcflags="-m"` بررسی کنید چه مقدارهایی در کدتان Escape می‌کنند.
2. ‏Benchmarkی بنویسید که `strings.Builder` را با `+` در Loop مقایسه کند (`-benchmem`).
3. در یک تست، Goroutine Leak ایجاد کنید و با `go test` یا `runtime.NumGoroutine` پیدا کنید.
4. یک Slice از یک Array بزرگ بسازید و با `slices.Clone` حافظه را آزاد کنید؛ با pprof Heap تفاوت را ببینید.
5. با `GOGC` و `GOMEMLIMIT` روی یک برنامهٔ نمونه تغییر مصرف حافظه را مشاهده کنید.

## منابع رسمی

- ‏https://go.dev/doc/gc-guide
- ‏https://go.dev/blog/pprof
- ‏https://go.dev/blog/escape-analysis
- ‏https://pkg.go.dev/runtime/pprof
- ‏https://pkg.go.dev/runtime/metrics
- ‏https://go.dev/doc/diagnostics
