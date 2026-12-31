# ‏go test

‏`go test` تست‌های Go را کامپایل و اجرا می‌کند. فایل‌های تست (`*_test.go`) می‌توانند شامل Test، Benchmark، Fuzz و Example باشند. پوشهٔ `testdata` به‌صورت خودکار نادیده گرفته می‌شود و می‌تواند فایل‌های کمکی تست‌ها را نگه دارد.

## ‏Syntax

```sh
go test [build/test flags] [packages] [build/test flags & test binary flags]
```

- در حالت بدون Package (مثلاً `go test` یا `go test -v`) فقط پکیج پوشهٔ فعلی تست می‌شود و Cache غیرفعال است.
- در حالت Package List (مثلاً `go test ./...` یا `go test .`) پکیج‌های مشخص‌شده اجرا و در صورت موفقیت Cache می‌شوند.

## مثال‌های پایه

```sh
# تست همهٔ پکیج‌های ماژول
go test ./...

# تست پکیج پوشهٔ فعلی
go test .

# تست یک پکیج خاص
go test ./pkg/foo

# تست با خروجی Verbose
go test -v ./...

# اجرای تست‌های منطبق با Regex
go test -run 'TestUser' ./...
go test -run 'TestUser/Create$' -v ./user
go test -run '^TestParse$' ./parser

# نادیده گرفتن تست‌های منطبق با Regex
go test -skip 'TestSlow' ./...

# اجرای هر تست ۵ بار (و غیرفعال کردن Cache)
go test -count=5 ./...

# توقف در اولین تست Fail
go test -failfast ./...

# تغییر Timeout (پیش‌فرض 10m)
go test -timeout=30s ./...

# اجرای سریع تست‌ها (تست‌هایی که از testing.Short استفاده می‌کنند)
go test -short ./...

# اجرای موازی و بررسی با GOMAXPROCSهای مختلف
go test -parallel 4 ./...
go test -cpu=1,2,4 ./...

# اجرای تصادفی تست‌ها
go test -shuffle=on ./...
go test -shuffle=12345 ./...

# لیست تست‌ها بدون اجرا
go test -list '.*' ./...

# خروجی JSON برای CI
go test -json ./...
```

نکته‌ها:

- ‏`-run` و `-skip` با `/` بین نام تست اصلی و Subtestها تقسیم می‌شوند؛ مثلاً `TestUser/Create` تست‌های زیرمجموعهٔ `TestUser` را فیلتر می‌کند. Regex روی نام کامل اعمال می‌شود.
- ‏`-list` فقط نام Test، Benchmark، Fuzz و Exampleهای منطبق را چاپ می‌کند و تستی اجرا نمی‌کند.
- ‏`-v`: چاپ همهٔ تست‌ها و خروجی `t.Log` / `t.Logf`.
- ‏`-json`: خروجی Verbose و نتایج را به‌صورت JSON و قابل‌پردازش می‌دهد.
- ‏`-fullpath`: نمایش مسیر کامل فایل‌ها در پیام‌های خطا.
- ‏`-parallel n`: حداکثر تعداد تست‌هایی که با `t.Parallel()` هم‌زمان اجرا می‌شوند (پیش‌فرض `GOMAXPROCS`).
- ‏`-cpu 1,2,4`: اجرای تست‌ها/بنچمارک‌ها برای هر مقدار `GOMAXPROCS`.
- ‏`-shuffle on` یا `-shuffle N`: ترتیب تصادفی تست‌ها و بنچمارک‌ها (Seed گزارش می‌شود).
- ‏`-short`: به تست‌ها اعلام می‌کند که زمان اجرا را کوتاه کنند (`testing.Short()`).

## ‏Flagهای Build همراه تست

‏`go test` Flagهای Build را هم می‌پذیرد:

```sh
# اجرای تست‌ها با Race Detector
go test -race ./...
go test -race -count=1 ./...

# فعال کردن Build Tagها
go test -tags=integration ./...

# ارسال Flag به Compiler و Linker
go test -gcflags="-m" ./...
go test -ldflags="-X main.version=test" ./...

# حذف مسیرهای فایل‌سیستم در Binary تست
go test -trimpath ./...

# استفاده از Vendor
go test -mod=vendor ./...
```

### ‏-vet

‏`go test` به‌طور پیش‌فرض زیرمجموعه‌ای از `go vet` را روی پکیج و فایل‌های تست اجرا می‌کند. با `-vet` می‌توانید آن را تغییر دهید:

```sh
go test -vet=off ./...
go test -vet=all ./...
go test -vet=printf,structtag ./...
```

- ‏`-vet=off`: غیرفعال کردن `go vet` در `go test`.
- ‏`-vet=all`: اجرای همهٔ بررسی‌های `go vet`.
- زیرمجموعهٔ پیش‌فرض شامل `atomic`، `bools`، `buildtag`، `directive`، `errorsas`، `ifaceassert`، `nilfunc`، `printf`، `stdversion`، `stringintconv` و `tests` است.

