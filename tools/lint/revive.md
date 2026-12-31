# ‏revive

‏`revive` یک Linter سریع، قابل تنظیم و قابل توسعه برای Go است و به‌عنوان **جایگزین مستقیم (Drop-in) golint** شناخته می‌شود.

## چرا استفاده کنیم؟

- سرعت بیشتر نسبت به golint.
- قابلیت فعال/غیرفعال کردن قوانین با فایل Config (TOML).
- پشتیبانی از Formatterهای مختلف (Text، JSON، Stylish، SARIF و ...).
- قابلیت Disable کردن لینتر یا یک قانون برای یک فایل یا محدوده‌ای از خط‌ها.
- قوانین بیشتری نسبت به golint دارد.

## نصب

```sh
go install github.com/mgechev/revive@latest
```

روش‌های دیگر:

```sh
# macOS
brew install revive
```

## استفاده

```sh
# اجرای پیش‌فرض (رفتار مشابه golint)
revive ./...

# با فایل Config و Formatter مشخص
revive -config revive.toml -formatter stylish ./...

# Fail شدن در صورت پیدا شدن مشکل
revive -set_exit_status ./...

# حذف فایل یا پوشه
revive -exclude vendor/... ./...
```

## فایل Config

‏`revive` به‌صورت پیش‌فرض اولین فایل `revive.toml` را در مسیر فعلی، `$XDG_CONFIG_HOME` یا `$HOME` پیدا می‌کند. اگر فایل Config پیدا نشود، از قوانین پیش‌فرض داخلی (مشابه golint) استفاده می‌کند.

نمونهٔ Config:

```toml
ignore-generated-header = false
severity = "warning"
confidence = 0.8
error-code = 0
warning-code = 0
enable-default-rules = true

[rule.cyclomatic]
arguments = [10]

[rule.line-length-limit]
arguments = [120]
```

- ‏`enable-default-rules = true`: قوانین پیش‌فرض golint را فعال می‌کند.
- ‏`enable-all-rules = true`: همهٔ قوانین revive را فعال می‌کند (با `enable-default-rules` هم‌زمان قابل استفاده نیست).
- ‏`[rule.<name>]`: تنظیمات هر قانون (مثل `disabled = true` یا `arguments = [...]`).

## ‏Disable کردن با Comment

می‌توانید یک قانون یا کل Linter را برای یک محدوده از کد غیرفعال کنید:

```go
//revive:disable:cyclomatic
func complex() {
    // ...
}
//revive:enable:cyclomatic
```

- ‏`//revive:disable` و `//revive:enable`: غیرفعال/فعال کردن کل Linter.
- ‏`//revive:disable-next-line` و `//revive:disable-line`: برای یک خط.
- ‏`//revive:disable:rule-name`: فقط برای یک قانون خاص.

## ‏Formatterها

- ‏`default` (مشابه golint)
- ‏`plain`
- ‏`friendly`
- ‏`stylish`
- ‏`json`
- ‏`ndjson`
- ‏`checkstyle`
- ‏`sarif`

## نکات

- در `golangci-lint` می‌توانید `revive` را فعال و تنظیم کنید:

  ```yaml
  version: "2"

  linters:
    enable:
      - revive
    settings:
      revive:
        severity: warning
        rules:
          - name: atomic
          - name: line-length-limit
            severity: error
            arguments: [120]
  ```

- اگر Config ندهید، رفتار `revive` شبیه `golint` است؛ با Config می‌توانید فقط قوانین دلخواه را فعال کنید.
- ‏`revive` به‌عنوان جایگزین golint در VSCode/go vet هم قابل تنظیم است.
