# ‏go build

‏`go build` پکیج‌ها را کامپایل می‌کند ولی نتیجه را نصب نمی‌کند. برای پکیج‌های `main` فایل اجرایی می‌سازد و برای پکیج‌های غیر-main فقط کامپایل شدن آن‌ها را بررسی می‌کند.

## ‏Syntax

```sh
go build [-o output] [build flags] [packages]
```

- اگر آرگومان‌ها لیستی از فایل‌های `.go` در یک پوشه باشند، آن‌ها به‌عنوان فایل‌های یک پکیج در نظر گرفته می‌شوند.
- فایل‌های `_test.go` در Build نادیده گرفته می‌شوند.
- برای یک پکیج `main`، اسم فایل خروجی از آخرین بخش نام پکیج گرفته می‌شود؛ مثلاً `go build ./cmd/app` فایل `app` را می‌سازد.
- اگر چند پکیج یا یک پکیج غیر-main بدهید، نتیجه دور ریخته می‌شود و فقط کامپایل بررسی می‌شود.

## مثال‌های پایه

```sh
# Build پکیج پوشهٔ فعلی (اگر main باشد، فایل اجرایی می‌سازد)
go build

# بررسی کامپایل همهٔ پکیج‌های ماژول (خروجی اجرایی ذخیره نمی‌شود)
go build ./...

# Build و ذخیرهٔ خروجی در مسیر مشخص
go build -o bin/app ./cmd/app

# ساخت همهٔ Binaryها در یک پوشه (پوشه باید وجود داشته باشد یا با / تمام شود)
go build -o bin/ ./cmd/...

# Build از فایل‌های مشخص
go build -o app main.go
```

## ‏Flagهای مهم

### ‏-o

مسیر خروجی را مشخص می‌کند:

```sh
go build -o app ./cmd/app
go build -o ./bin/app
go build -o ./bin/ ./cmd/...
```

اگر خروجی یک پوشهٔ موجود باشد یا با `/` تمام شود، فایل‌های اجرایی با نام پکیج‌ها داخل آن ساخته می‌شوند.

### ‏-v، -x و -n

```sh
go build -v ./...
go build -x ./...
go build -n ./...
```

- ‏`-v`: چاپ نام پکیج‌هایی که کامپایل می‌شوند.
- ‏`-x`: چاپ همهٔ کامندهای اجراشده.
- ‏`-n`: فقط چاپ کامندها بدون اجرا.

### ‏-a و -work

```sh
go build -a ./...
go build -work ./...
```

- ‏`-a`: اجبار به Build مجدد همهٔ پکیج‌ها، حتی اگر Cache به‌روز باشد.
- ‏`-work`: چاپ مسیر پوشهٔ موقت Work و حذف نکردن آن در پایان (برای دیباگ).

### ‏-p

تعداد Buildهای موازی را تعیین می‌کند:

```sh
go build -p 4 ./...
```

مقدار پیش‌فرض `GOMAXPROCS` است.

### ‏-pkgdir

ذخیره و بارگذاری پکیج‌ها از مسیر مشخص به‌جای مسیرهای معمول:

```sh
go build -pkgdir ./build/pkg ./cmd/app
```

### ‏-race، -msan، -asan

فعال کردن Race Detector و Sanitizerها:

```sh
go build -race -o bin/app-race ./cmd/app
go build -msan ./cmd/app
go build -asan ./cmd/app
```

- ‏`-race` روی پلتفرم‌های پشتیبانی‌شده (مثل linux/amd64، darwin/amd64، windows/amd64 و ...) فعال است.
- ‏`-msan` و `-asan` به Clang/LLVM یا GCC سازگار نیاز دارند.

### ‏-tags

فعال کردن Build Tagها:

```sh
go build -tags=integration ./cmd/app
go build -tags="debug,profiling" ./cmd/app
```

### ‏-trimpath

حذف مسیرهای فایل‌سیستم از فایل اجرایی؛ برای Buildهای قابل بازتولید و امن‌تر مفید است:

```sh
go build -trimpath -o bin/app ./cmd/app
```

### ‏-ldflags

ارسال Flag به Linker برای تعیین اطلاعات نسخه، حذف Debug Info و ...:

```sh
# حذف Symbol Table و DWARF (کاهش حجم)
go build -ldflags="-s -w" -o bin/app ./cmd/app

# تزریق مقدار به متغیر string در main
go build -ldflags="-X main.version=1.2.3 -X main.commit=$(git rev-parse --short HEAD)" -o bin/app ./cmd/app
```

