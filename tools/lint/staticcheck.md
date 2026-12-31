# ‏staticcheck

‏`staticcheck` یکی از قوی‌ترین Linterهای Go است که تحلیل ایستای پیشرفته‌تری نسبت به `go vet` انجام می‌دهد. این ابزار ده‌ها بررسی در دسته‌های مختلف مثل Correctness، Style، Unused و Quickfix دارد.

## چرا استفاده کنیم؟

- پیدا کردن باگ‌های واقعی که کامپایلر و `go vet` متوجه نمی‌شوند.
- پیشنهاد ساده‌سازی‌های Idiomatic در کد Go.
- پیدا کردن کدهای استفاده‌نشده (Unused Functions, Variables, Fields و ...).
- بررسی‌های Performance و Correctness در کنار هم.

## نصب

```sh
go install honnef.co/go/tools/cmd/staticcheck@latest
```

اگر می‌خواهید نسخهٔ خاصی نصب کنید:

```sh
go install honnef.co/go/tools/cmd/staticcheck@2020.2.1
```

## استفاده

```sh
# اجرای پیش‌فرض روی همهٔ پکیج‌ها
staticcheck ./...

# اجرای یک پکیج خاص
staticcheck ./pkg/foo

# فعال کردن همهٔ بررسی‌ها (شامل Style و Quickfix)
staticcheck -checks=all ./...

# فقط یک دسته از بررسی‌ها
staticcheck -checks=SA* ./...

# توضیح یک بررسی
staticcheck -explain SA1000

# خروجی JSON
staticcheck -f json ./...
```

### دسته‌بندی بررسی‌ها

- ‏`SA`: بررسی‌های Correctness (مهم‌ترین دسته)
- ‏`S`: پیشنهادهای Simplification و Idiomatic
- ‏`ST`: قوانین Style (تا حدی شبیه golint)
- ‏`U`: کدهای استفاده‌نشده (Unused)
- ‏`QF`: پیشنهادهای Quickfix

## گزینه‌های مهم

- ‏`-checks=<list>`: انتخاب بررسی‌ها؛ مثلاً `all`، `SA*`، `ST*` یا لیست مشخص.
- ‏`-f <format>`: انتخاب فرمت خروجی (مثلاً `stylish`، `json`، `text`).
- ‏`-explain <check>`: توضیح یک بررسی خاص.
- ‏`-tests`: بررسی یا بررسی‌نکردن فایل‌های تست (به‌صورت پیش‌فرض فعال است).
- ‏`-version`: نمایش نسخه.

## نکات

- ‏`staticcheck` جایگزین خوبی برای `golint` در بخش Style است؛ هرچند کامل یکسان نیست.
- در `golangci-lint` نیز `staticcheck` به‌صورت پیش‌فرض (در مجموعهٔ Standard) فعال است.
- برای پروژه‌های جدید بهتر است `staticcheck ./...` را در CI اجرا کنید.
- اگر خروجی خالی باشد یعنی مشکلی پیدا نشده است.