## ‏Coverage

```sh
# فعال کردن Coverage
go test -cover ./...

# نوشتن Profile در فایل
go test -coverprofile=coverage.out ./...

# حالت شمارش اجرا
go test -covermode=count -coverprofile=coverage.out ./...

# حالت Atomic (مناسب Race Detector و تست‌های Concurrent)
go test -race -covermode=atomic -coverprofile=coverage.out ./...

# محاسبهٔ Coverage برای همهٔ پکیج‌های پروژه (شامل کدهای خارج از پکیج تست)
go test -coverpkg=./... -coverprofile=coverage.out ./...

# گزارش Coverage با go tool cover
go tool cover -func=coverage.out
go tool cover -html=coverage.out -o coverage.html
```

- ‏`-cover`: فعال‌سازی تحلیل Coverage.
- ‏`-covermode`: مقادیر `set` (پیش‌فرض)، `count` و `atomic`. اگر `-race` فعال باشد، پیش‌فرض `atomic` است.
- ‏`-coverpkg`: اعمال Coverage روی پکیج‌های منطبق با Pattern؛ پیش‌فرض فقط پکیج تحت تست است.
- ‏`-coverprofile`: نوشتن Profile در فایل (به‌طور ضمنی `-cover` را فعال می‌کند).
- ‏`go tool cover -func`: نمایش درصد Coverage برای هر تابع و مجموع.
- ‏`go tool cover -html`: ساخت گزارش HTML قابل مشاهده در مرورگر.
- توجه: با فعال بودن Coverage، شماره خط‌ها در خطاهای کامپایل/تست ممکن است با سورس اصلی متفاوت باشد.

## ‏Benchmarks

```sh
# اجرای همهٔ بنچمارک‌ها
go test -bench=. ./...

# اجرای بنچمارک‌های منطبق با Regex
go test -bench='BenchmarkParse' ./...

# چاپ آمار Allocation
go test -bench=. -benchmem ./...

# تعیین زمان اجرا (پیش‌فرض 1s) یا تعداد تکرار
go test -bench=. -benchtime=3s ./...
go test -bench=. -benchtime=100x ./...

# تکرار بنچمارک‌ها و بررسی با GOMAXPROCSهای مختلف
go test -bench=. -benchmem -count=5 ./...
go test -bench=. -benchmem -cpu=1,2,4 ./...

# فقط بنچمارک‌ها، بدون اجرای تست‌ها
go test -run=^$ -bench=. ./...
```

- با `-bench` باید Regex بدهید؛ `-bench=.` همهٔ بنچمارک‌ها را اجرا می‌کند.
- ‏`-benchmem`: چاپ آمار Allocation برای بنچمارک‌ها.
- ‏`-benchtime`: زمان اجرای هر بنچمارک (مثلاً `3s` یا `1m`) یا تعداد تکرار با `Nx` (مثلاً `100x`).
- ‏`-count`: تکرار تست‌ها/بنچمارک‌ها.
- ‏`-cpu`: اجرای بنچمارک برای هر مقدار `GOMAXPROCS`.
- سبک مدرن بنچمارک‌نویسی (Go 1.24+) از `b.Loop()` استفاده می‌کند:

  ```go
  func BenchmarkParse(b *testing.B) {
      for b.Loop() {
          Parse(input)
      }
  }
  ```

  سبک قدیمی `for i := 0; i < b.N; i++` همچنان کار می‌کند.

## ‏Fuzzing

```sh
# اجرای Fuzz Target برای مدت مشخص
go test -fuzz=FuzzParse -fuzztime=30s ./parser

# تعداد مشخص تکرار
go test -fuzz=FuzzParse -fuzztime=1000x ./parser

# تعیین زمان Minimization
go test -fuzz=FuzzParse -fuzzminimizetime=10s ./parser
```

نمونهٔ Fuzz Test:

```go
func FuzzParse(f *testing.F) {
    f.Add("sample") // Seed Corpus

    f.Fuzz(func(t *testing.T, s string) {
        Parse(s)
    })
}
```

نکته‌ها:

- وقتی `-fuzz` می‌دهید، آرگومان Package باید دقیقاً به یک پکیج در ماژول اصلی اشاره کند و Regex باید دقیقاً یک Fuzz Test را در آن پکیج Match کند.
- ‏Fuzzing بعد از اجرای تست‌ها، بنچمارک‌ها و Seed Corpusها انجام می‌شود.
- ورودی‌هایی که باعث Fail شوند در `testdata/fuzz/<FuzzTestName>` ذخیره می‌شوند.
- ‏`-fuzztime` به‌صورت پیش‌فرض بی‌نهایت است؛ همیشه مقدار بدهید (مثلاً `30s` یا `10000x`).

