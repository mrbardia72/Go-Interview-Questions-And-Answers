# ‏GitHub Actions Templates

این پوشه شامل Workflowهای آمادهٔ GitHub Actions برای پروژه‌های Go است. هر فایل را به `.github/workflows/` کپی کنید و در صورت نیاز مسیر پکیج، نام Binary، نسخهٔ ابزار یا Matrix پلتفرم‌ها را تغییر دهید.

## نحوهٔ استفاده

```sh
mkdir -p .github/workflows

cp go-project-templates/github-actions/ci.yml .github/workflows/ci.yml
cp go-project-templates/github-actions/lint.yml .github/workflows/lint.yml
cp go-project-templates/github-actions/build.yml .github/workflows/build.yml
cp go-project-templates/github-actions/release.yml .github/workflows/release.yml
cp go-project-templates/github-actions/dependency-check.yml .github/workflows/dependency-check.yml

# اختیاری
cp go-project-templates/github-actions/dependabot.yml .github/dependabot.yml
```

پیش‌نیاز عمومی:

- مخزن روی GitHub با `go.mod` در ریشه (یا مسیر تنظیم‌شده).
- نسخهٔ Go در `go.mod` تعریف شده باشد؛ Workflowها از `actions/setup-go` با `go-version-file: go.mod` استفاده می‌کنند.
- محتوای `APP_NAME` و `PKG` در Workflowها را با پروژهٔ خود هماهنگ کنید.

## نسخه‌های استفاده‌شده

| Action | نسخه | کاربرد |
| --- | --- | --- |
| `actions/checkout` | `@v7` | دریافت سورس |
| `actions/setup-go` | `@v7` | نصب Go و Cache ماژول‌ها/Build |
| `actions/upload-artifact` | `@v7` | آپلود خروجی Build/Release |
| `actions/download-artifact` | `@v8` | دانلود خروجی‌ها در Job انتشار |
| `golangci/golangci-lint-action` | `@v9` | اجرای golangci-lint (نسخهٔ `v2.16`) |

- نسخه‌ها در زمان نگارش این Templateها پایدار بوده‌اند؛ `dependabot.yml` می‌تواند آن‌ها را به‌روز نگه دارد.
- برای پروژه‌های حساس می‌توانید Actionها را با Commit SHA Pin کنید (`uses: owner/action@<sha>`).

## ‏`ci.yml`

### چه کاربردی دارد؟

بررسی‌های پایهٔ کیفیت کد: فرمت (`gofmt`)، `go vet` و اجرای تست‌ها با Race Detector و بدون Cache.

### چه زمانی مناسب است؟

- همهٔ پروژه‌های Go؛ این Workflow پایهٔ CI است.
- برای Pull Requestها و Push روی Branch اصلی.

### پیش‌نیازها

- ‏`go.mod` در ریشه
- پکیج‌های تست در `./...` (از جمله `cmd/...`)

### دسترسی‌ها و امنیت

- ‏`permissions: contents: read` (کمترین دسترسی لازم)
- از `pull_request` استفاده می‌شود، نه `pull_request_target`
- ‏`concurrency` باعث لغو اجراهای قدیمی‌تر روی یک Branch می‌شود

### چه چیزهایی قابل‌شخصی‌سازی است؟

- **نسخهٔ Go:** از `go.mod` خوانده می‌شود؛ برای تست چند نسخه می‌توانید `strategy.matrix` با `go-version` اضافه کنید و `go-version-file` را بردارید.
- **دستور تست:** برای مخازن بزرگ می‌توانید `-timeout` یا `-short` اضافه کنید.
- ‏**Race Detector:** اگر پروژه `CGO_ENABLED=0` است یا Race روی Runner پشتیبانی نمی‌شود، `-race` را حذف کنید.
- ‏**Monorepo:** اگر `go.mod` در زیرپوشه است، `defaults.run.working-directory` یا `working-directory` مرحله‌ها را تنظیم کنید.
- **مسیرها:** با `on.push.paths` / `on.pull_request.paths` می‌توانید اجرای Workflow را به تغییرات Go محدود کنید.

