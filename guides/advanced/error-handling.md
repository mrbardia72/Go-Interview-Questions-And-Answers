# ‏Error Handling در Go

‏Error Handling یکی از مهم‌ترین بخش‌های طراحی در Go است. فلسفهٔ Go این است که خطاها مقادیر عادی هستند و باید صریح مدیریت شوند.

## تایپ error

```go
type error interface {
    Error() string
}
```

ساخت خطای ساده:

```go
import (
    "errors"
    "fmt"
)

err1 := errors.New("something went wrong")

err2 := fmt.Errorf("failed to load config: %w", err1)
```

- همیشه `error` را به‌عنوان آخرین مقدار Return برگردانید.
- خطا را با Context و اطلاعات مفید Wrap کنید؛ از `%w` برای Wrapping استفاده کنید.
- از مقایسهٔ رشته‌ای خطاها (`err.Error() == "..."`) پرهیز کنید.

## خطاهای Sentinels، Custom Types و errors.Is / errors.As

### ‏Sentinel Error

```go
var ErrNotFound = errors.New("not found")

func FindUser(id int) (*User, error) {
    if id <= 0 {
        return nil, ErrNotFound
    }
    // ...
}
```

بررسی با `errors.Is`:

```go
user, err := FindUser(1)
if errors.Is(err, ErrNotFound) {
    // مدیریت مورد NotFound
}
```

### ‏Custom Error Type

```go
type ValidationError struct {
    Field string
    Msg   string
}

func (e *ValidationError) Error() string {
    return fmt.Sprintf("validation failed on %s: %s", e.Field, e.Msg)
}
```

استخراج با `errors.As`:

```go
var ve *ValidationError
if errors.As(err, &ve) {
    fmt.Println("field:", ve.Field)
}
```

- در Go 1.26 تابع جنریک `errors.AsType` هم اضافه شده است:

  ```go
  if ve, ok := errors.AsType[*ValidationError](err); ok {
      _ = ve.Field
  }
  ```

- ‏`errors.Join` (Go 1.20+) چند خطا را ترکیب می‌کند و با `errors.Is`/`errors.As` روی همه بررسی می‌شود:

  ```go
  combined := errors.Join(err1, err2)
  ```

## ‏Wrapping و Unwrapping

- ‏`fmt.Errorf("doing X: %w", err)` خطا را Wrap می‌کند؛ `errors.Unwrap(err)` یا `errors.Is`/`errors.As` آن را باز می‌کنند.
- از `%v` به‌جای `%w` استفاده نکنید مگر بخواهید زنجیرهٔ خطا را قطع کنید.
- پیام خطا را با Context مفید کامل کنید، اما از تکرار اطلاعات و لاگ کردن + برگرداندن همان خطا در چند لایه اجتناب کنید (در لایهٔ نهایی یک بار لاگ کنید یا به Middleware واگذار کنید).

## ‏panic و recover

```go
func safeDivide(a, b int) (result int, err error) {
    defer func() {
        if r := recover(); r != nil {
            err = fmt.Errorf("panic recovered: %v", r)
        }
    }()
    return a / b, nil
}
```

- ‏`panic` برای خطاهای برنامه‌نویسی است (مثل Null Pointer یا State نامعتبر)، نه برای خطاهای قابل‌انتظار مثل فایل پیدا نشده.
- ‏`recover` فقط داخل `defer` کار می‌کند و در کتابخانه‌ها باید با احتیاط استفاده شود.
- در سرورهای HTTP می‌توانید با Middleware، Panicها را مدیریت و 500 برگردانید؛ اما بهتر است برای خطاهای قابل‌پیش‌بینی از `error` استفاده کنید.
- در `main` و `init` گاهی `panic` قابل قبول است؛ در کتابخانه‌ها هرگز Panic نکنید.

## قواعد Best Practice

- خطا را هرگز با `_` نادیده نگیرید؛ حتی `defer f.Close()` را با بررسی خطا یا Comment صریح مدیریت کنید.
- خطاها را در بالاترین سطح قابل‌مدیریت، مدیریت کنید و در لایه‌های پایین فقط Wrap و Return کنید.
- نام خطاهای Sentinel با `Err` شروع شود و Unexported باشد (`errFoo`).
- پیام خطا با حرف کوچک شروع شود و با نقطه پایان نیابد (برای Wrap کردن در بالاترین سطح).
- نوع خطای Custom را با Pointer برگردانید و با `errors.As` بررسی کنید.
- ‏`errors.Is` برای مقایسهٔ خطای Sentinel و `errors.As` برای تایپ‌های Custom استفاده می‌شود.
- برای خطاهای انتظار رفته از `errors.New` یا `fmt.Errorf` استفاده کنید؛ برای خطاهای برنامه‌نویسی می‌توانید `panic` کنید.

## مثال کامل

```go
package user

import (
    "errors"
    "fmt"
)

var ErrNotFound = errors.New("user not found")

type Store interface {
    Get(id int) (User, error)
}

type Service struct {
    store Store
}

func (s Service) GetName(id int) (string, error) {
    u, err := s.store.Get(id)
    if err != nil {
        return "", fmt.Errorf("get user %d: %w", id, err)
    }
    return u.Name, nil
}
```

در لایهٔ بالاتر:

```go
func handleGetUser(svc user.Service) {
    name, err := svc.GetName(10)
    if err != nil {
        if errors.Is(err, user.ErrNotFound) {
            // پاسخ 404
        } else {
            // خطای داخلی
        }
        return
    }
    _ = name
}
```

## اشتباهات رایج

- نادیده گرفتن خطاها با `_` یا `if err != nil { return nil }` بدون برگرداندن خطا.
- مقایسهٔ رشتهٔ خطا به‌جای `errors.Is`/`errors.As`.
- استفاده از `panic` برای کنترل جریان عادی.
- لاگ کردن و برگرداندن هم‌زمان خطا (Duplicate Logging).
- فراموش کردن `defer f.Close()` و نادیده گرفتن خطای آن.
- از دست دادن زنجیرهٔ خطا با `%v` به‌جای `%w`.

## تمرین

1. یک تابع `ParseAge(s string) (int, error)` بنویسید که خطای Custom برای رشتهٔ نامعتبر برگرداند و با `errors.As` تشخیص دهید.
2. یک لایهٔ Service بسازید که خطای `ErrNotFound` را Wrap کند و در لایهٔ بالاتر با `errors.Is` مدیریت شود.
3. دو خطا را با `errors.Join` ترکیب کنید و با `errors.Is` هر دو را بررسی کنید.
4. یک Middleware HTTP بنویسید که Panicها را Recover کند و پاسخ 500 برگرداند.
5. ‏Refactor کدی که خطاها را فقط `fmt.Println` می‌کند و ادامه می‌دهد.

## منابع رسمی

- ‏https://go.dev/blog/error-handling-and-go
- ‏https://go.dev/blog/go1.13-errors
- ‏https://go.dev/blog/go1.20
- ‏https://go.dev/doc/effective_go#errors
- ‏https://pkg.go.dev/errors