## ‏Profiling و Tracing

```sh
# CPU Profile
go test -cpuprofile=cpu.out ./...
go tool pprof cpu.out

# Memory Profile
go test -memprofile=mem.out ./...
go test -memprofile=mem.out -memprofilerate=1 ./...
go tool pprof -alloc_space mem.out

# Block Profile
go test -blockprofile=block.out ./...
go test -blockprofile=block.out -blockprofilerate=1 ./...

# Mutex Profile
go test -mutexprofile=mutex.out ./...
go test -mutexprofile=mutex.out -mutexprofilefraction=10 ./...

# Execution Trace
go test -trace=trace.out ./...
go tool trace trace.out

# ذخیرهٔ خروجی‌ها در پوشهٔ مشخص
go test -outputdir=testdata/out -coverprofile=coverage.out ./...
```

- این Flagها هنگام اجرا، Test Binary را هم به‌صورت فایل `pkg.test` باقی می‌گذارند.
- ‏`-cpuprofile`، `-memprofile`، `-blockprofile`، `-mutexprofile` و `-trace` برای بررسی Performance و Concurrency مفید هستند.
- با `-outputdir` می‌توانید مسیر خروجی فایل‌های Profile و Artifactها را تغییر دهید.

## ‏Test Binary، `-c`، `-args` و `-artifacts`

```sh
# ساخت Test Binary بدون اجرا
go test -c -o app.test ./pkg/foo

# اجرای مستقیم Test Binary (Flagها باید پیشوند test. داشته باشند)
./app.test -test.v -test.run 'TestUser' -test.timeout=30s

# پاس دادن آرگومان‌های خام به Test Binary
go test -v -args -x -v
```

- ‏`-c`: کامپایل Test Binary؛ تست‌ها اجرا نمی‌شوند.
- ‏`-o`: نام فایل خروجی Test Binary (همراه با `-c`).
- ‏`-args`: بقیهٔ آرگومان‌های خط فرمان را بدون تفسیر به Test Binary پاس می‌دهد.
- هنگام اجرای مستقیم Test Binary، Flagها باید با پیشوند `-test.` بیایند (مثل `-test.v` و `-test.run`).
- ‏Package List باید قبل از Flagهای ناشناخته برای `go test` بیاید.
- از `go test -artifacts` (Go 1.26+) می‌توانید برای ذخیرهٔ خروجی‌های تست با `T.ArtifactDir()` استفاده کنید؛ مسیر ذخیره با `-outputdir` تعیین می‌شود.

## ‏Cache تست‌ها

- در حالت Package List، اگر تست‌ها موفق شوند و Flagها از مجموعهٔ Cacheable باشند، نتیجه Cache می‌شود و در اجرای بعدی `(cached)` نمایش داده می‌شود.
- برای غیرفعال کردن Cache از `-count=1` استفاده کنید (رایج‌ترین روش).
- ‏`go clean -testcache` Cache نتایج تست را پاک می‌کند.
- ‏Flagهای Cacheable شامل `-benchtime`، `-coverprofile`، `-cpu`، `-failfast`، `-fullpath`، `-list`، `-outputdir`، `-parallel`، `-run`، `-short`، `-skip`، `-timeout` و `-v` هستند.

## ترکیب‌های کاربردی و CI

```sh
# بررسی سریع قبل از Commit
go test ./...

# تست کامل با Race Detector و بدون Cache
go test -race -count=1 ./...

# تست همهٔ پکیج‌ها با Coverage و گزارش HTML
go test -covermode=atomic -coverprofile=coverage.out ./...
go tool cover -func=coverage.out
go tool cover -html=coverage.out -o coverage.html

# اجرای تست‌های Integration با Build Tag
go test -tags=integration -run 'TestIntegration' ./...

# خروجی JSON برای ابزارهای CI
go test -json ./...
```

## نکته‌ها و اشتباهات رایج

- اگر خروجی `(cached)` می‌بینید و می‌خواهید تست واقعاً دوباره اجرا شود، از `-count=1` استفاده کنید.
- ‏`-timeout` به‌صورت پیش‌فرض 10 دقیقه است؛ برای تست‌های طولانی مقدار مناسب بدهید.
- ‏Subtestها فقط وقتی با هم اجرا می‌شوند که `t.Parallel()` را صدا بزنید؛ `-parallel` سقف هم‌زمانی را تعیین می‌کند.
- برای تست‌های Concurrent بهتر است `-race` را در CI فعال کنید.
- ‏`go test -run 'TestA'` ممکن است تست‌های `TestAB` یا `TestA/Sub` را هم اجرا کند؛ برای تطابق دقیق از `^...$` استفاده کنید.
- فایل‌های کمکی تست را در پوشهٔ `testdata` قرار دهید؛ Go آن را به‌عنوان پکیج کامپایل نمی‌کند.
