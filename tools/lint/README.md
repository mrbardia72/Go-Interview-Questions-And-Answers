# ابزارهای Lint و کیفیت کد در Go

این پوشه مهم‌ترین ابزارهای بررسی کیفیت، امنیت و فرمت کد Go را معرفی می‌کند: اینکه هر ابزار چه کاری انجام می‌دهد، چطور نصب و چطور اجرا می‌شود.

## فهرست ابزارها

| ابزار | نوع | نصب | کاربرد اصلی |
| --- | --- | --- | --- |
| [gofmt / go fmt](gofmt.md) | Formatter (داخلی) | داخلی | فرمت استاندارد کد Go |
| [goimports](gofmt.md) | Formatter | `go install` | فرمت + مدیریت Importها |
| [gofumpt](gofmt.md) | Formatter | `go install` | قوانین سخت‌گیرانه‌تر از gofmt |
| [go vet](go-vet.md) | Analyzer (داخلی) | داخلی | پیدا کردن خطاهای رایج و مشکوک |
| [staticcheck](staticcheck.md) | Linter | `go install` | تحلیل ایستای پیشرفته |
| [golangci-lint](golangci-lint.md) | Meta-linter | Binary / brew | اجرای یکجای چند Linter و CI |
| [gosec](gosec.md) | Security | `go install` | بررسی امنیتی کد |
| [golint](golint.md) | Linter (منسوخ) | `go install` | جایگزین آن `revive` است |
| [revive](revive.md) | Linter | `go install` | جایگزین golint و قابل‌تنظیم |
| [errcheck](errcheck.md) | Linter | `go install` | بررسی Errorهای بررسی‌نشده |
| [ineffassign](ineffassign.md) | Linter | `go install` | پیدا کردن Assignهای بی‌اثر |
| [govulncheck](govulncheck.md) | Vulnerability | `go install` | بررسی آسیب‌پذیری وابستگی‌ها |
| [go-mod-upgrade](go-mod-upgrade.md) | Dependency updater | `go install` | به‌روزرسانی تعاملی ماژول‌ها |
| [misspell](misspell.md) | Spell checker | `go install` | غلط املایی کلمات انگلیسی |

## نصب ابزارها با go install

بیشتر ابزارهای زیر با `go install ...@latest` نصب می‌شوند و در مسیر `$(go env GOPATH)/bin` قرار می‌گیرند. اگر این مسیر در `PATH` نیست، اضافه‌اش کنید:

```sh
export PATH="$PATH:$(go env GOPATH)/bin"
```

## ترتیب پیشنهادی اجرا

1. فرمت کردن کد: `gofmt -l .` یا `goimports -w .`
2. بررسی پایهٔ زبان: `go vet ./...`
3. اجرای Linterها: `golangci-lint run ./...` (شامل `staticcheck`، `errcheck`، `ineffassign`، `govet` و …)
4. بررسی امنیتی: `gosec ./...`
5. بررسی آسیب‌پذیری وابستگی‌ها: `govulncheck ./...`
6. تست‌ها: `go test -race ./...`

## نمونه چک‌لیست CI

```sh
gofmt -l .
go vet ./...
golangci-lint run ./...
gosec ./...
govulncheck ./...
go test -race ./...
```

توجه: خروجی `gofmt -l .` باید خالی باشد (یعنی هیچ فایلی نیاز به فرمت ندارد).

## نکته‌ها

- ‏`golint` دیگر نگهداری نمی‌شود و Frozen/Deprecated است؛ برای پروژه‌های جدید از `revive` یا `staticcheck` استفاده کنید.
- ‏`golangci-lint` یک Meta-linter است که بسیاری از ابزارهای این پوشه را به‌صورت یکجا اجرا می‌کند و برای CI انتخاب اول است.
- ‏`go vet` همراه خود Go نصب است و بیشتر پروژه‌ها باید آن را در CI اجرا کنند.
- ‏`gosec` در حال حاضر Go 1.25 یا بالاتر می‌خواهد؛ قبل از استفاده نسخهٔ Go خود را بررسی کنید.
- ابزارهایی که با `go install` نصب می‌شوند در `$(go env GOPATH)/bin` قرار می‌گیرند؛ نسخهٔ آن‌ها را می‌توانید با `@version` مشخص کنید، مثلاً `@latest` یا `@v1.2.3`.
