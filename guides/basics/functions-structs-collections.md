# توابع، Structها، Collectionها و Packageها

در این سند توابع، Structها و متدها، Array/Slice/Map و در نهایت ساخت Package و Module را یاد می‌گیرید.

## توابع

```go
func add(a, b int) int {
    return a + b
}

func divmod(a, b int) (int, int, error) {
    if b == 0 {
        return 0, 0, errors.New("division by zero")
    }
    return a / b, a % b, nil
}

func sum(nums ...int) int {
    total := 0
    for _, n := range nums {
        total += n
    }
    return total
}
```

### نکته‌های توابع

- ‏**Multi Return** و **Named Result** رایج‌اند؛ برای خطاها همیشه مقدار `error` را به‌عنوان آخرین Return بگذارید.
- ‏**Variadic** (`...T`) صفر یا بیشتر آرگومان می‌گیرد: `sum(1, 2, 3)`.
- ‏**Closure**: تابع داخل تابع می‌تواند متغیرهای بیرونی را Capture کند:

  ```go
  func counter() func() int {
      n := 0
      return func() int {
          n++
          return n
      }
  }
  ```

- ‏**Function Type**: توابع شهروند درجه‌یک هستند و می‌توانند به‌عنوان آرگومان یا Return Value پاس شوند:

  ```go
  func apply(xs []int, f func(int) int) []int {
      out := make([]int, len(xs))
      for i, x := range xs {
          out[i] = f(x)
      }
      return out
  }
  ```

- ‏**defer**: اجرای یک تابع را به پایان تابع فعلی موکول می‌کند (به ترتیب LIFO). برای بستن فایل، آزادسازی قفل و ...:

  ```go
  f, err := os.Open("data.txt")
  if err != nil {
      return err
  }
  defer f.Close()
  ```

  توجه: مقدار آرگومان‌های `defer` در لحظهٔ تعریف ارزیابی می‌شود و `defer` داخل Loop تا پایان تابع اجرا نمی‌شود؛ از آن در Loopهای طولانی پرهیز کنید.

- ‏`panic` و `recover` برای خطاهای برنامه‌نویسی هستند نه جریان عادی؛ جزئیات در [Error Handling در Go](../advanced/error-handling.md).

## ‏Structها و متدها

```go
type User struct {
    ID      int
    Name    string
    Email   string
}

func NewUser(id int, name, email string) User {
    return User{ID: id, Name: name, Email: email}
}

func (u User) DisplayName() string {
    return u.Name
}

func (u *User) Rename(name string) {
    u.Name = name
}
```

- ‏Literalهای Keyed (مثل `User{Name: "Ali"}`) بهتر از Unkeyed هستند؛ با افزودن فیلد جدید به Struct، کد نمی‌شکند.
- ‏Structها می‌توانند Zero Value قابل‌استفاده داشته باشند؛ سعی کنید تایپ‌ها بدون نیاز به Constructor هم کار کنند.
- ‏**Value Receiver** نسخه‌ای از Struct را کپی می‌کند؛ **Pointer Receiver** می‌تواند مقدار اصلی را تغییر دهد. برای یک Struct بهتر است Receiverها را یکدست نگه دارید.
- اگر Struct بزرگ است یا نیاز به تغییر دارد، Pointer Receiver انتخاب کنید.
- ‏**Embedding** برای ترکیب قابلیت‌ها به‌جای Inheritance:

  ```go
  type Base struct {
      ID int
  }

  func (b Base) Describe() string {
      return fmt.Sprintf("ID=%d", b.ID)
  }

  type Entity struct {
      Base
      Name string
  }

  e := Entity{Base: Base{ID: 1}, Name: "sample"}
  fmt.Println(e.ID, e.Describe())
  ```

- ‏**Struct Tag** برای متادیتا (مثل JSON) استفاده می‌شود:

  ```go
  type Person struct {
      Name string `json:"name"`
      Age  int    `json:"age,omitempty"`
  }
  ```

- ‏Structهای حاوی `sync.Mutex` یا `sync.WaitGroup` را با Value کپی نکنید؛ از Pointer استفاده کنید.

## ‏Arrayها، Sliceها و Mapها

### ‏Array

اندازهٔ Array بخشی از تایپ است و طول آن را نمی‌توان تغییر داد:

```go
var a [3]int          // [0 0 0]
b := [3]string{"x", "y", "z"}
```

### ‏Slice

‏Slice یک View از یک Array پشت‌سر است و طول و ظرفیت دارد:

