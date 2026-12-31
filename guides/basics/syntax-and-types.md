# سینتکس، متغیرها و تایپ‌های داده در Go

‏Go یک زبان کامپایل‌شده، استاتیک‌تایپ و با Garbage Collector است که با سادگی، خوانایی، سرعت و پشتیبانی عالی از Concurrency شناخته می‌شود. در این سند مبانی زبان را یاد می‌گیرید.

## اولین برنامه

```go
package main

import "fmt"

func main() {
    fmt.Println("Hello, Go!")
}
```

- هر برنامهٔ اجرایی در Packageی به نام `main` و تابع `main` شروع می‌شود.
- برای اجرای سریع: `go run .` یا `go run main.go` (جزئیات در [Go Command Handbook](../../go-command-handbook/go-run.md)).

## متغیرها

```go
var name string = "Ali"   // اعلان کامل
var age int               // Zero Value: 0
city := "Tehran"          // اعلان کوتاه؛ فقط داخل تابع
var a, b int = 1, 2       // چند متغیر در یک خط
```

- `:=` فقط داخل تابع مجاز است و حداقل باید یک متغیر جدید در سمت چپ داشته باشد.
- متغیرهای استفاده‌نشده در سطح Package یا تابع باعث خطای کامپایل می‌شوند؛ این یکی از ابزارهای Go برای تمیز نگه‌داشتن کد است.
- ‏**Zero Value** مقدار پیش‌فرض متغیرهای اعلان‌نشده است:

| تایپ | Zero Value |
| --- | --- |
| `int`، `float64`، اعداد | `0` |
| `bool` | `false` |
| `string` | `""` |
| Pointer، Interface، Slice، Map، Channel، Function | `nil` |
| `struct` | صفر بودن فیلدها |
| `array` | صفر بودن عناصر |

- مراقب **Shadowing** باشید: اگر داخل یک Scope با `:=` متغیری هم‌نام بسازید، متغیر بیرونی را سایه می‌اندازید و ممکن است خطای `err` یا متغیر اصلی را نبینید.

## ثابت‌ها و iota

```go
const Pi = 3.14159

const (
    Sunday = iota // 0
    Monday        // 1
    Tuesday       // 2
)
```

- ثابت‌ها نسبت به متغیرها امن‌تر و در زمان کامپایل ارزیابی می‌شوند.
- ‏`iota` برای ساخت مقدارهای شمارشی (Enum) کاربرد دارد.
- ثابت‌های Untyped (مثل `Pi`) انعطاف‌پذیرند و در هر جایی که نوع سازگار باشد استفاده می‌شوند.

## تایپ‌های پایه

- ‏`bool`
- اعداد صحیح: `int`، `int8`، `int16`، `int32`، `int64`، `uint`، `uint8` و ...
- اعداد اعشاری: `float32`، `float64`
- اعداد مختلط: `complex64`، `complex128`
- ‏`byte` (معادل `uint8`) و `rune` (معادل `int32` و نمایش یک کاراکتر Unicode)
- ‏`string` (رشتهٔ تغییرناپذیر UTF-8)

تبدیل نوع در Go صریح است:

```go
var i int = 42
var f float64 = float64(i)
var u uint = uint(i)
```

نکته: تبدیل `int` به `string` در Go 1.28 به بعد فقط برای `byte`/`rune` یا ثابت‌های Rune مجاز است؛ برای تبدیل امن عدد به رشته از `strconv.Itoa` استفاده کنید (جزئیات در [تاریخچهٔ Go 1.28](../../history/release/go1.28.md)).

## رشته‌ها، Runeها و Byteها

رشته‌ها در Go تغییرناپذیر (Immutable) هستند و پشت هر رشته دنباله‌ای از Byteها قرار دارد:

```go
s := "سلام Go"

fmt.Println(len(s))          // تعداد Byteها، نه تعداد کاراکترها
for i, r := range s {
    fmt.Printf("index=%d rune=%q\n", i, r)
}

runes := []rune(s)           // تبدیل به کاراکترها
bytes := []byte(s)           // تبدیل به بایت‌ها
```

