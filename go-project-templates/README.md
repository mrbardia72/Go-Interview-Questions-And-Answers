# ‏Go Project Templates

مجموعه‌ای آماده و قابل‌کپی از فایل‌های `Makefile` و Workflowهای `GitHub Actions` برای پروژه‌های Go. هدف این است که به‌جای نوشتن تنظیمات از صفر، فایل مناسب را کپی کنید و فقط بخش‌های کوچکی را با ساختار پروژهٔ خود هماهنگ کنید.

## فهرست

- ‏[Makefileها](makefiles/README.md) — سه سطح: `Makefile.basic`، `Makefile.standard`، `Makefile.advanced`
- ‏[GitHub Actions](github-actions/README.md) — `ci.yml`، `build.yml`، `release.yml`، `lint.yml`، `dependency-check.yml` و `dependabot.yml`

## شروع سریع

### ۱) انتخاب و کپی Makefile

```sh
# پروژهٔ کوچک (تک‌پکیج main در ریشه)
cp go-project-templates/makefiles/Makefile.basic Makefile

# پروژهٔ معمولی (ساختار ./cmd/<app>)
cp go-project-templates/makefiles/Makefile.standard Makefile

# پروژهٔ بزرگ‌تر (Cross Compile، امنیت، go generate و ...)
cp go-project-templates/makefiles/Makefile.advanced Makefile
```

### ۲) کپی Workflowها

```sh
mkdir -p .github/workflows

cp go-project-templates/github-actions/ci.yml .github/workflows/ci.yml
cp go-project-templates/github-actions/lint.yml .github/workflows/lint.yml
cp go-project-templates/github-actions/build.yml .github/workflows/build.yml
cp go-project-templates/github-actions/release.yml .github/workflows/release.yml
cp go-project-templates/github-actions/dependency-check.yml .github/workflows/dependency-check.yml

# اختیاری: مدیریت خودکار وابستگی‌ها و Actionها
cp go-project-templates/github-actions/dependabot.yml .github/dependabot.yml
```

در هر Workflow باید مسیر پکیج `main` و نام Binary را با پروژهٔ خود هماهنگ کنید (متغیرهای `APP_NAME` و `PKG` در ابتدای فایل یا بخش `env`).

### ۳) تست سریع

```sh
make help
make build
make test
```

## جدول انتخاب سریع

### ‏Makefile

| Template | مناسب برای | ویژگی‌ها |
| --- | --- | --- |
| `Makefile.basic` | پروژه‌های کوچک، اسکریپت‌ها و تمرین‌ها | ساده و بدون پیش‌نیاز اضافه؛ همهٔ targetهای اصلی |
| `Makefile.standard` | سرویس‌ها و برنامه‌های معمولی Go | `./cmd/<app>`، نسخه‌گذاری در Build، Coverage HTML، `ci` |
| `Makefile.advanced` | پروژه‌های بزرگ‌تر و تیمی | Cross Compilation، `generate`، `security`، `test-race` |

### ‏GitHub Actions

| Workflow | کاربرد | Trigger |
| --- | --- | --- |
| `ci.yml` | فرمت، `go vet` و تست با Race Detector | Push/PR |
| `lint.yml` | اجرای `golangci-lint` | Push/PR |
| `build.yml` | ساخت خروجی برای OS/Archهای مختلف + Artifact | Push/PR/Tag |
| `release.yml` | ساخت Archive، Checksum و انتشار GitHub Release | Push Tag `v*` |
| `dependency-check.yml` | بررسی `go.mod`/`go.sum`، وابستگی‌های قدیمی و `govulncheck` | Push/PR/هفتگی |
| `dependabot.yml` | به‌روزرسانی خودکار ماژول‌ها و Actionها | زمان‌بندی هفتگی |

## پیش‌نیازها

