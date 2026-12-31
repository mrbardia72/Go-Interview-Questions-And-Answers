# تست و بنچمارک در Go (testing)

‏Go از ابتدا پکیج `testing` را در کتابخانهٔ استاندارد دارد. تست‌ها فایل‌هایی با پسوند `_test.go` هستند و با دستور `go test` اجرا می‌شوند. برای جزئیات کامل Flagها و حالت‌های اجرا به [go test در Command Handbook](../../go-command-handbook/go-test.md) مراجعه کنید.

## تست‌های پایه

```go
// math_test.go
package mathutil

import "testing"

func TestAdd(t *testing.T) {
    got := Add(2, 3)
    want := 5
    if got != want {
        t.Fatalf("Add(2,3) = %d, want %d", got, want)
    }
}
```

- نام تست با `Test` شروع می‌شود و امضای `func TestName(t *testing.T)` دارد.
- از `t.Fatalf` برای خطای غیرقابل‌ادامه و `t.Errorf` برای خطای قابل‌ادامه استفاده کنید.
- ‏`t.Helper()` در تابع‌های کمکی باعث می‌شود گزارش خطا به خط فراخوانی اشاره کند.
- تست‌ها می‌توانند در پکیج `foo` یا `foo_test` باشند؛ برای تست رفتار خارجی از `foo_test` استفاده کنید.

## ‏Table-Driven Tests و Subtestها

الگوی رایج و Idiomatic در Go:

```go
func TestParse(t *testing.T) {
    tests := []struct {
        name    string
        input   string
        want    int
        wantErr bool
    }{
        {name: "simple", input: "42", want: 42},
        {name: "negative", input: "-7", want: -7},
        {name: "empty", input: "", wantErr: true},
    }

    for _, tt := range tests {
        t.Run(tt.name, func(t *testing.T) {
            got, err := Parse(tt.input)
            if (err != nil) != tt.wantErr {
                t.Fatalf("err = %v, wantErr %v", err, tt.wantErr)
            }
            if err == nil && got != tt.want {
                t.Errorf("got %d, want %d", got, tt.want)
            }
        })
    }
}
```

- ‏`t.Run` Subtestها را با نام ایجاد می‌کند و `go test -run 'TestParse/simple'` را ممکن می‌سازد.
- برای تست‌های موازی، داخل Subtest `t.Parallel()` را صدا بزنید (به `-parallel` و `-race` توجه کنید).
- ‏`t.Cleanup(func(){...})` برای پاک‌سازی بعد از تست؛ `t.TempDir()` برای پوشهٔ موقت؛ `t.Setenv` برای متغیر محیطی.

## تست‌های قابل‌اعتماد

- به `time.Sleep` وابسته نباشید؛ Timeoutها را کنترل و Clock را تزریق کنید یا از Context و Deadline استفاده کنید.
- ترتیب تست‌ها را به هم وابسته نکنید؛ هر تست باید مستقل باشد.
- پکیج‌های خارجی را با Interfaceهای کوچک Mock/Fake کنید؛ نیازی به Mock پیچیده در اکثر موارد نیست.
- با `t.Skip` و `testing.Short()` تست‌های Slow را در حالت‌های خاص نادیده بگیرید.
- در `go test -race` تست‌ها را با Race Detector اجرا کنید.
- از `testing/synctest` در نسخه‌های جدید Go برای تست کد Concurrent زمان‌بندی‌شده استفاده کنید.

## ‏Mock و Fake با Interface

```go
type UserStore interface {
    Get(id int) (string, error)
}

type fakeStore struct {
    users map[int]string
}

func (f fakeStore) Get(id int) (string, error) {
    name, ok := f.users[id]
    if !ok {
        return "", ErrNotFound
    }
    return name, nil
}

func TestGetUserName(t *testing.T) {
    svc := Service{store: fakeStore{users: map[int]string{1: "Ali"}}}
    got, err := svc.GetUserName(1)
    if err != nil || got != "Ali" {
        t.Fatalf("got %q, %v", got, err)
    }
}
```

- مزیت Interfaceهای کوچک این است که تست با Fake ساده و بدون Generating Code انجام می‌شود.
- برای تست‌های پیچیده‌تر می‌توانید از `testify`، `go-cmp` یا `gomock`/`mockery` استفاده کنید (به [اکوسیستم](../ecosystem/tools-and-libraries.md) مراجعه کنید).

## تست HTTP با httptest