- ‏`len(s)` طول Byte است؛ برای شمارش کاراکترها از `utf8.RuneCountInString(s)` یا `len([]rune(s))` استفاده کنید.
- ‏`range` روی رشته، Runeها را برمی‌گرداند.
- برای اتصال مکرر رشته‌ها در Loop از `strings.Builder` استفاده کنید (کارایی بسیار بهتر از `+`).

```go
var b strings.Builder
for i := 0; i < 3; i++ {
    fmt.Fprintf(&b, "item-%d ", i)
}
result := b.String()
```

## کنترل جریان

### ‏if / else

```go
if n := len(s); n > 0 {
    fmt.Println(n)
}
if err := doSomething(); err != nil {
    // مدیریت خطا
}
```

اعلان کوتاه داخل `if` باعث می‌شود متغیر فقط در همان `if`/`else` قابل دسترسی باشد؛ این الگو برای خطاها رایج است.

### ‏for

‏Go فقط یک حلقهٔ `for` دارد که در چند شکل استفاده می‌شود:

```go
for i := 0; i < 5; i++ { ... }   // شکل کلاسیک
for i := range 5 { ... }         // Go 1.22+: اعداد را هم می‌توان range کرد
for condition { ... }            // مثل while
for { ... }                      // حلقهٔ بی‌پایان (با break خارج شوید)
```

### ‏range

```go
for i, v := range []string{"a", "b"} {
    _ = i
    _ = v
}

for k, v := range map[string]int{"a": 1} {
    _ = k
    _ = v
}
```

- ترتیب پیمایش Map در Go تصادفی است؛ روی آن حساب نکنید.
- در Go 1.22+ متغیر Loop برای هر تکرار جدید ساخته می‌شود و مشکل کلاسیک capture در Goroutine برطرف شده است.

### ‏switch

```go
switch n := getValue(); {
case n < 0:
    fmt.Println("منفی")
case n == 0:
    fmt.Println("صفر")
default:
    fmt.Println("مثبت")
}
```

- ‏`switch` می‌تواند بدون Expression باشد یا `switch x := f(); x { ... }` داشته باشد.
- ‏`fallthrough` به‌صورت صریح نوشته می‌شود؛ Go به‌طور پیش‌فرض بعد از Case خارج می‌شود.
- ‏`break` و `continue` در Loop و Label برای کنترل دقیق‌تر موجودند؛ `goto` به‌ندرت لازم می‌شود.

## اشتباهات رایج

- تقسیم صحیح در Go هم صحیح است: `5 / 2 == 2`؛ برای نتیجهٔ اعشاری از `float64` استفاده کنید.
- ‏`len("سلام")` برابر ۸ است نه ۴؛ Byte را با Rune اشتباه نگیرید.
- اتصال رشته در Loop با `+` می‌تواند O(n²) شود؛ از `strings.Builder` استفاده کنید.
- متغیرهای `err` را با `:=` در Scopeهای تودرتو Shadow نکنید.
- مقایسهٔ مستقیم اعداد اعشاری (`a == b`) غالباً اشتباه است؛ مقادیر را از منابع غیردقیق مقایسه نکنید یا از Epsilon استفاده کنید.

## تمرین

1. برنامهٔ FizzBuzz را با `switch` یا `if` بنویسید.
2. تابعی بنویسید که یک رشته را معکوس کند و با Runeها کار کند (برای متن فارسی هم درست باشد).
3. با دریافت یک جمله، تعداد کلمات و تعداد کاراکترها را چاپ کنید.
4. ماشین‌حساب ساده با `switch` و ورودی `fmt.Scan` بنویسید.
5. یک Enum با `iota` برای روزهای هفته بسازید.

## منابع رسمی

- ‏https://go.dev/tour/basics/1
- ‏https://go.dev/doc/effective_go
- ‏https://gobyexample.com/variables
- ‏https://gobyexample.com/strings-and-runes
- ‏https://gobyexample.com/control-structures
