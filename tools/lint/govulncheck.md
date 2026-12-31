# ‏govulncheck

‏`govulncheck` ابزار رسمی تیم Go برای بررسی آسیب‌پذیری‌های امنیتی شناخته‌شده در وابستگی‌ها و کد شماست. این ابزار از Vulnerability Database رسمی Go (`vuln.go.dev`) استفاده می‌کند.

## چرا استفاده کنیم؟

- پیدا کردن آسیب‌پذیری‌های وابستگی‌های ماژول.
- تحلیل Call Graph برای اینکه ببینید آیا آسیب‌پذیری واقعاً از کد شما قابل‌دسترس است یا خیر (کاهش False Positive).
- گزارش سطح Symbol، نه فقط سطح Module.
- نتیجه‌گیری سریع دربارهٔ آسیب‌پذیر بودن Binary نهایی.

## نصب

```sh
go install golang.org/x/vuln/cmd/govulncheck@latest
```

## استفاده

```sh
# بررسی کد منبع همهٔ پکیج‌ها
govulncheck ./...

# خروجی JSON
govulncheck -json ./...

# بررسی یک Binary ساخته‌شده
govulncheck -mode=binary ./myapp

# بررسی یک پکیج خاص
govulncheck ./pkg/foo
```

## گزینه‌های مهم

- ‏`-mode`: حالت بررسی؛ `source` (پیش‌فرض)، `binary` یا `extract`.
- ‏`-json`: خروجی JSON.
- ‏سایر گزینه‌ها را با `govulncheck -h` ببینید.

## نکات

- این ابزار جایگزین `gosec` نیست: `gosec` کد شما را برای الگوهای ناامن بررسی می‌کند، اما `govulncheck` آسیب‌پذیری‌های شناخته‌شده در وابستگی‌ها و کد را گزارش می‌دهد.
- در CI به‌صورت معمول `govulncheck ./...` را اجرا کنید.
- از آنجا که Vulnerability Database مرتب به‌روز می‌شود، حتی بدون تغییر کد ممکن است نتیجهٔ اسکن جدید با قبلی تفاوت داشته باشد.
- ‏`govulncheck` را می‌توانید همراه با `go test ./...` و `gosec ./...` در Pipeline امنیت اجرا کنید.
