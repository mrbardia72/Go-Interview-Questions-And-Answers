# پکیج‌های پرکاربرد کتابخانهٔ استاندارد

در این سند پکیج‌هایی را می‌بینید که در تقریباً هر پروژهٔ Go استفاده می‌شوند: `fmt`، `strings`، `bytes`، `strconv`، `slices`/`maps`/`sort`، `time`، `log/slog` و `regexp`.

## ‏fmt

```go
fmt.Printf("name=%s age=%d score=%.2f\n", "Ali", 30, 12.345)
s := fmt.Sprintf("id=%d", 42)
_ = s

fmt.Println([]int{1, 2}) // [1 2]
fmt.Printf("%v\n", struct{ A int }{A: 1})   // {1}
fmt.Printf("%+v\n", struct{ A int }{A: 1})  // {A:1}
fmt.Printf("%#v\n", struct{ A int }{A: 1})  // struct { A int }{A:1}
fmt.Printf("%T\n", 42)                      // int
fmt.Printf("%q\n", "سلام")                  // رشتهٔ Quoted
```

‏Verbهای پرکاربرد:

| Verb | کاربرد |
| --- | --- |
| `%v` | فرمت پیش‌فرض |
| `%+v` | با نام فیلدهای Struct |
| `%#v` | نمایش Go-syntax |
| `%T` | تایپ مقدار |
| `%s` | رشته |
| `%q` | رشتهٔ Quoted |
| `%d` | عدد صحیح |
| `%f` / `%.2f` | اعشاری |
| `%t` | بولی |
| `%x` / `%X` | Hex |
| `%p` | Pointer |
| `%c` | کاراکتر (Rune) |
| `%w` | فقط در `fmt.Errorf` برای Wrapping Error |

- برای ساخت خطا از `fmt.Errorf` استفاده کنید، نه `Sprintf` + `errors.New`.
- برای خواندن ورودی از `fmt.Scan`، `fmt.Scanln` یا `bufio.Scanner` استفاده کنید (دومی برای خطوط طولانی بهتر است).

## ‏strings و bytes

```go
strings.Contains("hello world", "world")   // true
strings.HasPrefix("golang", "go")          // true
strings.TrimSpace("  hi  ")                // "hi"
strings.Split("a,b,c", ",")                // [a b c]
strings.Join([]string{"a", "b"}, "-")      // "a-b"
strings.ReplaceAll("x-y-z", "-", "_")      // "x_y_z"
strings.ToLower("GO")                      // "go"
left, right, found := strings.Cut("a=b", "=") // "a", "b", true
```

- ‏`strings.Builder` برای ساخت رشته‌ها در Loop (عملکرد بهتر و Allocation کمتر):

  ```go
  var b strings.Builder
  b.WriteString("hello")
  fmt.Fprintf(&b, " %s", "world")
  out := b.String()
  ```

- ‏`strings.Fields(s)` رشته را بر اساس فاصله‌های سفید تقسیم می‌کند.
- پکیج `bytes` API مشابهی برای `[]byte` دارد: `bytes.Contains`، `bytes.Split`، `bytes.Buffer` و ... . در پردازش داده‌های بایتی (فایل، شبکه، JSON) از `bytes.Buffer` استفاده کنید.
- ‏`strings.EqualFold` برای مقایسهٔ بدون حساسیت به بزرگی/کوچکی حروف.

## ‏strconv

```go
n, err := strconv.Atoi("42")
s := strconv.Itoa(42)
f, err := strconv.ParseFloat("3.14", 64)
b, err := strconv.ParseBool("true")
i64, err := strconv.ParseInt("ff", 16, 64)

quoted := strconv.Quote("سلام")
unquoted, err := strconv.Unquote(quoted)
```

- برای تبدیل عدد به رشته، `strconv.Itoa` سریع‌تر و واضح‌تر از `fmt.Sprintf` است.
- همیشه خطای `Atoi`/`Parse*` را بررسی کنید.

## ‏slices، maps و sort (Go 1.21+)

```go
import (
    "maps"
    "slices"
)

nums := []int{3, 1, 2}
slices.Sort(nums)                      // [1 2 3]
slices.Reverse(nums)                   // [3 2 1]
slices.Contains(nums, 2)               // true
slices.Index(nums, 2)                  // 1
slices.Compact([]int{1, 1, 2, 2})      // [1 2]
cloned := slices.Clone(nums)           // کپی مستقل

m := map[string]int{"a": 1}
m2 := maps.Clone(m)
m2["b"] = 2
```

