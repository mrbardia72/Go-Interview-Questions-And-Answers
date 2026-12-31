# ‏errcheck

‏`errcheck` بررسی می‌کند که Errorهای برگشتی از توابع نادیده گرفته نشده باشند.

## چرا استفاده کنیم؟

در Go، نادیده گرفتن Error یکی از رایج‌ترین باگ‌هاست. این ابزار خط‌هایی را پیدا می‌کند که در آن‌ها Error برگشتی بررسی نشده یا به `_` داده شده است.

## نصب

```sh
go install github.com/kisielk/errcheck@latest
```

## استفاده

```sh
# بررسی همهٔ پکیج‌ها
errcheck ./...

# بررسی اختصاص دادن Error به Blank Identifier
errcheck -blank ./...

# نادیده گرفتن فایل‌های تست
errcheck -ignoretests ./...

# استفاده از فایل Exclude برای نادیده گرفتن برخی توابع
errcheck -exclude errcheck-excludes.txt ./...
```

## نکته‌ها

- در کدهای واقعی معمولاً بعضی Errorها را عمداً نادیده می‌گیریم (مثلاً در `defer f.Close()`). برای این موارد می‌توانید از `_ = f.Close()` یا Comment صریح با `//nolint:errcheck` (در golangci-lint) استفاده کنید، یا تابع را در فایل Exclude قرار دهید.
- ‏`errcheck` در مجموعهٔ Linterهای استاندارد `golangci-lint` به‌صورت پیش‌فرض فعال است.
- اگر می‌خواهید رفتار سخت‌گیرانه‌تر باشد، `-blank` را هم فعال کنید.
- برای دیدن همهٔ Flagها از `errcheck -h` یا `errcheck -help` استفاده کنید.
