# ‏Concurrency و Context در Go

‏Go با Goroutineها و Channelها Concurrency را ساده کرده است. در این سند ابزارهای اصلی همزمانی و الگوهای رایج و Context را بررسی می‌کنیم. برای پرسش‌های عمیق‌تر مصاحبه، به بخش [Concurrency](../../interview/Concurrency/Fundamentals/main.md) مراجعه کنید.

## ‏Goroutine

```go
func main() {
    var wg sync.WaitGroup
    wg.Add(1)

    go func() {
        defer wg.Done()
        fmt.Println("hello from goroutine")
    }()

    wg.Wait()
}
```

- ‏Goroutine یک Thread سبک است که با Stack کوچک شروع می‌شود و Go Runtime آن را روی OS Threadها زمان‌بندی می‌کند (`GOMAXPROCS` تعداد Processorهای منطقی را مشخص می‌کند).
- هنگام پایان `main`، همهٔ Goroutineها متوقف می‌شوند؛ برای انتظار از `sync.WaitGroup` یا Channel/Context استفاده کنید.
- ‏**Race Condition**: دسترسی هم‌زمان به داده‌های مشترک بدون همگام‌سازی. همیشه با `go test -race` و `go run -race` تست کنید.
- در Go 1.22+ متغیر Loop در هر تکرار جدید ساخته می‌شود؛ در نسخه‌های قدیمی‌تر باید `v := v` می‌نوشتید.

## ‏Channel

```go
ch := make(chan int)       // Unbuffered
buf := make(chan int, 10)  // Buffered

go func() {
    ch <- 42
}()

fmt.Println(<-ch)
```

- ‏Unbuffered: Send تا زمان آماده بودن Receiver Block می‌شود.
- ‏Buffered: تا پر شدن ظرفیت Send Block نمی‌شود.
- ‏Close را همیشه از سمت **Sender** انجام دهید؛ ارسال روی Channel بسته Panic می‌کند و Receive از Channel بسته مقدار Zero و `ok=false` برمی‌گرداند.
- ‏`for v := range ch` تا Close شدن Channel ادامه می‌دهد.
- ‏Channel nil برای همیشه Block می‌شود؛ می‌توان از آن در `select` برای غیرفعال کردن یک Case استفاده کرد.
- ‏Channelهای جهت‌دار: `chan<- int` (فقط Send) و `<-chan int` (فقط Receive) برای مستندسازی قرارداد توابع.

### ‏select

```go
select {
case v := <-ch1:
    fmt.Println("ch1:", v)
case ch2 <- 10:
    fmt.Println("sent to ch2")
case <-time.After(time.Second):
    fmt.Println("timeout")
default:
    fmt.Println("no ready channel")
}
```

- ‏`select` یکی از Caseهای آماده را انتخاب می‌کند؛ اگر چند Case آماده باشد انتخاب تصادفی است.
- ‏`default` باعث Non-blocking شدن `select` می‌شود.
- برای Cancellation و Timeout به‌جای `time.After` در Loopها از Context استفاده کنید تا Timerها نشت نکنند.

## الگوهای رایج

### ‏Worker Pool

```go
func workerPool(jobs <-chan int, results chan<- int, workers int) {
    var wg sync.WaitGroup
    for i := 0; i < workers; i++ {
        wg.Add(1)
        go func() {
            defer wg.Done()
            for j := range jobs {
                results <- j * 2
            }
        }()
    }
    wg.Wait()
    close(results)
}
```

- ‏Fan-out: توزیع کار بین چند Goroutine.
- ‏Fan-in: ترکیب چند Channel در یک Channel.
- ‏Pipeline: مراحل متوالی که با Channel به هم وصل می‌شوند.
- نمونه‌های بیشتر در [الگوهای Concurrency](../../interview/Concurrency/Patterns/main.md).

## همگام‌سازی با sync و atomic

```go
var (
    mu    sync.Mutex
    count int
)

func increment() {
    mu.Lock()
    defer mu.Unlock()
    count++
}
```