- ‏`slices.SortFunc` برای مرتب‌سازی با Comparator سفارشی:

  ```go
  type User struct {
      Name string
      Age  int
  }
  users := []User{{"Ali", 30}, {"Sara", 25}}
  slices.SortFunc(users, func(a, b User) int {
      return strings.Compare(a.Name, b.Name)
  })
  ```

- ‏APIهای قدیمی `sort.Ints`، `sort.Strings` و `sort.Slice` همچنان کار می‌کنند ولی `slices`/`maps` خواناتر و Type-Safe هستند.
- برای Map از نظر ترتیب کلیدها استفاده نکنید؛ اگر نیاز به ترتیب دارید، کلیدها را در Slice بگیرید و مرتب کنید.

## ‏time

```go
now := time.Now()
later := now.Add(2 * time.Hour)
diff := later.Sub(now) // time.Duration

// Layout مرجع در Go: Mon Jan 2 15:04:05 MST 2006
formatted := now.Format(time.RFC3339)
parsed, err := time.Parse(time.RFC3339, "2026-01-02T15:04:05Z")
_ = parsed

time.Sleep(100 * time.Millisecond)

ctx, cancel := context.WithTimeout(context.Background(), 2*time.Second)
defer cancel()
<-ctx.Done()
```

- ‏`time.Duration` نانوثانیه است؛ از ثابت‌های `time.Second`، `time.Millisecond` و ... استفاده کنید.
- ‏Layout تاریخ در Go با زمان مرجع `Mon Jan 2 15:04:05 MST 2006` تعریف می‌شود؛ از ثابت‌های آماده مثل `time.RFC3339`، `time.RFC3339Nano` یا `time.DateTime` (Go 1.20+) استفاده کنید.
- ‏`time.Ticker` را با `Stop()` متوقف کنید و `time.After` را در Loopهای طولانی به کار نبرید.
- برای Session/Timeout از Context استفاده کنید نه Sleep.

## ‏log/slog (Go 1.21+)

```go
import "log/slog"

logger := slog.New(slog.NewJSONHandler(os.Stdout, &slog.HandlerOptions{
    Level: slog.LevelDebug,
}))

logger.Info("user logged in",
    slog.String("user_id", "u-123"),
    slog.Int("attempt", 1),
)
logger.Error("db query failed", slog.Any("err", err))
```

- ‏`slog` لاگ ساخت‌یافته (Structured Logging) را به‌صورت استاندارد فراهم می‌کند.
- ‏Handlerهای `JSONHandler` و `TextHandler` موجودند؛ برای Testing می‌توانید Handler سفارشی یا `slog.NewTextHandler(&buf, nil)` استفاده کنید.
- با `logger.With(...)` فیلدهای مشترک (مثل Request ID) را اضافه کنید.
- برای پروژه‌های جدید به‌جای `log.Printf` از `log/slog` استفاده کنید.

## ‏regexp

```go
var emailRe = regexp.MustCompile(`^[^@\s]+@[^@\s]+\.[^@\s]+$`)

matched := emailRe.MatchString("a@b.com")
matches := emailRe.FindStringSubmatch("a@b.com")
replaced := emailRe.ReplaceAllString("a@b.com", "EMAIL")
```

- ‏Regex را یک بار در سطح Package با `MustCompile` بسازید، نه در Loop.
- برای Regexهای ساده (مثل Prefix/Suffix) از `strings` استفاده کنید که سریع‌تر است.
- برای الگوهای پیچیده یا داده‌های حجیم، Regex را با Benchmark بسنجید.

## تمرین

1. برنامه‌ای بنویسید که یک فایل CSV کوچک را بخواند و با `strings.Split`/`encoding/csv` پردازش کند.
2. ‏JSON یک Struct را با `log/slog` لاگ کنید و ساعت اجرا را با `time` فرمت کنید.
3. با `slices.SortFunc` کاربران را بر اساس سن و سپس نام مرتب کنید.
4. یک اعتبارسنجی سادهٔ ایمیل یا شمارهٔ تلفن با `regexp` بنویسید.
5. ‏Benchmark بگیرید که `fmt.Sprintf` و `strconv.Itoa` را مقایسه کند.

## منابع رسمی

- ‏https://pkg.go.dev/fmt
- ‏https://pkg.go.dev/strings
- ‏https://pkg.go.dev/bytes
- ‏https://pkg.go.dev/strconv
- ‏https://pkg.go.dev/slices
- ‏https://pkg.go.dev/maps
- ‏https://pkg.go.dev/time
- ‏https://pkg.go.dev/log/slog
- ‏https://pkg.go.dev/regexp
- ‏https://go.dev/blog/slog
