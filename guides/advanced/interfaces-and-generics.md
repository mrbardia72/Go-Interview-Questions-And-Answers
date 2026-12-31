# ‏Interfaceها و Generics در Go

در این سند Interfaceها (که قلب طراحی قابل‌تست و انعطاف‌پذیر Go هستند) و Generics (برای کد نوع‌عمومی و بدون تکرار) را بررسی می‌کنیم.

## ‏Interfaceها

```go
type Speaker interface {
    Speak() string
}

type Dog struct {
    Name string
}

func (d Dog) Speak() string {
    return "Woof from " + d.Name
}

func greet(s Speaker) string {
    return s.Speak()
}
```

- در Go پیاده‌سازی Interface **Implicit** است؛ نیازی به کلمهٔ `implements` نیست. هر تایپی که متدهای Interface را داشته باشد، آن Interface را پیاده‌سازی می‌کند.
- ‏Interfaceها را در محل **استفاده** (سمت Consumer) تعریف کنید، نه در Packageی که تایپ را پیاده‌سازی می‌کند. مثال: در پکیج `service` فقط نزدیک‌ترین رفتاری که لازم است را به‌عنوان Interface تعریف کنید.
- ‏Interfaceهای کوچک (**Small Interfaces**) بهترند؛ مثل `io.Reader`، `io.Writer` و `fmt.Stringer`.

### ‏Type Assertion و Type Switch

```go
var v any = "hello"

s, ok := v.(string)
if !ok {
    // نوع متفاوت است
}

switch x := v.(type) {
case string:
    fmt.Println("string:", x)
case int:
    fmt.Println("int:", x)
default:
    fmt.Println("unknown type")
}
```

- همیشه از شکل دو-مقداری (`v, ok`) استفاده کنید تا برنامه Panic نکند.
- ‏`any` همان `interface{}` است (از Go 1.18).

### ‏embedding در Interface

```go
type Reader interface {
    Read(p []byte) (n int, err error)
}

type Writer interface {
    Write(p []byte) (n int, err error)
}

type ReadWriter interface {
    Reader
    Writer
}
```

### دام Interface Nil

```go
var p *int = nil
var x any = p
fmt.Println(x == nil) // false
```

‏Interface وقتی واقعاً `nil` است که هم Type و هم Value آن nil باشند. اگر یک Pointer nil را داخل Interface بگذارید، Interface غیر-nil است و مقایسه با `nil` نتیجهٔ `false` می‌دهد.

## ‏Generics (Go 1.18+)

```go
func Map[T, U any](xs []T, f func(T) U) []U {
    out := make([]U, 0, len(xs))
    for _, x := range xs {
        out = append(out, f(x))
    }
    return out
}

nums := Map([]int{1, 2, 3}, func(i int) string {
    return strconv.Itoa(i)
})
```

### ‏Constraints

```go
type Number interface {
    ~int | ~int64 | ~float64
}

func Sum[T Number](xs []T) T {
    var total T
    for _, x := range xs {
        total += x
    }
    return total
}
```

- ‏`any` هر تایپی را می‌پذیرد؛ `comparable` تایپ‌های قابل مقایسه با `==` و `!=` را.
- ‏`~T` اجازه می‌دهد تایپ‌های تعریف‌شده با نوع پایهٔ `T` هم قبول شوند.
- اتحاد `|` و Interfaceهای Constraint ترکیب‌شدنی هستند.
- ‏Type Inference در فراخوانی معمولاً کار می‌کند و لازم نیست نوع‌ها را صریح بنویسید.

### ‏Type Parameter در Typeها

```go
type Stack[T any] struct {
    items []T
}

func (s *Stack[T]) Push(v T) {
    s.items = append(s.items, v)
}

func (s *Stack[T]) Pop() (T, bool) {
    var zero T
    if len(s.items) == 0 {
        return zero, false
    }
    last := s.items[len(s.items)-1]
    s.items = s.items[:len(s.items)-1]
    return last, true
}
```

- از Go 1.27 به بعد **متدهای جنریک** (Type Parameter روی متد) هم پشتیبانی می‌شوند؛ اما متدهای Interface نمی‌توانند Type Parameter داشته باشند.
- ‏Type Alias جنریک از Go 1.24 پشتیبانی می‌شود و از Go 1.28 اعلام آن حداقل Language Version `go 1.24` می‌خواهد.

### چه زمانی از Generics استفاده کنیم؟

- وقتی الگوریتم یا ساختار دادهای بین چند تایپ مشترک است و Interface باعث از دست رفتن Type Safety یا Allocation اضافه می‌شود (مثل `Map`، `Filter`، `Stack`، `Set`).
- وقتی از Interface استفاده می‌کنید و رفتار (Behavior) مهم است، نه نوع داده.
- به‌ندرت برای کدهایی که فقط با یک تایپ کار می‌کنند Generics بنویسید؛ سادگی مهم‌تر است.

## اشتباهات رایج

- ‏Interface بزرگ ساختن با متدهای زیاد (Interface Pollution).
- برگرداندن Interface از تابعی که باید Struct برگرداند؛ اصل رایج: «Accept interfaces, return structs».
- استفاده از Type Assertion یک‌مقداری و Panic در Runtime.
- فراموش کردن این‌که Pointer nil داخل Interface با `nil` برابر نیست.
- استفاده از Generics در جایی که Interface یا حتی کد ساده کافی است.
- در Go قبل از 1.27 از متدهای جنریک استفاده کردن (در نسخه‌های قدیمی‌تر باید تابع سطح Package بنویسید).

## تمرین

1. یک Interface `Shape` با متد `Area() float64` بسازید و برای `Circle` و `Rectangle` پیاده‌سازی کنید.
2. تابع جنریک `Filter[T any](xs []T, pred func(T) bool) []T` بنویسید و با `int` و `string` تست کنید.
3. یک `Stack[T]` جنریک با `Push`، `Pop` و `Len` پیاده‌سازی کنید.
4. یک Interface `Stringer` سفارشی شبیه `fmt.Stringer` بسازید و از `fmt.Println` با Struct خودتان استفاده کنید.
5. مثالی بنویسید که نشان دهد Interface حاوی Pointer nil با `nil` برابر نیست.

## منابع رسمی

- ‏https://go.dev/tour/methods/9
- ‏https://go.dev/tour/generics/1
- ‏https://go.dev/doc/tutorial/generics
- ‏https://go.dev/blog/generics-proposal
- ‏https://go.dev/blog/interface-values
- ‏https://go.dev/blog/laws-of-reflection
