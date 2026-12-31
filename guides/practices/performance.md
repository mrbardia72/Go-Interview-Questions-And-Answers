# ‏Performance Optimization در Go

بهینه‌سازی Performance در Go یک فرآیند مهندسی است: اول اندازه‌گیری، بعد تشخیص گلوگاه و در نهایت بهینه‌سازی هدفمند. هرگز بر اساس حدس بهینه‌سازی نکنید.

## چرخهٔ بهینه‌سازی

1. ‏**Benchmark** بگیرید و Baseline تعیین کنید (`go test -bench=. -benchmem`).
2. ‏**Profile** بگیرید (CPU، Heap، Goroutine، Block، Mutex) و گلوگاه را پیدا کنید.
3. یک تغییر کوچک بدهید و دوباره Benchmark بگیرید.
4. با `benchstat` نتایج قبل و بعد را مقایسه کنید.
5. تست‌ها و Race Detector را اجرا کنید.

```sh
go test -bench=. -benchmem ./...
go test -bench=BenchmarkParse -benchtime=3s -count=5 ./...
go test -bench=. -cpuprofile=cpu.out -memprofile=mem.out ./...
go tool pprof -http=:8080 cpu.out
go tool pprof -alloc_space mem.out
go tool trace trace.out
```

## یافتن گلوگاه با pprof و trace

- ‏**CPU Profile**: کدام تابع بیشترین زمان CPU را می‌گیرد؟
- ‏**Heap/Alloc Profile**: کدام کد بیشترین Allocation را دارد؟
- ‏**Goroutine/Block/Mutex Profile**: مشکل همزمانی، Lock Contention یا Goroutine Leak.
- ‏**Execution Trace**: زمان‌بندی Goroutineها، Stop-the-world و I/O.

```go
// در برنامهٔ HTTP (فقط در محیط‌های غیرProduction یا با احتیاط)
import _ "net/http/pprof"

go func() {
    log.Println(http.ListenAndServe("localhost:6060", nil))
}()
```

```sh
go tool pprof http://localhost:6060/debug/pprof/heap
go tool pprof http://localhost:6060/debug/pprof/profile?seconds=30
```

جزئیات بیشتر در [Debugging و Profiling](../ecosystem/debugging-profiling.md).

## کاهش Allocationها

- ‏Slice/Map را با ظرفیت اولیه بسازید:

  ```go
  users := make([]User, 0, len(ids))
  cache := make(map[string]int, 1024)
  ```

- برای اتصال رشته در Loop از `strings.Builder` استفاده کنید (نه `+`):

  ```go
  var b strings.Builder
  for _, s := range parts {
      b.WriteString(s)
  }
  result := b.String()
  ```

- از `sync.Pool` برای Bufferها و Objectهای موقت پرتکرار استفاده کنید.
- از `bytes.Buffer` برای جمع‌آوری داده‌های بایتی استفاده کنید.
- از Interface و Boxing غیرضروری (`any`) پرهیز کنید.
- ‏Structهای کوچک را با Value پاس بدهید تا از Allocation روی Heap جلوگیری شود (اگر Escape نکند).
- برای خواندن فایل‌های بزرگ از Stream و `bufio` استفاده کنید نه `io.ReadAll`.
- در Sliceهای بزرگ، Slice کوچک را با `slices.Clone`/`copy` جدا کنید تا Array پشتی آزاد شود.

## ‏Escape Analysis

```sh
go build -gcflags="-m" ./...
go build -gcflags="all=-m" ./...
```

- «همهٔ Pointerها روی Heap نیستند»: کامپایلر بسیاری از مقادیر را روی Stack نگه می‌دارد.
- مقادیری که از Scope خارج می‌شوند، در Interface قرار می‌گیرند یا به Goroutine/Channel می‌روند، ممکن است Escape کنند.
- با تغییر طراحی می‌توانید Escape را کم کنید؛ اما همیشه قبل از پیچیده کردن کد، Benchmark بگیرید.

## ‏Concurrency و Performance

- همیشه `GOMAXPROCS` و نوع بار کاری (CPU-bound یا I/O-bound) را در نظر بگیرید.
- برای کارهای I/O-bound می‌توانید تعداد Goroutineها را بالا ببرید؛ برای CPU-bound، تعداد هسته‌ها مهم است.
- از Worker Pool برای کنترل تعداد عملیات هم‌زمان استفاده کنید (جزئیات در [Concurrency](../advanced/concurrency-and-context.md)).
- از Batching و Pipeline برای کاهش Overhead استفاده کنید.
- از Lockهای ریزتر یا `sync.RWMutex`/`atomic` استفاده کنید؛ اما همیشه Lock Contention را با Profile اندازه‌گیری کنید.

## دیتابیس و I/O

- ‏Connection Pool را تنظیم کنید (`SetMaxOpenConns`، `SetMaxIdleConns`، `SetConnMaxLifetime`).
- ‏Queryها را با Index و EXPLAIN بهینه کنید؛ از N+1 Query پرهیز کنید.
- از `context` و Timeout برای جلوگیری از انتظارهای بی‌پایان استفاده کنید.
- در I/O شبکه/فایل از Buffer (`bufio.Reader`/`bufio.Writer`) استفاده کنید.

## ‏GC و حافظه

- ‏`GOGC` و `GOMEMLIMIT` را بشناسید و در صورت نیاز تنظیم کنید:

  ```sh
  GOGC=200 go run .
  GOMEMLIMIT=512MiB go run .
  ```

- در Go 1.26+ GC جدید (Green Tea) به‌صورت پیش‌فرض فعال است و می‌تواند سربار GC را در برنامه‌های حساس کاهش دهد (جزئیات در [Go 1.26](../../history/release/go1.26.md)).
- نشتی حافظه و Goroutine Leak را با Profile و تست‌های طولانی پیدا کنید.

## اشتباهات رایج در بهینه‌سازی

- بهینه‌سازی قبل از اندازه‌گیری.
- استفادهٔ نادرست از Goroutine برای کارهای کوچک (Overhead بیشتر از سود).
- ‏Cache پیچیده بدون سیاست Eviction و Invalidations.
- ‏Benchmark بدون `-benchmem` و بدون `b.Loop()`/`b.ResetTimer()`.
- ‏Copy کردن Mutex یا استفادهٔ زیاد از `interface{}` در Hot Path.
- نادیده گرفتن زمان Startup و مصرف حافظه در ازای بهبود ناچیز CPU.

## تمرین

1. یک Benchmark برای `concat` رشته‌ها با `+` و `strings.Builder` بنویسید و با `-benchmem` مقایسه کنید.
2. یک CPU Profile از یک برنامه بگیرید و داغ‌ترین تابع را پیدا کنید.
3. با `go build -gcflags="-m"` یک Escape Analysis انجام دهید و یک Allocation را حذف کنید.
4. یک Query N+1 در کد دیتابیس پیدا و با JOIN یا Batch اصلاح کنید.
5. با `sync.Pool` یک Buffer Pool بسازید و Allocation را در Benchmark کاهش دهید.

## منابع رسمی

- ‏https://go.dev/doc/gc-guide
- ‏https://go.dev/blog/pprof
- ‏https://go.dev/blog/escape-analysis
- ‏https://pkg.go.dev/runtime/pprof
- ‏https://go.dev/doc/diagnostics
- ‏https://pkg.go.dev/testing