### نمونهٔ اجرای محلی

```sh
gofmt -l .
go vet ./...
go test -race -count=1 ./...
```

## ‏`lint.yml`

### چه کاربردی دارد؟

اجرای `golangci-lint` روی کد و گزارش خطاها به‌صورت GitHub Annotations. طبق توصیهٔ خود پروژه، Lint در Job جداگانه اجرا می‌شود تا موازی با تست‌ها باشد.

### چه زمانی مناسب است؟

- پروژه‌هایی که از `golangci-lint` برای کیفیت کد استفاده می‌کنند.
- تیم‌هایی که می‌خواهند خطاهای Lint در Pull Request مشخص شوند.

### پیش‌نیازها

- ‏`go.mod`
- (اختیاری) فایل `.golangci.yml` یا `.golangci.yaml` در ریشه یا مسیر مشخص‌شده با `--config`

### دسترسی‌ها و امنیت

- ‏`permissions: contents: read`
- اگر `only-new-issues: true` را فعال کنید، `pull-requests: read` را هم در `permissions` اضافه کنید (در فایل به‌صورت کامنت آمده).

### شخصی‌سازی

- ‏`version: v2.16`: نسخهٔ golangci-lint را Pin کنید.
- ‏`args`: آرگومان‌های اضافه، مثل `--config=.golangci.yml` یا `--timeout=5m`.
- ‏`only-new-issues: true`: نمایش فقط خطاهای جدید (نیازمند دسترسی `pull-requests: read`).
- ‏**Monorepo:** از `working-directory` در Action استفاده کنید.

```yaml
- name: Run golangci-lint
  uses: golangci/golangci-lint-action@v9
  with:
    version: v2.16
    args: --timeout=5m
    working-directory: ./services/api
```

## ‏`build.yml`

### چه کاربردی دارد؟

‏Cross Compile پکیج `main` برای چند OS/Arch و آپلود هر خروجی به‌عنوان Artifact تا قابل دانلود باشد.

### چه زمانی مناسب است؟

- بررسی ساخت پروژه روی پلتفرم‌های مختلف در هر Push/PR
- ساخت خروجی‌های قابل‌دانلود برای تست دستی

### پیش‌نیازها

- ‏`go.mod`
- متغیرهای `APP_NAME` و `PKG` در بخش `env` بالای فایل؛ مثلاً:

```yaml
env:
  APP_NAME: api
  PKG: ./cmd/api
```

### دسترسی‌ها و امنیت

- ‏`permissions: contents: read`
- ‏`concurrency` برای جلوگیری از اجراهای هم‌زمان زیاد

### شخصی‌سازی

- ‏**Matrix پلتفرم‌ها:** `include` را ویرایش کنید (مثلاً افزودن `linux/arm` یا حذف macOS).
- ‏**CGO:** به‌صورت پیش‌فرض `CGO_ENABLED: "0"` است. اگر پروژه CGO دارد، مقدار را `"1"` کنید و Cross Compiler مناسب را نصب کنید.
- ‏**Flagهای Build:** می‌توانید `-ldflags` را برای تزریق نسخه تغییر دهید؛ مثلاً:

  ```sh
  go build -trimpath -ldflags="-s -w -X main.version=${GITHUB_REF_NAME}" -o "$bin" "$PKG"
  ```

- **مسیر خروجی:** پوشهٔ `dist/` و نام Artifactها قابل تغییر است.
- **نهفتگی Artifact:** `retention-days` را می‌توانید کمتر یا بیشتر کنید.

## ‏`release.yml`

### چه کاربردی دارد؟

با Push یک Tag مثل `v1.2.3`، برای هر پلتفرم خروجی می‌سازد، فایل‌های آرشیو (`tar.gz` برای Linux/macOS و `zip` برای Windows) و `checksums.txt` (SHA-256) تولید می‌کند و یک GitHub Release با تغییرات خودکار (`--generate-notes`) منتشر می‌کند.

### چه زمانی مناسب است؟

