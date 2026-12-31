# ‏golangci-lint

‏`golangci-lint` یک Meta-linter است که ده‌ها Linter و Formatter Go را در یک ابزار جمع می‌کند. به‌جای نصب و اجرای جداگانهٔ ابزارهایی مثل `staticcheck`، `errcheck`، `ineffassign`، `govet`، `gosec` و `revive`، می‌توانید همه را با یک دستور و یک فایل Config اجرا کنید.

## چرا استفاده کنیم؟

- اجرای یکجای چندین Linter با یک Config.
- سرعت بالا به‌خاطر اجرای موازی و Cache.
- سازگاری با CI و ابزارهای مختلف.
- گزارش خروجی‌های یکسان و قابل‌تنظیم.
- پشتیبانی از `--fix` برای برخی از بررسی‌ها.

## نصب

روش توصیه‌شدهٔ خود پروژه، نصب Binary است:

```sh
# Linux/macOS: نصب در $(go env GOPATH)/bin
curl -sSfL https://golangci-lint.run/install.sh | sh -s -- -b $(go env GOPATH)/bin v2.16.0
```

روش‌های دیگر:

```sh
# macOS
brew install golangci-lint

# Windows (Scoop)
scoop install main/golangci-lint

# از طریق go install (توصیهٔ اول پروژه نیست)
go install github.com/golangci/golangci-lint/v2/cmd/golangci-lint@latest
```

> تیم golangci-lint نصب با `go install` را به‌خاطر وابستگی به نسخهٔ Go محلی و مسائل Build پیشنهاد نمی‌کند؛ در صورت امکان از Binary رسمی یا Package Manager استفاده کنید.

## استفاده

```sh
# اجرای همهٔ Linterهای فعال روی کل پروژه
golangci-lint run ./...

# اجرای خودکار اصلاحات (در صورت پشتیبانی Linter)
golangci-lint run --fix ./...

# نمایش لیست Linterها
golangci-lint linters

# نمایش لیست Formatterها
golangci-lint formatters

# بررسی اعتبار فایل Config
golangci-lint config verify
```

### گزینه‌های پرکاربرد

```sh
# اجرا با Timeout مشخص
golangci-lint run --timeout=5m ./...

# فقط خطاهای جدید نسبت به یک Revision
golangci-lint run --new-from-rev=origin/main ./...

# فعال یا غیرفعال کردن یک Linter
golangci-lint run --enable=gosec ./...
golangci-lint run --disable=gosec ./...
```

## فایل Config (`.golangci.yml`)

نسخهٔ ۲ golangci-lint از Config جدید استفاده می‌کند. نمونهٔ مینیمال:

```yaml
version: "2"

linters:
  default: standard
  enable:
    - gosec
    - revive

formatters:
  enable:
    - gofmt
    - goimports
```

- ‏`default: standard` مجموعهٔ Linterهای استاندارد را فعال می‌کند: `errcheck`، `govet`، `ineffassign`، `staticcheck` و `unused`.
- با `default: none` می‌توانید همه را خاموش و فقط Linterهای دلخواه را با `enable` فعال کنید.
- در بخش `linters.settings` می‌توانید تنظیمات اختصاصی هر Linter (مثل `gosec` یا `revive`) را بنویسید.

### فعال کردن gosec و revive در Config

```yaml
version: "2"

linters:
  default: standard
  enable:
    - gosec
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

## نکات

- فایل Config به‌صورت خودکار از `.golangci.yml`، `.golangci.yaml` یا `.golangci.toml` در مسیر اجرا یا Parentها خوانده می‌شود.
- در CI معمولاً کافی است `golangci-lint run ./...` را اجرا کنید.
- اگر می‌خواهید در CI فقط خطاهای جدید تغییرات را ببینید، از `--new-from-rev` استفاده کنید.
- ‏`golangci-lint` می‌تواند جایگزین اجرای جداگانهٔ ابزارهای این پوشه شود، اما یادگیری ابزارها به‌صورت مستقل برای دیباگ و پروژه‌های کوچک هم مفید است.