```go
func TestHandler(t *testing.T) {
    req := httptest.NewRequest(http.MethodGet, "/health", nil)
    rec := httptest.NewRecorder()

    healthHandler(rec, req)

    if rec.Code != http.StatusOK {
        t.Fatalf("status = %d, want 200", rec.Code)
    }
}

func TestClient(t *testing.T) {
    srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        w.Write([]byte("ok"))
    }))
    defer srv.Close()

    resp, err := http.Get(srv.URL)
    // ...
}
```

- ‏`httptest.NewRequest` و `httptest.NewRecorder` برای تست Handlerها.
- ‏`httptest.NewServer` برای تست Clientها یا Integration تست‌های سبک.

## ‏Example Functions

```go
func ExampleParse() {
    n, _ := Parse("42")
    fmt.Println(n)
    // Output: 42
}

func ExampleParse_bad() {
    _, err := Parse("x")
    fmt.Println(err != nil)
    // Output: true
}
```

- خروجی Example با Comment `// Output:` بررسی می‌شود و به‌عنوان مستندات هم کار می‌کند.

## ‏Benchmarkها

```go
func BenchmarkParse(b *testing.B) {
    for b.Loop() {
        Parse("42")
    }
}
```

- با `go test -bench=. -benchmem` اجرا کنید؛ `b.Loop()` سبک مدرن (Go 1.24+) است.
- از `b.ReportAllocs()` یا `-benchmem` برای گزارش Allocation استفاده کنید.
- در Benchmarks از کارهای اضافه در Loop پرهیز کنید و از متغیر Global/Return برای جلوگیری از Optimize شدن استفاده کنید.
- ‏Benchmarkها را در CI با معیار Regress مقایسه کنید (مثلاً `benchstat`).

## ‏Coverage و Race

```sh
go test -cover ./...
go test -race -count=1 ./...
go test -covermode=atomic -coverprofile=coverage.out ./...
go tool cover -func=coverage.out
```

- ‏Coverage خوب است ولی هدف نیست؛ تست‌های معنادار مهم‌ترند.
- ‏`-race` را در CI برای تشخیص Data Race فعال کنید.
- خطاهای Coverage و شماره خط را با `-covermode=atomic` و تست‌های Concurrent بررسی کنید.

## ‏Fuzz Testing (خلاصه)

```go
func FuzzParse(f *testing.F) {
    f.Add("42")
    f.Fuzz(func(t *testing.T, s string) {
        _, _ = Parse(s)
    })
}
```

```sh
go test -fuzz=FuzzParse -fuzztime=30s ./...
```

- ‏Fuzzing تست رندوم ورودی‌ها برای پیدا کردن panic و باگ‌های Edge-case است؛ ورودی‌های Fail در `testdata/fuzz` ذخیره می‌شوند.
- جزئیات بیشتر در [go test](../../go-command-handbook/go-test.md#fuzzing).

## اشتباهات رایج

- وابستگی تست‌ها به ترتیب اجرا یا وضعیت Global مشترک.
- فراموش کردن بررسی خطا در Setup و تست‌هایی که بی‌دلیل Pass می‌شوند.
- استفاده از `t.Fatalf` در Goroutineهای غیراصلی (باید `t.Errorf`/`t.FailNow` با احتیاط).
- نادیده گرفتن `t.Cleanup`/`defer` برای بستن Resourceها.
- تست‌های کند و Flaky به‌خاطر Sleep و Timeoutهای واقعی.
- ‏Benchmarks غیرقابل‌اعتماد بدون `-benchmem` و بدون Loop درست (`b.Loop()`).

## تمرین

1. برای یک تابع مثل `Parse` تست Table-Driven با Subtest و حالت‌های Edge-case بنویسید.
2. یک Handler HTTP را با `httptest` تست کنید و Status، Header و Body را بررسی کنید.
3. یک Interface برای دیتابیس تعریف و با Fake در تست استفاده کنید.
4. برای یک تابع پردازش رشته Benchmark با `b.Loop()` و `-benchmem` بنویسید و دو پیاده‌سازی را مقایسه کنید.
5. یک Fuzz Test برای یک تابع پارس ورودی بنویسید و برای ۳۰ ثانیه اجرا کنید.

## منابع رسمی

- ‏https://pkg.go.dev/testing
- ‏https://go.dev/doc/tutorial/add-a-test
- ‏https://go.dev/blog/subtests
- ‏https://go.dev/blog/fuzz-beta
- ‏https://go.dev/doc/coverage
- ‏https://go.dev/blog/race-detector