- انتشار نسخه‌های پروژه با GitHub Releases
- پروژه‌هایی که می‌خواهند بدون Action شخص ثالث، از ابزار رسمی `gh` استفاده کنند

### پیش‌نیازها

- ‏Tag با الگوی `v*` (مثلاً `v1.0.0`) و Push آن:

  ```sh
  git tag v1.0.0
  git push origin v1.0.0
  ```

- متغیرهای `APP_NAME` و `PKG` در بخش `env`

### دسترسی‌ها، Secretها و امنیت

- در سطح Workflow: `permissions: contents: read` (کمترین دسترسی)
- فقط Job `publish` دسترسی `contents: write` دارد (برای ساخت Release)
- از `GITHUB_TOKEN` داخلی استفاده می‌شود؛ نیازی به Secret دستی نیست:

  ```yaml
  env:
    GH_TOKEN: ${{ secrets.GITHUB_TOKEN }}
  ```

- از Action شخص ثالث برای ایجاد Release استفاده نشده؛ از `gh release create` (نصب‌شده روی Runner) استفاده می‌شود.
- ‏Tagهای حاوی `/` در نام Archive به `-` تبدیل می‌شوند تا مسیر فایل‌ها سالم بماند.
- ‏Tag را خودتان Push می‌کنید؛ این Workflow Tag نمی‌سازد.

### شخصی‌سازی

- **نام Archiveها:** متغیر `base` در Step «Build and package» را تغییر دهید.
- **تزریق نسخه:** در صورت تعریف `var version string` در `main`، می‌توانید `-ldflags` را به شکل زیر تغییر دهید:

  ```sh
  go build -trimpath -ldflags="-s -w -X main.version=${GITHUB_REF_NAME}" -o "dist/${bin}" "$PKG"
  ```

- **پلتفرم‌ها:** Matrix را مانند `build.yml` ویرایش کنید.
- ‏**Pre-release:** برای Tagهایی مثل `v1.2.3-rc.1` می‌توانید در `gh release create` گزینهٔ `--prerelease` را به‌صورت شرطی اضافه کنید.
- ‏**Checksums:** فایل `checksums.txt` به‌صورت خودکار به Release پیوست می‌شود.
- **شخصی‌سازی Notes:** `--generate-notes` تغییرات را از GitHub می‌گیرد؛ می‌توانید `--notes-file CHANGELOG.md` را جایگزین کنید.

## ‏`dependency-check.yml`

### چه کاربردی دارد؟

‏Jobهای `mod-check` و `govulncheck` برای بررسی سلامت وابستگی‌ها:

- ‏`go mod verify`: بررسی Checksum ماژول‌های دانلودشده
- ‏`go mod tidy -diff`: Fail شدن در صورت نیاز `go.mod`/`go.sum` به تغییر (نیازمند Go 1.23+)
- ‏`go list -u -m all`: نمایش ماژول‌ها و در دسترس بودن نسخه‌های جدیدتر
- ‏`govulncheck ./...`: بررسی آسیب‌پذیری‌های شناخته‌شدهٔ وابستگی‌ها و کد

### چه زمانی مناسب است؟

- بررسی دوره‌ای (هفتگی) وابستگی‌ها
- جلوگیری از Commit شدن `go.mod`/`go.sum` ناهم‌خوان با کد
- اضافه کردن یک لایهٔ امنیتی ساده به CI

### پیش‌نیازها

- ‏`go.mod`
- ‏Go 1.23+ برای `go mod tidy -diff`؛ در نسخه‌های قدیمی‌تر آن Step را با `go mod tidy && git diff --exit-code go.mod go.sum` جایگزین کنید.

### دسترسی‌ها و امنیت

- ‏`permissions: contents: read`
- ‏`govulncheck` با `go install golang.org/x/vuln/cmd/govulncheck@latest` در Job نصب می‌شود؛ برای تکرارپذیری بیشتر می‌توانید نسخهٔ مشخصی Pin کنید.
- اگر می‌خواهید یافتن آسیب‌پذیری فقط هشدار باشد و Job را Fail نکند، `continue-on-error: true` را به Step مربوطه اضافه کنید.