```go
s := make([]int, 0, 8) // len=0, cap=8
s = append(s, 1, 2, 3)

sub := s[1:3]          // از عنصر 1 تا 2؛ Array پشتی را به اشتراک می‌گذارد
clone := slices.Clone(s) // کپی مستقل (Go 1.21+)
```

- ‏`append` در صورت پر شدن ظرفیت، Array جدید می‌سازد و کپی می‌کند؛ بنابراین اگر دو Slice یک Array پشتی را به اشتراک بگذارند، تغییرات می‌توانند روی هم اثر بگذارند.
- ‏Slice بزرگ را برای یک Slice کوچک نگه ندارید: با `slices.Clone` یا `copy` به Slice جدید کپی کنید تا Array بزرگ آزاد شود (جزئیات در [مدیریت حافظه](../advanced/memory-management.md)).
- ‏`copy(dst, src)` کپی بین Sliceها را انجام می‌دهد.

### ‏Map

```go
m := map[string]int{"a": 1}
m["b"] = 2

if v, ok := m["a"]; ok {
    fmt.Println("found:", v)
}
delete(m, "b")
```

- ‏Map با `make(map[string]int)` یا Literal ساخته می‌شود؛ Map صفر (nil) را می‌توان خواند ولی در آن نوشت (Panic می‌کند).
- ترتیب پیمایش Map تصادفی است.
- ‏Map برای نوشتن هم‌زمان از چند Goroutine امن نیست؛ برای Concurrent از `sync.Map` یا قفل استفاده کنید.

### پکیج‌های slices و maps (Go 1.21+)

```go
import (
    "maps"
    "slices"
)

slices.Contains([]int{1, 2}, 2)   // true
slices.Sort(numbers)
slices.Equal(a, b)
cloned := slices.Clone(s)
m2 := maps.Clone(m)
```

## ‏Packageها و Moduleها

```go
// فایل: internal/greeting/greeting.go
package greeting

// Exported: از بیرون Package قابل دسترسی است
func Hello(name string) string {
    return "Hello, " + name
}

// Unexported: فقط داخل همین Package قابل استفاده است
func helper() {}
```

- در Go، نام شناسه‌های Exportشده با حرف بزرگ شروع می‌شود و بقیه Unexported هستند.
- نام Package کوتاه، lowercase و بدون Underscore باشد؛ از تکرار نام Package در نام تابع بپرهیزید (مثل `http.HTTPClient` بد است؛ `http.Client` خوب است).
- فایل‌های یک پوشه یک Package را می‌سازند؛ `init()` برای مقداردهی اولیه استفاده می‌شود اما سعی کنید از آن کمتر استفاده کنید.
- برای ساخت ماژول جدید `go mod init example.com/myproject` را اجرا کنید؛ جزئیات در [go mod](../../go-command-handbook/go-mod.md).
- پوشهٔ `internal/` دسترسی کدهای داخل آن را به بدنهٔ یک ماژول محدود می‌کند.

## اشتباهات رایج

- کپی کردن Struct حاوی Mutex یا WaitGroup با Value Receiver یا Assign.
- فراموش کردن این‌که Slice در تابع، Header کپی می‌شود ولی عناصر و Array پشتی اشتراکی‌اند.
- نوشتن در Map صفر (nil) و Panic گرفتن.
- نوشتن هم‌زمان در Map از چند Goroutine.
- ‏Capture کردن متغیر Loop در Goroutine: در Go قبل از 1.22 باید متغیر را کپی می‌کردید (`v := v`)؛ در Go 1.22+ هر تکرار متغیر مستقل دارد.
- نگه داشتن Array بزرگ با یک Slice کوچک.

## تمرین

1. یک Stack ساده با Slice پیاده‌سازی کنید (`Push`، `Pop`، `Peek`، `IsEmpty`).
2. یک دفترچه‌تلفن با Map بنویسید که قابلیت اضافه، جستجو و حذف داشته باشد.
3. یک Struct `Book` با متدهای Pointer و Value بسازید و نشان دهید کدام متد تغییر ایجاد می‌کند.
4. ‏Struct `User` را با Embedding به `Admin` توسعه دهید و متد `Describe` را استفاده کنید.
5. یک Package به نام `mathutil` بسازید که تابع Exportشده و یک تابع داخلی داشته باشد و از پکیج دیگری آن را Import کنید.

## منابع رسمی

- ‏https://go.dev/tour/moretypes/1
- ‏https://go.dev/doc/effective_go
- ‏https://gobyexample.com/functions
- ‏https://gobyexample.com/structs
- ‏https://gobyexample.com/slices
- ‏https://gobyexample.com/maps
- ‏https://go.dev/blog/slices-intro
