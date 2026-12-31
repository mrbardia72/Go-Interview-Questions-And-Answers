# سبک کدنویسی و نام‌گذاری در Go

سبک کدنویسی در Go با سادگی، خوانایی و یکپارچگی شناخته می‌شود. بخش زیادی از این سبک را ابزارها (`gofmt`، `go vet`) و بخشی را قراردادهای جامعهٔ Go تعیین می‌کند.

## قالب‌بندی

- همیشه از `gofmt` (یا `goimports`) استفاده کنید؛ قالب‌بندی محل بحث نیست.
- در CI وجود فایل‌های بدون فرمت را خطا کنید: `test -z "$(gofmt -l .)"`.
- ‏Importها را در گروه‌های استاندارد (کتابخانه استاندارد، Third-party، Local) مرتب کنید (`goimports -local`).

## نام‌گذاری

- ‏Package: کوتاه، Lowercase، بدون `_`، ترجیحاً یک کلمه: `http`، `httpclient`؛ از نام‌های عمومی مثل `util`، `common` و `helpers` پرهیز کنید.
- نوع و متد Exportشده: `MixedCaps` مثل `HTTPServer`، `UserID`، `ParseURL`.
- ‏Acronymها را یکدست بنویسید: `ID`، `URL`، `HTTP`، `JSON`، `API` (مثلاً `userID` نه `userId`).
- ‏Receiver: کوتاه و یکدست: `func (u *User) Name()`؛ در همهٔ متدهای یک نوع از یک نام استفاده کنید.
- ‏Interface تک‌متدی غالباً با پسوند `-er`: `Reader`، `Writer`، `Stringer`، `Notifier`.
- ‏Sentinel Error: با `Err` شروع شود (`ErrNotFound`)؛ Errorهای Unexported با `err` (`errNotFound`).
- نام‌گذاری بدون تکرار نام Package: `http.Client` خوب است، `http.HTTPClient` بد است (Stutter).
- ‏Constructor: `New` یا `NewType`؛ اگر نیاز به پیکربندی دارد از Functional Options استفاده کنید.

## کامنت‌ها و مستندسازی

- برای شناسه‌های Exportشده کامنت بنویسید که با نام آن‌ها شروع شود:

  ```go
  // ParseURL مقدار URL را Parse می‌کند و در صورت نامعتبر بودن خطا برمی‌گرداند.
  func ParseURL(raw string) (*url.URL, error) { ... }
  ```

- برای Package یک `Doc Comment` کوتاه در یکی از فایل‌ها بنویسید.
- کامنت باید «چرا» را توضیح دهد نه «چه»؛ از کامنت‌های بدیهی پرهیز کنید.
- ‏TODOها را با شناسه/نام مسئول بنویسید: `// TODO(ali): ...`.

## طراحی توابع و تایپ‌ها

- از Return زودهنگام (Early Return) استفاده کنید و از Nesting عمیق پرهیز کنید:

  ```go
  // خوب
  if err != nil {
      return err
  }
  // ادامهٔ منطق

  // بد
  if err == nil {
      // منطق طولانی
  } else {
      return err
  }
  ```

- ‏`context.Context` را به‌عنوان اولین پارامتر بپذیرید: `func (s *Service) Get(ctx context.Context, id int) (User, error)`.
- ‏Accept Interfaces, Return Structs.
- ‏Zero Value را تا حد امکان قابل‌استفاده طراحی کنید (`var buf bytes.Buffer` بدون Constructor).
- از Global State و `init()` برای منطق سنگین پرهیز کنید.
- ‏Structهای کوچک را با Value پاس بدهید و در صورت نیاز به تغییر یا اندازهٔ بزرگ از Pointer استفاده کنید.
- ‏Struct حاوی `sync.Mutex` یا `sync.WaitGroup` را کپی نکنید.
- بررسی خطا را نزدیک به محل رخداد انجام دهید و با Context مفید Wrap کنید.
- از `panic` برای خطاهای برنامه‌نویسی استفاده کنید، نه جریان عادی.

## ‏Slice، Map و Resourceها

- برای Slice و Map با اندازهٔ مشخص، ظرفیت اولیه بدهید: `make([]Item, 0, n)`.
- به‌جای `for i := 0; i < len(s); i++` از `range` استفاده کنید.
- برای مقایسه و مرتب‌سازی از `slices` و `maps` استفاده کنید (Go 1.21+).
- فایل، Connection و Response Body را با `defer` ببندید و خطای Close را در کدهای حساس بررسی کنید.
- از `time.Sleep` در تست‌ها و کد Production پرهیز کنید؛ Timeout و Context را جایگزین کنید.

## ‏Lint و اتوماسیون

```sh
gofmt -l .
go vet ./...
go test -race -count=1 ./...
golangci-lint run ./...
```

ابزارهای کامل در [tools/lint](../../tools/lint/README.md) توضیح داده شده‌اند.

## مثال: Refactor نام‌گذاری و ساختار

```go
// قبل
type user_service struct {
    Db *sql.DB
}

func (user_service) get_user(id int) (*user, error) { ... }

// بعد
type UserService struct {
    db *sql.DB
}

func NewUserService(db *sql.DB) *UserService {
    return &UserService{db: db}
}

func (s *UserService) GetUser(ctx context.Context, id int) (*User, error) { ... }
```

## چک‌لیست Code Review

- آیا نام‌ها گویا و مطابق قرارداد Go هستند؟
- آیا Errorها بررسی و با Context Wrap می‌شوند؟
- آیا Interfaceها کوچک و در محل مصرف تعریف شده‌اند؟
- آیا کد قابل تست است (وابستگی‌ها تزریق می‌شوند)؟
- آیا Resourceها Close می‌شوند؟
- آیا Data Race یا Goroutine Leak ممکن است؟
- آیا کد با `gofmt`، `go vet` و Linterها تمیز است؟
- آیا Postconditionها و Edge-caseها تست دارند؟

## تمرین

1. یک Struct و سرویس کوچک بنویسید و نام‌گذاری و Receiverها را مطابق قرارداد Go اصلاح کنید.
2. کدی با Nesting عمیق را با Early Return بازنویسی کنید.
3. ‏`context.Context` را به توابعی که عملیات I/O دارند اضافه کنید.
4. یک تابع با `New...` و Functional Options بنویسید.
5. ‏`golangci-lint` را روی یک پروژهٔ نمونه اجرا کنید و هشدارها را برطرف کنید.

## منابع رسمی

- ‏https://go.dev/doc/effective_go
- ‏https://go.dev/wiki/CodeReviewComments
- ‏https://go.dev/blog/package-names
- ‏https://github.com/golang/go/wiki/CodeReviewComments