نکته: متغیر مقصد باید Package-level و از نوع `string` باشد:

```go
package main

var version = "dev"
var commit = "unknown"
```

شکل کامل `-X` به‌صورت `-X importpath.name=value` است؛ برای پکیج `main` می‌توانید از `main.name` استفاده کنید. `-s -w` باعث می‌شود Debug Information حذف شود و برای تست یا Profiling نیاز به Build دیگری داشته باشید.

### ‏-gcflags

ارسال Flag به Compiler؛ مثلاً برای مشاهدهٔ Escape Analysis یا خروجی Assembly:

```sh
go build -gcflags="-m" ./...
go build -gcflags="all=-m" ./...
go build -gcflags="-S" ./...
```

- ‏`-m`: نمایش تصمیم‌های Escape Analysis و Inlining.
- ‏`-S`: چاپ Assembly.
- شکل `all=-m` باعث اعمال روی همهٔ پکیج‌ها (شامل وابستگی‌ها) می‌شود.
- ‏Flagهای `-gcflags`، `-ldflags`، `-asmflags` و `-gccgoflags` می‌توانند Pattern داشته باشند و چند بار تکرار شوند.

### ‏-buildmode

نوع خروجی را مشخص می‌کند:

```sh
go build -buildmode=exe -o app ./cmd/app
go build -buildmode=pie -o app ./cmd/app
go build -buildmode=archive ./pkg/foo
go build -buildmode=c-shared -o libfoo.so ./cmd/libfoo
go build -buildmode=c-archive -o libfoo.a ./cmd/libfoo
go build -buildmode=plugin -o plugin.so ./cmd/plugin
```

مقادیر مهم:

- ‏`default`: حالت پیش‌فرض (Main به Executable و غیر-Main به `.a`).
- ‏`exe`: ساخت Executable از پکیج‌های Main.
- ‏`pie`: ساخت Position Independent Executable.
- ‏`archive`: ساخت `.a` از پکیج‌های غیر-Main.
- ‏`c-archive` و `c-shared`: خروجی C Archive یا Shared Library با Cgo.
- ‏`shared`: ترکیب پکیج‌های غیر-Main در یک Shared Library.
- ‏`plugin`: ساخت Go Plugin (فقط روی پلتفرم‌های پشتیبانی‌شده).

### ‏-buildvcs

تعیین می‌کند اطلاعات نسخهٔ کنترل (VCS) در Binary ثبت شود یا نه:

```sh
go build -buildvcs=true ./cmd/app
go build -buildvcs=false ./cmd/app
go build -buildvcs=auto ./cmd/app
```

- ‏`auto` (پیش‌فرض): اگر پکیج main، ماژول و پوشهٔ فعلی همگی در یک Repository باشند، اطلاعات VCS ثبت می‌شود.
- ‏`false`: همیشه حذف اطلاعات VCS (مناسب Build قابل بازتولید).
- ‏`true`: اگر امکان ثبت نباشد، خطا می‌دهد.

### ‏-mod، -modfile و -modcacherw

```sh
go build -mod=readonly ./cmd/app
go build -mod=vendor ./cmd/app
go build -mod=mod ./cmd/app
go build -modfile=go.test.mod ./cmd/app
go build -modcacherw ./cmd/app
```

- ‏`-mod=readonly`: تغییر `go.mod` ممنوع است (پیش‌فرض در نبود `vendor`).
- ‏`-mod=vendor`: استفاده از پوشهٔ `vendor`.
- ‏`-mod=mod`: اجازهٔ به‌روزرسانی `go.mod`.
- ‏`-modfile=file.mod`: خواندن و نوشتن `go.mod` جایگزین (فایل `.sum` همنام هم استفاده می‌شود).
- ‏`-modcacherw`: پوشه‌های ایجادشده در Module Cache قابل نوشتن باشند.

### ‏-pgo

‏Profile-Guided Optimization:

```sh
go build -pgo=auto ./cmd/app
go build -pgo=profile.pgo ./cmd/app
go build -pgo=off ./cmd/app
```

- ‏`auto` (پیش‌فرض): اگر فایل `default.pgo` در پوشهٔ پکیج Main باشد، استفاده می‌شود.
- ‏`off`: غیرفعال کردن PGO.
- مسیر مشخص: استفاده از فایل Profile دلخواه.

### ‏-cover، -covermode، -coverpkg

ساخت Binary با ابزار Coverage (برای تست‌های Integration که Binary را اجرا می‌کنند):

```sh
go build -cover -o bin/app ./cmd/app
go build -cover -covermode=atomic -coverpkg=./... -o bin/app ./cmd/app
```

