# ‏golint (منسوخ)

‏`golint` یکی از قدیمی‌ترین Linterهای Go بود، اما پروژهٔ آن متوقف شده و **Deprecated/Frozen** است. برای پروژه‌های جدید از `revive` یا `staticcheck` استفاده کنید.

## وضعیت golint

- مخزن `golang.org/x/lint` دیگر نگهداری نمی‌شود و قابلیت جدیدی نمی‌گیرد.
- قوانین آن محدود است و به‌خوبی قابل تنظیم نیست.
- قابلیت Disable کردن یک قانون خاص در یک خط یا فایل را ندارد.
- کندتر از جایگزین‌های مدرن است.
- با `gofmt` جایگزین نمی‌شود؛ فقط بررسی‌های Style را انجام می‌دهد.

## نصب و استفادهٔ نسخهٔ قدیمی

اگر هنوز به آن نیاز دارید:

```sh
go install golang.org/x/lint/golint@latest
```

```sh
# بررسی همهٔ پکیج‌ها
golint ./...

# خروج با کد خطا در صورت وجود مورد
golint -set_exit_status ./...
```

## جایگزین‌ها

### ‏revive

‏`revive` جایگزین مستقیم و سریع‌تر golint است و قوانین مشابهی دارد:

```sh
go install github.com/mgechev/revive@latest
revive ./...
```

جزئیات بیشتر در فایل [revive.md](revive.md) آمده است.

### ‏staticcheck

‏`staticcheck` بررسی‌های Correctness و Style بسیار قوی‌تری دارد:

```sh
go install honnef.co/go/tools/cmd/staticcheck@latest
staticcheck ./...
```

جزئیات بیشتر در فایل [staticcheck.md](staticcheck.md) آمده است.

### ‏golangci-lint

می‌توانید `revive` و `staticcheck` را هر دو با `golangci-lint` اجرا کنید:

```sh
golangci-lint run ./...
```

## نکته

اگر در پروژه یا مستندات قدیمی دستور `golint ./...` دیدید، بهتر است آن را با `revive ./...` یا `staticcheck ./...` جایگزین کنید.