### شخصی‌سازی

- **زمان‌بندی:** `cron` را تغییر دهید (پیش‌فرض دوشنبه‌ها 06:00 UTC).
- **نسخهٔ govulncheck:** به‌جای `@latest` نسخهٔ مشخصی نصب کنید.
- ‏**Monorepo:** در Jobها `working-directory` و مسیر `go.mod` را تنظیم کنید.
- **گزارش خروجی:** می‌توانید از `govulncheck -json ./...` خروجی JSON بگیرید و با `actions/upload-artifact` آپلود کنید.

## ‏`dependabot.yml`

### چه کاربردی دارد؟

به‌روزرسانی خودکار وابستگی‌های Go (`gomod`) و نسخهٔ Actionها (`github-actions`) با Pull Requestهای هفتگی.

### چه زمانی مناسب است؟

- همهٔ پروژه‌هایی که می‌خواهند وابستگی‌ها و Actionها را به‌روز نگه دارند.
- جایگزین یا مکمل `dependency-check.yml`.

### چگونه اضافه کنیم؟

```sh
mkdir -p .github
cp go-project-templates/github-actions/dependabot.yml .github/dependabot.yml
```

### شخصی‌سازی

- ‏`schedule.interval`: `daily`، `weekly` یا `monthly`
- ‏`open-pull-requests-limit`: تعداد PRهای باز هم‌زمان
- ‏`groups`: گروه‌بندی به‌روزرسانی‌ها برای کاهش تعداد PRها
- ‏`commit-message.prefix`: پیشوند Commitها (`deps` و `ci`)
- ‏`directory`: برای Monorepo می‌توانید مسیر ماژول‌ها را اضافه کنید.

## امنیت و Best Practices

- **کمترین دسترسی:** همهٔ Workflowها `contents: read` دارند؛ فقط Job انتشار Release `contents: write` می‌گیرد.
- **توکن‌ها:** از `GITHUB_TOKEN` داخلی استفاده کنید؛ آن را در Log چاپ نکنید و به Actionهای نامعتمد ندهید.
- ‏**`pull_request_target`:** از آن پرهیز کنید؛ Workflowها با `pull_request` کار می‌کنند تا کد خارجی با دسترسی نوشتن اجرا نشود.
- **ورودی نامعتمد:** از درج مستقیم داده‌های نامعتمد (مثل عنوان PR) در `run` پرهیز کنید؛ در این Templateها مقادیر از `env` خوانده می‌شوند و داده‌های نامعتمد به شل پاس داده نمی‌شوند.
- ‏**Pin کردن Actionها:** برای امنیت بیشتر Actionها را با Commit SHA Pin کنید و با Dependabot به‌روز نگه دارید.
- ‏**Branch Protection:** اجرای CI، Lint و Dependency Check را به‌عنوان Required Check در Branch اصلی تنظیم کنید.
- **تست قبل از Merge:** Workflowها را ابتدا روی یک Branch آزمایشی اجرا کنید (مثلاً Tag آزمایشی برای Release).

## نکته‌های اشتراکی و اشتباهات رایج

- فراموش کردن تغییر `PKG` و `APP_NAME` در بخش `env` باعث شکست ساخت می‌شود.
- ‏`go-version-file: go.mod` نسخهٔ Go داخل `go.mod` را می‌خواند؛ مطمئن شوید `go` Directive با نسخهٔ موردنیاز پروژه هم‌خوان است.
- در Monorepo باید `working-directory` و مسیر `go.mod` را تنظیم کنید؛ همهٔ Workflowها این امکان را دارند.
- اگر پروژه `CGO_ENABLED=0` را اجباری می‌کند یا به CGO وابسته است، `build.yml` و `release.yml` را مطابق آن تنظیم کنید.
- ساخت `release.yml` فقط با Push Tag فعال می‌شود؛ Push معمولی به Branch اصلی آن را اجرا نمی‌کند.