- ‏`-cover`: فعال‌سازی Coverage Instrumentation.
- ‏`-covermode`: `set`، `count` یا `atomic` (پیش‌فرض `set`؛ با `-race` پیش‌فرض `atomic`).
- ‏`-coverpkg`: پکیج‌های موردنظر برای Coverage (پیش‌فرض پکیج‌های ماژول اصلی).

### ‏Flagهای پیشرفته

```sh
go build -json ./cmd/app
go build -overlay=overlay.json ./cmd/app
go build -compiler=gc ./cmd/app
go build -installsuffix=custom ./cmd/app
go build -linkshared ./cmd/app
go build -toolexec="mytool" ./cmd/app
go build -C ./cmd/app .
```

- ‏`-C dir`: تغییر پوشه قبل از اجرا (باید اولین Flag خط فرمان باشد).
- ‏`-json`: خروجی Build با فرمت JSON.
- ‏`-overlay`: جایگزینی فایل‌ها در زمان Build با فایل‌های دیگر طبق JSON.
- ‏`-compiler`: انتخاب Compiler (`gc` یا `gccgo`).
- ‏`-installsuffix`: Suffix جداگانه برای پوشهٔ نصب پکیج‌ها.
- ‏`-linkshared`: لینک به Shared Libraryهای ساخته‌شده با `-buildmode=shared`.
- ‏`-toolexec`: اجرای ابزار واسط برای فراخوانی Toolchain Tools.

## ‏Cross Compilation

با تنظیم `GOOS` و `GOARCH` می‌توانید برای پلتفرم دیگر Build کنید:

```sh
GOOS=linux GOARCH=amd64 go build -o bin/app-linux ./cmd/app
GOOS=darwin GOARCH=arm64 go build -o bin/app-darwin ./cmd/app
GOOS=windows GOARCH=amd64 go build -o bin/app.exe ./cmd/app

# برای Linux استاتیک (بدون Cgo)
CGO_ENABLED=0 GOOS=linux GOARCH=amd64 go build -o bin/app-static ./cmd/app
```

- لیست مقادیر پشتیبانی‌شده: `go tool dist list`.
- اگر پروژه به Cgo وابسته باشد، باید Cross Compiler مناسب (مثلاً `gcc-aarch64-linux-gnu`) در دسترس باشد.
- ‏`CGO_ENABLED=0` باعث Build بدون Cgo (معمولاً Binary استاتیک) می‌شود.

## ‏go build در برابر go install

| جنبه | `go build` | `go install` |
| --- | --- | --- |
| محل خروجی | پوشهٔ فعلی یا مسیر `-o` | `GOBIN` یا `GOPATH/bin` |
| تغییر در GOPATH/bin | خیر | بله |
| اینستال پکیج‌های کتابخانه | خیر (فقط Build/Cache) | بله |
| کاربرد اصلی | بررسی کامپایل و ساخت محلی | نصب ابزارها یا برنامه‌ها |

نکته: برای نصب یک ابزار با نسخهٔ مشخص می‌توانید از `go install example.com/pkg@v1.2.3` استفاده کنید (این حالت از `go.mod` پوشهٔ فعلی استفاده نمی‌کند).

## نکته‌ها و اشتباهات رایج

- ‏`go build ./...` فقط کامپایل شدن را بررسی می‌کند و Binaryها را ذخیره نمی‌کند؛ برای ساخت خروجی از `-o` استفاده کنید.
- اگر `-o` را به یک فایل بدهید و چند پکیج Main داشته باشید، خطا می‌دهید؛ برای چند پکیج، `-o` را به یک پوشه بدهید (مثلاً `-o bin/`).
- ‏Build Cache در `GOCACHE` ذخیره می‌شود؛ برای پاک کردن آن `go clean -cache` را اجرا کنید.
- ‏`go build` تست‌ها را اجرا نمی‌کند و فایل‌های `_test.go` را نادیده می‌گیرد؛ برای تست از `go test` استفاده کنید.
- برای Debug کردن Binaryهای Go، از `go build` استفاده کنید؛ ابزار `go run` به‌طور پیش‌فرض اطلاعات Debug را حذف می‌کند.
- برای Buildهای قابل بازتولید (Reproducible): `-trimpath -buildvcs=false` و پرهیز از مسیرهای مطلق مفید است.
- در CI معمولاً کافی است `go build ./...` را برای بررسی کامپایل و `go vet ./...` و `go test ./...` را برای کیفیت اجرا کنید.
