# ‏go mod

‏`go mod` ابزار مدیریت ماژول‌ها، فایل `go.mod` و فایل `go.sum` است. در کار روزمره برای اضافه، حذف، ارتقا یا کاهش نسخهٔ وابستگی‌ها معمولاً از `go get` استفاده می‌شود و `go mod` بیشتر برای پاک‌سازی، Vendor، بررسی یکپارچگی و ویرایش اسکریپتی `go.mod` به کار می‌رود.

## ‏Syntax

```sh
go mod <command> [arguments]
```

## زیرکامندها

| زیرکامند | کاربرد |
| --- | --- |
| `init` | ساخت ماژول جدید در پوشهٔ فعلی |
| `tidy` | اضافه کردن ماژول‌های جاافتاده و حذف ماژول‌های استفاده‌نشده |
| `download` | دانلود ماژول‌ها به Cache محلی |
| `edit` | ویرایش `go.mod` با Flag یا اسکریپت |
| `graph` | چاپ گراف وابستگی ماژول‌ها |
| `why` | توضیح اینکه چرا یک Package یا ماژول لازم است |
| `vendor` | ساخت پوشهٔ `vendor` از وابستگی‌ها |
| `verify` | بررسی یکپارچگی ماژول‌های دانلودشده |

## ‏go mod init

ماژول جدیدی در پوشهٔ فعلی می‌سازد و فایل `go.mod` را ایجاد می‌کند.

```sh
go mod init example.com/myproject
go mod init
```

- اگر `module-path` ندهید، Go سعی می‌کند آن را از Import Comment فایل‌های `.go` یا مسیر فعلی (در GOPATH) حدس بزند.
- اگر `go.mod` از قبل وجود داشته باشد، این دستور خطا می‌دهد.
- مسیر ماژول معمولاً همان مسیر Repository شماست، مثل `github.com/you/project`.

## ‏go mod tidy

‏`go mod tidy` تضمین می‌کند `go.mod` با سورس‌کد ماژول هم‌خوان باشد: ماژول‌های لازم را اضافه، ماژول‌های بی‌استفاده را حذف و `go.sum` را هم اصلاح می‌کند.

```sh
go mod tidy
go mod tidy -v
go mod tidy -diff
go mod tidy -go=1.27
go mod tidy -compat=1.26
```

گزینه‌ها:

- ‏`-e`: حتی با وجود خطا در بارگذاری پکیج‌ها ادامه بده.
- ‏`-v`: چاپ اطلاعات ماژول‌های حذف‌شده.
- ‏`-x`: چاپ دستورهای دانلود اجراشده.
- ‏`-diff`: بدون تغییر دادن `go.mod` و `go.sum`، تغییرات لازم را به‌صورت Unified Diff چاپ کن (اگر Diff خالی نباشد Exit Code غیرصفر می‌دهد؛ برای CI مفید است).
- ‏`-go=version`: به‌روزرسانی Directive `go` در `go.mod` به نسخهٔ مشخص.
- ‏`-compat=version`: حفظ Checksumهای لازم برای سازگاری با نسخهٔ مشخص‌شدهٔ Go.

## ‏go mod download

ماژول‌ها را در Cache محلی (`GOMODCACHE`) دانلود می‌کند. معمولاً `go build` و `go test` خودشان ماژول‌ها را دانلود می‌کنند؛ این دستور برای پر کردن Cache یا استفاده در CI مفید است.

```sh
# دانلود ماژول‌های لازم برای Build و Test
go mod download

# دانلود نسخهٔ مشخص یک ماژول
go mod download example.com/pkg@v1.2.3

# خروجی JSON
go mod download -json

# نمایش دستورهای اجراشده
go mod download -x
```

خروجی `-json` برای هر ماژول شامل فیلدهایی مثل `Path`، `Version`، `Dir`، `Sum`، `GoModSum` و `Error` است.

گزینه‌های دیگر:

- ‏`-reuse=old.json`: استفاده از خروجی JSON قبلی برای جلوگیری از دانلود مجدد ماژول‌های بدون تغییر.

## ‏go mod edit

رابط خط فرمان برای ویرایش `go.mod`؛ بیشتر برای ابزارها و اسکریپت‌ها مناسب است.

```sh
usage: go mod edit [editing flags] [-fmt|-print|-json] [go.mod]
```

```sh
# مرتب و فرمت کردن go.mod
go mod edit -fmt

# تغییر مسیر ماژول
go mod edit -module example.com/newpath

# تغییر نسخهٔ Go و Toolchain
go mod edit -go=1.27
go mod edit -toolchain=go1.27.0

# افزودن یا حذف Requirement
go mod edit -require=example.com/pkg@v1.2.3
go mod edit -droprequire=example.com/pkg

# Replace محلی یا ماژولی
go mod edit -replace=example.com/old=../local/old
go mod edit -replace=example.com/old@v1.2.3=example.com/new@v1.4.0
go mod edit -dropreplace=example.com/old

# Exclude و Retract
go mod edit -exclude=example.com/pkg@v1.2.0
go mod edit -dropexclude=example.com/pkg@v1.2.0
go mod edit -retract=v1.2.0
go mod edit -retract='[v1.1.0,v1.1.9]'
go mod edit -dropretract=v1.2.0

# Tool و Ignore و Godebug
go mod edit -tool=example.com/pkg/cmd/mytool
go mod edit -droptool=example.com/pkg/cmd/mytool
go mod edit -ignore=example.com/pkg
go mod edit -dropignore=example.com/pkg
go mod edit -godebug=key=value
go mod edit -dropgodebug=key

# نمایش خروجی بدون نوشتن فایل
go mod edit -print
go mod edit -json
```

