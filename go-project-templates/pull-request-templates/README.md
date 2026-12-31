# قالب‌های Pull Request برای پروژه‌های Go

این پوشه مجموعه‌ای از قالب‌های آماده و حرفه‌ای Pull Request برای پروژه‌های Go است: یک قالب پیش‌فرض عمومی و ۹ قالب تخصصی بر اساس نوع تغییر (Feature، Bug Fix، Refactoring، Performance، Documentation، Testing، Security، Dependencies و Hotfix). هدف این است که با کپی کردن این فایل‌ها در پروژه، فرآیند بازبینی کد یکپارچه‌تر، سریع‌تر و باکیفیت‌تر شود.

## فایل‌ها

| فایل | کاربرد |
| --- | --- |
| [`PULL_REQUEST_TEMPLATE.md`](PULL_REQUEST_TEMPLATE.md) | قالب پیش‌فرض و عمومی؛ نمایش خودکار هنگام ایجاد PR |
| [`feature.md`](feature.md) | اضافه کردن قابلیت جدید |
| [`bug-fix.md`](bug-fix.md) | رفع باگ |
| [`refactoring.md`](refactoring.md) | بازنویسی و بهبود ساختار کد بدون تغییر رفتار |
| [`performance.md`](performance.md) | بهینه‌سازی عملکرد همراه با Benchmark |
| [`documentation.md`](documentation.md) | تغییر یا تکمیل مستندات |
| [`testing.md`](testing.md) | اضافه کردن یا اصلاح تست‌ها |
| [`security.md`](security.md) | رفع مشکلات امنیتی |
| [`dependencies.md`](dependencies.md) | به‌روزرسانی وابستگی‌ها و نسخهٔ Go |
| [`hotfix.md`](hotfix.md) | رفع فوری مشکلات مهم در Production |

## نحوهٔ استفاده

### ۱. قالب پیش‌فرض (نمایش خودکار)

‏GitHub قالب پیش‌فرض را از این مسیرها پیدا می‌کند:

- ‏`.github/PULL_REQUEST_TEMPLATE.md` (توصیه‌شده)
- ‏`PULL_REQUEST_TEMPLATE.md` در ریشهٔ مخزن
- ‏`docs/PULL_REQUEST_TEMPLATE.md`

برای فعال شدن نمایش خودکار در پروژهٔ خودتان:

```sh
mkdir -p .github
cp go-project-templates/pull-request-templates/PULL_REQUEST_TEMPLATE.md .github/PULL_REQUEST_TEMPLATE.md
```

از این پس با باز کردن فرم ایجاد Pull Request، این قالب به‌صورت خودکار در توضیحات PR نمایش داده می‌شود.

در همین ریپو نیز فایل `.github/PULL_REQUEST_TEMPLATE.md` قرار داده شده است تا این ویژگی فعال باشد.

### ۲. قالب‌های تخصصی هر نوع PR

قالب‌های تخصصی را در پوشهٔ `.github/PULL_REQUEST_TEMPLATE/` قرار دهید:

```sh
mkdir -p .github/PULL_REQUEST_TEMPLATE

cp go-project-templates/pull-request-templates/feature.md \
   go-project-templates/pull-request-templates/bug-fix.md \
   go-project-templates/pull-request-templates/refactoring.md \
   go-project-templates/pull-request-templates/performance.md \
   go-project-templates/pull-request-templates/documentation.md \
   go-project-templates/pull-request-templates/testing.md \
   go-project-templates/pull-request-templates/security.md \
   go-project-templates/pull-request-templates/dependencies.md \
   go-project-templates/pull-request-templates/hotfix.md \
   .github/PULL_REQUEST_TEMPLATE/
```

پس از قرار دادن چند قالب:

- هنگام ایجاد PR می‌توانید قالب مناسب را انتخاب کنید (Template Chooser گیت‌هاب).
- یا با پارامتر Query در آدرس Compare، قالب را مستقیم انتخاب کنید:

  ```text
  https://github.com/OWNER/REPO/compare/main...my-branch?template=bug-fix.md
  ```

- نام فایل باید دقیقاً با نام قراردادشده یکی باشد (مثلاً `bug-fix.md`).

نگاهی به مسیرهای پشتیبانی‌شدهٔ گیت‌هاب برای چند قالب: پوشهٔ `PULL_REQUEST_TEMPLATE/` در ریشه، `.github/PULL_REQUEST_TEMPLATE/` یا `docs/PULL_REQUEST_TEMPLATE/`. مسیر `.github/PULL_REQUEST_TEMPLATE/` رایج‌ترین و تمیزترین انتخاب است.

## راهنمای هر قالب

### قالب پیش‌فرض: `PULL_REQUEST_TEMPLATE.md`

برای PRهای عمومی که در یکی از دسته‌های خاص نمی‌گنجند یا نمی‌خواهید قالب خاصی انتخاب کنید. شامل:

- ‏`Description` برای توضیح تغییر
- ‏`Type of Change` برای دسته‌بندی PR
- ‏`Related Issues` برای لینک به Issueها
- ‏`Changes` برای لیست تغییرات اصلی
- ‏`Testing` برای گزارش تست‌ها
- ‏`Checklist` نهایی برای فرمت، تست و مستندات

### قالب Feature: `feature.md`

برای اضافه کردن قابلیت جدید:

- ‏`Motivation` برای بیان نیاز یا مسئله
- ‏`Changes` و در صورت نیاز `API / Usage`
- ‏`Testing` برای تست‌های واحد/یکپارچه و تست دستی
- ‏`Documentation` برای README و Doc Commentها
- ‏`Checklist` برای سازگاری با نسخه‌های قبلی (Backward Compatibility)