- ‏`sync.Mutex` و `sync.RWMutex`: محافظت از داده‌های مشترک؛ RWMutex برای Readهای زیاد.
- ‏`sync.Once`: اجرای دقیقاً یک‌بار کد (مثل راه‌اندازی Singleton).
- ‏`sync/atomic`: عملیات Atomic روی اعداد و Pointerها (سریع‌تر ولی محدودتر).
- ‏`golang.org/x/sync/errgroup` (پکیج خارجی رسمی Go): اجرای چند Goroutine با مدیریت Error و Context؛ مثال:

  ```go
  g, ctx := errgroup.WithContext(ctx)
  for _, id := range ids {
      g.Go(func() error {
          return process(ctx, id)
      })
  }
  if err := g.Wait(); err != nil {
      return err
  }
  ```

- **قانون طلایی**: «Don't communicate by sharing memory; share memory by communicating» — ولی همیشه Channel بهترین گزینه نیست؛ برای شمارنده‌ها Map از Mutex و Atomic استفاده کنید و برای Workflowها از Channel.

## ‏Context

‏Context برای انتقال Cancellation، Deadline و Metadata در Call Chain استفاده می‌شود.

```go
func fetch(ctx context.Context, url string) error {
    req, err := http.NewRequestWithContext(ctx, http.MethodGet, url, nil)
    if err != nil {
        return err
    }
    resp, err := http.DefaultClient.Do(req)
    if err != nil {
        return err
    }
    defer resp.Body.Close()
    return nil
}
```

### ساخت Contextها

```go
ctx := context.Background()            // ریشهٔ اصلی
ctx = context.TODO()                   // جایگزین موقت

ctx, cancel := context.WithCancel(context.Background())
defer cancel()

ctx, cancel = context.WithTimeout(context.Background(), 3*time.Second)
defer cancel()

deadline := time.Now().Add(time.Minute)
ctx, cancel = context.WithDeadline(context.Background(), deadline)
defer cancel()
```

- ‏`ctx.Done()` یک `<-chan struct{}` برمی‌گرداند که با Cancel/Timeout/Deadline بسته می‌شود:

  ```go
  select {
  case <-ctx.Done():
      return ctx.Err()
  case result := <-work():
      _ = result
  }
  ```

- ‏`context.WithValue` فقط برای Metadata (مثل Request ID) و با کلید از نوع Custom (نه string) استفاده شود؛ برای داده‌های ضروری تابع از پارامتر استفاده کنید.
- ‏Context را به‌عنوان اولین پارامتر تابع (`ctx context.Context`) بگیرید و در Struct نگه ندارید (به‌جز تایپ‌هایی که خودشان Context دارند مثل `http.Request`).
- ‏`context.WithCancelCause` و `context.Cause` (Go 1.20+) دلیل Cancel را نگه می‌دارند.
- برای سیگنال‌های OS: `signal.NotifyContext(context.Background(), os.Interrupt)`.

## اشتباهات رایج

- ‏Goroutine Leak: Goroutineهایی که روی Channel یا Lock برای همیشه منتظر می‌مانند (بدون Context/Close).
- بستن Channel از سمت Receiver (منجر به Panic در Sender).
- ارسال/دریافت بدون Receiver/Sender در Unbuffered Channel (Deadlock).
- نوشتن هم‌زمان در Map از چند Goroutine (Panic: concurrent map writes).
- استفاده از `time.After` در Loopهای طولانی و نشت Timer؛ از `context.WithTimeout` یا `time.Timer` استفاده کنید.
- ‏Copy کردن `sync.Mutex` (مثلاً در Value Receiver یا ارسال در تابع).
- اشتراک داده بدون قفل؛ همیشه `-race` را در CI فعال کنید.
- نادیده گرفتن `ctx.Done()` در توابع طولانی و I/O.

## تمرین

1. یک Worker Pool با ۵ Worker و ۲۰ Job بسازید و نتایج را جمع‌آوری کنید.
2. ‏Fan-in برای دو Channel با `select` پیاده‌سازی کنید.
3. یک تابع HTTP Fetch با Context و Timeout بنویسید.
4. برنامه‌ای بسازید که با `signal.NotifyContext` با Ctrl+C به‌صورت Graceful خارج شود.
5. با `go test -race` یک Race Condition را پیدا و اصلاح کنید.

## منابع رسمی

- ‏https://go.dev/tour/concurrency/1
- ‏https://go.dev/blog/waza-talk
- ‏https://go.dev/blog/pipelines
- ‏https://go.dev/doc/effective_go#concurrency
- ‏https://pkg.go.dev/context
- ‏https://go.dev/blog/context