- ‏Flagهای ویرایشی را می‌توان چند بار تکرار کرد؛ تغییرات به ترتیب اعمال می‌شوند.
- ‏`-fmt` فایل را بدون تغییر محتوا فرمت می‌کند (اصلاحات دیگر هم به‌طور ضمنی آن را می‌نویسند).
- ‏`-print` و `-json` نتیجه را در خروجی چاپ می‌کنند و فایل را تغییر نمی‌دهند.
- ‏`-replace` اگر سمت راست `@version` نداشته باشد، باید مسیر محلی ماژول باشد (مثل `../local/old`).
- برای کارهای معمول مثل افزودن وابستگی یا تغییر نسخهٔ Go معمولاً `go get` راحت‌تر است.

## ‏go mod vendor

پوشهٔ `vendor` را با کپی همهٔ Packageهای لازم برای Build و Test ماژول پر می‌کند (کد Test خود وابستگی‌ها کپی نمی‌شود).

```sh
go mod vendor
go mod vendor -v
go mod vendor -e
go mod vendor -o ./third_party/vendor

# استفادهٔ اجباری از Vendor
go build -mod=vendor ./...
go test -mod=vendor ./...
```

- ‏`-v`: چاپ نام ماژول‌ها و Packageهای Vendorشده.
- ‏`-e`: ادامه در صورت خطا.
- ‏`-o outdir`: ساخت Vendor در مسیر دلخواه؛ Go فقط پوشهٔ `vendor` در ریشهٔ ماژول را به‌صورت خودکار استفاده می‌کند.
- اگر `go.mod` نسخهٔ `go 1.14` یا بالاتر داشته باشد و پوشهٔ `vendor` وجود داشته باشد، دستورهای Go به‌صورت خودکار از Vendor استفاده می‌کنند؛ با `-mod=mod` می‌توانید به حالت Module برگردید.

## ‏go mod verify

بررسی می‌کند که ماژول‌های دانلودشده در Cache محلی از زمان دانلود تغییر نکرده باشند.

```sh
go mod verify
```

- در صورت سالم بودن: پیام `all modules verified.` و Exit Code صفر.
- در صورت تغییر ماژول‌ها: گزارش ماژول‌های تغییر‌یافته و Exit Code غیرصفر.

## ‏go mod why

نشان می‌دهد چرا یک Package یا ماژول در گراف وابستگی پروژه لازم است (کوتاه‌ترین مسیر Import از ماژول اصلی).

```sh
go mod why example.com/pkg
go mod why -m example.com/pkg
go mod why -vendor example.com/pkg
```

- ‏`-m`: آرگومان‌ها را به‌عنوان ماژول در نظر بگیر (به‌جای Package).
- ‏`-vendor`: کدهای Test وابستگی‌ها را در مسیر نادیده بگیر.
- اگر Package یا ماژول استفاده نشود، پیام `(main module does not need ...)` نمایش داده می‌شود.

## ‏go mod graph

گراف Requirement ماژول‌ها را به‌صورت متنی چاپ می‌کند. خروجی خطوطی با دو فیلد `module requirement` است.

```sh
go mod graph
go mod graph | grep example.com/pkg
go mod graph -go=1.26
go mod graph -x
```

- ‏`-go=version`: نمایش گراف بر اساس نسخهٔ مشخصی از Go.
- ‏`-x`: نمایش دستورهای اجراشده.

## ‏go get (مکمل go mod)

در Go امروزی `go get` برای اصلاح وابستگی‌ها در `go.mod` است (نه برای نصب Binary؛ برای نصب ابزارها از `go install` استفاده کنید).

```sh
# افزودن یا به‌روزرسانی به آخرین نسخه
go get example.com/pkg
go get example.com/pkg@latest

# نسخهٔ مشخص
go get example.com/pkg@v1.2.3

# حذف وابستگی
go get example.com/mod@none

# به‌روزرسانی وابستگی‌های پکیج‌های پروژه
go get -u ./...
go get -u=patch ./...

# به‌روزرسانی نسخهٔ Go یا Toolchain
go get go@latest
go get toolchain@patch

# اضافه کردن ابزار به go.mod (Go 1.24+)
go get -tool golang.org/x/tools/cmd/stringer
```

‏Flagهای مهم:

- ‏`-t`: در نظر گرفتن ماژول‌های لازم برای Test پکیج‌ها.
- ‏`-u`: به‌روزرسانی وابستگی‌ها به نسخه‌های جدیدتر Minor یا Patch.
- ‏`-u=patch`: فقط به‌روزرسانی Patch (توجه: به شکل `-u=patch`، نه `-u patch`).
- ‏`-tool`: افزودن Tool Directive به `go.mod` (برای حذف با `@none` ترکیب کنید).
- ‏`-x`: چاپ دستورهای اجراشده (برای دیباگ مفید است).

## نکته‌های مهم

- ‏`go.sum` را دستی ویرایش نکنید؛ با `go mod tidy` یا `go get` به‌روزرسانی می‌شود.
- در CI می‌توانید از `go mod tidy -diff` استفاده کنید تا اگر `go.mod` یا `go.sum` نیاز به تغییر داشتند، Build شکست بخورد.
- با `GOFLAGS=-mod=readonly` می‌توانید در CI جلوی تغییر خودکار `go.mod` را بگیرید.
- برای ماژول‌های خصوصی از `GOPRIVATE` و تنظیمات احراز هویت Git استفاده کنید.
- بعد از تغییرات در `go.mod`، حتماً تست‌ها را اجرا کنید و وضعیت `git diff go.mod go.sum` را بررسی کنید.
- ‏`go mod vendor` را فقط در صورتی Commit کنید که تیم‌تان Vendor را جزو سورس نگه می‌دارد؛ در غیر این صورت `vendor/` را در `.gitignore` بگذارید.