### قالب Bug Fix: `bug-fix.md`

برای رفع باگ:

- ‏`Root Cause` برای توضیح ریشهٔ مشکل
- ‏`Fix` برای توضیح راه‌حل
- ‏`Steps to Reproduce` و `Expected Behavior`
- ‏`Regression Test` برای اطمینان از اینکه باگ دیگر تکرار نمی‌شود

### قالب Refactoring: `refactoring.md`

برای بازنویسی و بهبود ساختار کد:

- ‏`Motivation` برای دلیل Refactor
- ‏`Behavior` برای تأکید بر عدم تغییر رفتار و API
- ‏`Testing` برای اطمینان از سالم بودن تست‌های موجود

### قالب Performance: `performance.md`

برای بهینه‌سازی عملکرد:

- ‏`Baseline` برای ثبت اندازه‌گیری قبل از تغییر
- ‏`Benchmark Results` (جدول Before/After)
- تأکید بر Profiling قبل از بهینه‌سازی و بررسی Allocationها

### قالب Documentation: `documentation.md`

برای تغییرات مستندات:

- نوع مستندات (README، Doc Comment، Guide، Example، Changelog)
- بررسی درستی دستورها و مثال‌ها و لینک‌ها

### قالب Testing: `testing.md`

برای اضافه یا اصلاح تست‌ها:

- ‏`Scope` برای نوع تست‌ها (Unit، Integration، Benchmark، Fuzz، Example)
- تأکید بر Deterministic بودن تست‌ها و اجرای `-race`

### قالب Security: `security.md`

برای رفع مسائل امنیتی:

- ‏`Impact` برای شدت، نسخه‌های تأثیرپذیر و CVE (در صورت وجود)
- ‏`Root Cause` و `Fix`
- ‏`Verification` شامل `gosec` و `govulncheck`
- تأکید بر عدم درج جزئیات Exploit در PR عمومی و رعایت افشای هماهنگ

### قالب Dependencies: `dependencies.md`

برای به‌روزرسانی وابستگی‌ها یا نسخهٔ Go:

- جدول `Updates` (ماژول/ابزار، از، به، دلیل)
- ‏`Reason` برای نوع به‌روزرسانی
- ‏`Checks` برای `go mod tidy`، `go mod verify`، تست‌ها و بررسی Breaking Changes

### قالب Hotfix: `hotfix.md`

برای رفع فوری مشکلات مهم:

- ‏`Severity` و `Impact`
- ‏`Fix` با تأکید بر حداقل تغییر و امنیت آن
- ‏`Backport` به Branchهای Release
- ‏`Verification` و `Rollback Plan`

## شخصی‌سازی برای پروژهٔ شما

- **چک‌لیست‌ها را با ابزارهای پروژه هماهنگ کنید:** مثلاً `make ci`، `golangci-lint run ./...`، `gosec ./...` و `govulncheck ./...` را اضافه/حذف کنید. نمونه‌ها در [Makefile Templates](../makefiles/README.md) و [GitHub Actions Templates](../github-actions/README.md) موجود است.
- **بخش‌های مخصوص پروژه اضافه کنید:** مثلاً Migration دیتابیس، تغییر API عمومی، تصویر/Screenshot (برای پروژه‌های Frontend)، یا لینک به Design Doc.
- **لینک به قواعد مشارکت:** به `CONTRIBUTING.md` یا `AGENTS.md` پروژه لینک بدهید.
- **از فیلدهای تکراری پرهیز کنید:** اگر پروژه در حال حاضر Section دیگری دارد، همان را حفظ کنید و دو نسخهٔ موازی نسازید.
- ‏**Checklist را کوتاه و عملی نگه دارید:** فقط مواردی که واقعاً باید بررسی شوند؛ چک‌لیست طولانی نادیده گرفته می‌شود.
- **برچسب‌ها و CODEOWNERS:** برای Review خودکار و دسته‌بندی PRها می‌توانید از Labels و `CODEOWNERS` استفاده کنید.

## ‏Best Practices برای Pull Request در پروژه‌های Go

- ‏PR را کوچک و متمرکز نگه دارید (یک نوع تغییر در هر PR).
- عنوان PR گویا و کوتاه باشد؛ در صورت تمایل از Conventional Commits استفاده کنید (`feat: ...`، `fix: ...`).
- «چرا» را توضیح دهید، نه فقط «چه» را؛ و در صورت وجود Breaking Change، Migration را مشخص کنید.
- شواهد تست را بیاورید: دستورهای اجراشده، Benchmark قبل/بعد، یا خروجی تست.
- از Paste کردن Secret، Token، Logهای حساس یا داده‌های شخصی در PR خودداری کنید.
- برای گزارش آسیب‌پذیری‌های امنیتی، جزئیات را در PR عمومی منتشر نکنید و فرآیند افشای هماهنگ را دنبال کنید.
- کد را قبل از PR با `gofmt`، `go vet` و تست‌ها بررسی کنید؛ در این ریپو دستور `make ci` همان بررسی‌ها را اجرا می‌کند.

## ارتباط با سایر بخش‌های این پوشه

- ‏[Overview پوشهٔ Templateها](../README.md)
- ‏[Makefile Templates](../makefiles/README.md)
- ‏[GitHub Actions Templates](../github-actions/README.md)

## منبع رسمی

- ‏https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/creating-a-pull-request-template-for-your-repository