- ‏Go (نسخهٔ `go.mod` پروژه توسط `actions/setup-go` خوانده می‌شود؛ برای `go mod tidy -diff` در Workflow وابستگی‌ها Go 1.23+ لازم است).
- ‏`make` (در Linux/macOS به‌صورت پیش‌فرض؛ در Windows از WSL یا Git Bash استفاده کنید).
- ‏`git`.
- برای target `lint`: `golangci-lint` ([راهنمای نصب](https://golangci-lint.run/docs/welcome/install/local/)).
- برای target `security` در Makefile پیشرفته: `gosec` و `govulncheck` (در صورت نبود، فقط پیام راهنما چاپ می‌شود).
- برای Workflowهای Release/CI: مخزن GitHub و دسترسی Actions (و `GITHUB_TOKEN` که به‌صورت خودکار در Actions موجود است).

## امنیت و Best Practices

- **کمترین دسترسی (Least Privilege):** در Workflowها به‌صورت پیش‌فرض `permissions: contents: read` تنظیم شده است. فقط Job مربوط به انتشار Release دسترسی `contents: write` دارد.
- **استفاده از `GITHUB_TOKEN`:** در Workflow انتشار از `secrets.GITHUB_TOKEN` استفاده می‌شود و نیازی به Secret دستی یا Personal Access Token نیست.
- **پرهیز از `pull_request_target`:** Workflowها از `pull_request` استفاده می‌کنند تا کد PRهای خارجی با دسترسی نوشتن اجرا نشود.
- **کامنت‌های امنیتی:** از درج مستقیم داده‌های نامعتمد مثل عنوان PR در `run` خودداری شده و ورودی‌ها از `env` یا Contextهای امن خوانده می‌شوند.
- **نسخهٔ Actionها:** نسخه‌های استفاده‌شده در زمان نگارش این Templateها پایدار بوده‌اند (`checkout@v7`، `setup-go@v7`، `upload-artifact@v7`، `download-artifact@v8`، `golangci-lint-action@v9`). برای پروژه‌های حساس می‌توانید Actionها را با Commit SHA Pin کنید؛ `dependabot.yml` نسخه‌ها را به‌روز نگه می‌دارد.
- **مدیریت Secretها:** هیچ Secretی در فایل‌ها Hardcode نشده است؛ در صورت نیاز به Secretهای اضافه، آن‌ها را در GitHub Secrets تعریف کنید.

## شخصی‌سازی

- **مسیر پکیج main:** اگر برنامهٔ شما در `./cmd/api` است، در Makefile مقدار `APP_NAME=api` (یا `PKG=./cmd/api`) را تنظیم کنید و در Workflowها `APP_NAME` و `PKG` را در بخش `env` تغییر دهید.
- **نام Binary:** در Workflowها از `APP_NAME` استفاده شده است؛ نام دلخواه بگذارید.
- **پلتفرم‌ها:** Matrix مربوط به `build.yml` و `release.yml` و متغیر `PLATFORMS` در `Makefile.advanced` قابل ویرایش هستند.
- **نسخهٔ golangci-lint:** مقدار `version` در `lint.yml` را می‌توانید تغییر دهید.
- **زمان‌بندی Dependency Check و Dependabot:** `cron` در `dependency-check.yml` و `schedule.interval` در `dependabot.yml` قابل تغییرند.
- ‏**CGO:** در Workflowها `CGO_ENABLED: "0"` برای ساخت Binary استاتیک تنظیم شده است؛ اگر پروژه به CGO نیاز دارد آن را تغییر دهید و Cross Compiler مناسب فراهم کنید.

## مستندات کامل

- جزئیات هر Makefile، متغیرها، targetها و مثال‌ها: [makefiles/README.md](makefiles/README.md)
- جزئیات هر Workflow، دسترسی‌ها، Secretها، تنظیمات و نکات امنیتی: [github-actions/README.md](github-actions/README.md)

## دربارهٔ تست این Templateها

‏Templateهای Makefile این پوشه با یک پروژهٔ نمونهٔ Go (ساختار `cmd/app` با تست و Benchmark) اجرا و بررسی شده‌اند و فایل‌های YAML با Parser معتبر Check شده‌اند. با این حال، هر پروژه ساختار خودش را دارد؛ پس از کپی، حتماً `make help`، `make test` و یک اجرای آزمایشی Workflowها (مثلاً روی یک Branch تست) را انجام دهید.
