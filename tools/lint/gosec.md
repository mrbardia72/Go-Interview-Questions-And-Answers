# ‏gosec

‏`gosec` یک ابزار تحلیل ایستای امنیتی برای Go است که کد را با استفاده از AST و SSA بررسی می‌کند و مسائل امنیتی رایج را پیدا می‌کند.

- مخزن: https://github.com/securego/gosec
- سایت: https://securego.io

## چرا استفاده کنیم؟

- پیدا کردن Credentialهای Hardcode شده، Injectionها، ضعف‌های TLS و رمزنگاری و ...
- پشتیبانی از Taint Analysis برای ردیابی داده‌های ورودی کاربر تا توابع خطرناک (SQL Injection، Command Injection، Path Traversal، SSRF، XSS و ...)
- مناسب برای اجرا در CI و GitHub Code Scanning (خروجی SARIF)
- امکان انتخاب یا حذف قانون‌ها و تعیین حداقل شدت/اطمینان

## نصب

در زمان نوشتن این مستند، `gosec` به Go 1.25 یا بالاتر نیاز دارد:

```sh
go install github.com/securego/gosec/v2/cmd/gosec@latest
```

## استفاده

```sh
# اسکن همهٔ پکیج‌ها
gosec ./...

# گزارش JSON
gosec -fmt=json -out=results.json ./...

# گزارش SARIF برای GitHub Code Scanning
gosec -fmt=sarif -out=results.sarif ./...

# فقط موارد با شدت و اطمینان متوسط به بالا
gosec -severity=medium -confidence=medium ./...

# انتخاب یا حذف قانون خاص
gosec -include=G101,G203,G401 ./...
gosec -exclude=G303 ./...

# بررسی فایل‌های تست، حذف پوشه و فایل‌های Generated
gosec -tests ./...
gosec -exclude-dir=vendor -exclude-generated ./...

# همیشه با Exit Code صفر تمام شود
gosec -no-fail ./...
```

## گزینه‌های مهم

- ‏`-fmt`: فرمت خروجی؛ مقادیر `text`، `json`، `yaml`، `csv`، `junit-xml`، `html`، `sonarqube`، `golint` و `sarif`.
- ‏`-out`: مسیر فایل خروجی.
- ‏`-include` / `-exclude`: انتخاب یا حذف قانون‌ها بر اساس شناسه (مثلاً `G101`).
- ‏`-severity` / `-confidence`: حداقل شدت و اطمینان برای گزارش.
- ‏`-tests`: بررسی فایل‌های تست (به‌صورت پیش‌فرض فایل‌های تست اسکن نمی‌شوند).
- ‏`-exclude-dir` و `-exclude-generated`: حذف پوشه یا فایل‌های Generated.
- ‏`-no-fail`: خروج با کد `0` حتی در صورت وجود مورد.
- ‏`-nosec`: نادیده گرفتن Annotationهای `#nosec`.
- ‏`-nosec-require-rules` و `-nosec-require-justification`: اجبار به تعیین شمارهٔ قانون و دلیل در Annotationها.

## دسته‌بندی قانون‌ها

- ‏`G1xx`: مسائل عمومی امنیتی (Hardcoded Credentials، Unsafe Usage، HTTP Hardening، Cookie Security و ...)
- ‏`G2xx`: خطرات Injection در Query، Template و Command
- ‏`G3xx`: خطرات فایل و مسیر (مجوزها، Path Traversal، Temporary Files، استخراج Archive)
- ‏`G4xx`: ضعف‌های رمزنگاری و TLS
- ‏`G5xx`: Importهای Blocklist شده
- ‏`G6xx`: بررسی‌های امنیتی مخصوص Go
- ‏`G7xx`: قوانین Taint Analysis (SQL Injection، Command Injection، Path Traversal، SSRF، XSS، Log Injection و ...)

## نادیده گرفتن موردها (False Positive)

اگر موردی را بررسی کردید و امن بود، می‌توانید در همان خط آن را با `#nosec` نادیده بگیرید:

```go
TLSClientConfig: &tls.Config{
    InsecureSkipVerify: true, // #nosec G402 -- دلیل: فقط در محیط تست
},
```

یا با Directive اختصاصی:

```go
//gosec:disable G101 -- این یک False Positive است
```

## ‏Exit Code

- `0`: اسکن تمام شد و مورد امنیتی پیدا نشد.
- `1`: حداقل یک مورد امنیتی پیدا شد یا خطا رخ داد.

## نکات

- در CI می‌توانید از Action آمادهٔ `securego/gosec@v2` استفاده کنید.
- برای کاهش False Positive، ابتدا با `-exclude` یا `#nosec` موارد تأییدشدهٔ امن را مشخص کنید.
- ‏`gosec` را می‌توان با `golangci-lint` هم اجرا کرد (با فعال کردن Linter `gosec`).
