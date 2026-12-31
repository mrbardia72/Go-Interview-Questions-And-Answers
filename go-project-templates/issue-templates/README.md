# قالب‌های Issue برای پروژه‌های Go

این پوشه مجموعه‌ای از **GitHub Issue Forms** استاندارد برای پروژه‌های Go است. همهٔ فرم‌ها با YAML نوشته شده‌اند و شامل ۹ نوع Issue رایج هستند؛ علاوه بر آن‌ها `config.yml` نحوهٔ نمایش قالب‌ها، غیرفعال کردن Blank Issue و لینک‌های تماس خصوصی (از جمله گزارش امنیتی) را مدیریت می‌کند.

## فایل‌ها

| فایل | کاربرد |
| --- | --- |
| [`config.yml`](config.yml) | تنظیمات Issue Templateها، Blank Issues و لینک‌های تماس امنیتی |
| [`bug-report.yml`](bug-report.yml) | گزارش باگ و رفتار غیرمنتظره |
| [`feature-request.yml`](feature-request.yml) | پیشنهاد قابلیت جدید |
| [`documentation.yml`](documentation.yml) | گزارش مشکل یا پیشنهاد mejorات در مستندات |
| [`performance-issue.yml`](performance-issue.yml) | گزارش مشکل عملکردی، مصرف حافظه/CPU یا Latency |
| [`security-vulnerability.yml`](security-vulnerability.yml) | هدایت کاربران به گزارش خصوصی آسیب‌پذیری بدون دریافت جزئیات حساس |
| [`question.yml`](question.yml) | پرسش‌ها و درخواست راهنمایی |
| [`dependency-issue.yml`](dependency-issue.yml) | مشکلات مربوط به وابستگی‌ها و نسخهٔ ماژول‌ها |
| [`build-ci-failure.yml`](build-ci-failure.yml) | گزارش خطاهای Build محلی یا GitHub Actions |
| [`refactoring.yml`](refactoring.yml) | پیشنهاد بهبود ساختار و کیفیت کد |

## نحوهٔ استفاده

### ۱) کپی پوشه به مسیر استاندارد GitHub

مسیر استاندارد GitHub برای Issue Formها `.github/ISSUE_TEMPLATE/` است. کل محتوای پوشه را کپی کنید:

```sh
mkdir -p .github/ISSUE_TEMPLATE
cp go-project-templates/issue-templates/* .github/ISSUE_TEMPLATE/
```

مسیرهای پشتیبانی‌شدهٔ دیگر: پوشهٔ `ISSUE_TEMPLATE/` در ریشهٔ مخزن یا `docs/ISSUE_TEMPLATE/`. مسیر `.github/ISSUE_TEMPLATE/` رایج‌ترین و توصیه‌شده‌ترین گزینه است. فایل `config.yml` باید در همان پوشه قرار بگیرد.

### ۲) تنظیمات ضروری قبل از Commit

قبل از Commit این موارد را انجام دهید:

1. **جایگزینی `OWNER/REPO`:** در فایل‌های `config.yml` و `security-vulnerability.yml` عبارت `OWNER/REPO` را با نام واقعی Organization/User و Repository خود جایگزین کنید. بدون این کار لینک‌های گزارش امنیتی به مقصد اشتباه می‌روند.
2. **فعال کردن Private Vulnerability Reporting:** در GitHub به `Settings > Security > Code security and analysis > Private vulnerability reporting` بروید و آن را فعال کنید. سپس یک فایل `SECURITY.md` برای توضیح فرآیند افشا اضافه کنید.
3. **بررسی Labels:** در فایل‌های YAML از Labelهایی مثل `bug`، `needs-triage`، `enhancement`، `documentation`، `performance`، `security`، `question`، `dependencies`، `ci` و `refactoring` استفاده شده است. این Labelها را در مخزن بسازید یا در فایل‌ها تغییر دهید/حذف کنید (Labelهای ناموجود معمولاً به Issue اضافه نمی‌شوند).
4. **تست کردن فرم‌ها:** یک Issue آزمایشی در یک Branch/Fork باز کنید و صحت نمایش فرم و Required Validationها را ببینید.

### ۳) رفتار `config.yml`

- ‏`blank_issues_enabled: false`: کاربران را مجبور می‌کند یکی از قالب‌ها را انتخاب کنند. برای اجازه دادن به Issue آزاد، آن را `true` کنید.
- ‏`contact_links`: لینک‌های مفید در کنار قالب‌ها نمایش داده می‌شوند؛ در این Template برای گزارش خصوصی آسیب‌پذیری و مطالعهٔ `SECURITY.md` تنظیم شده‌اند.
- اگر می‌خواهید مشکل امنیتی از طریق ایمیل خصوصی گزارش شود، `SECURITY.md` را به‌روزرسانی کنید و لینک `contact_links` را تغییر دهید.

### ۴) امنیت گزارش آسیب‌پذیری

قالب `security-vulnerability.yml` عمداً هیچ فیلد متنی برای جزئیات آسیب‌پذیری ندارد؛ فقط هشدار می‌دهد که Issue عمومی است و کاربر باید از مسیر خصوصی گزارش دهد. این رفتار از انتشار عمومی جزئیات Exploit و اطلاعات حساس جلوگیری می‌کند. توصیه می‌شود:

- ‏Private Vulnerability Reporting را فعال کنید و در `config.yml` و Template به آدرس آن لینک دهید.
- ‏`SECURITY.md` با ایمیل/روش گزارش خصوصی اضافه کنید.
- برای تشکر و هماهنگی افشا، از `security advisories` گیت‌هاب استفاده کنید.
- اگر می‌خواهید اصلاً فرم عمومی امنیتی نداشته باشید، می‌توانید فایل `security-vulnerability.yml` را حذف کنید؛ در این صورت فقط `contact_links` در `config.yml` نمایش داده می‌شود (گزینهٔ امن‌تر).

## ساختار فیلدها در Issue Forms

هر فایل YAML شامل این بخش‌هاست:

- ‏`name`، `description`، `title` و `labels` برای تنظیمات کلی فرم
- ‏`body` که فهرستی از فیلدهاست:

| نوع فیلد | کاربرد در این Templateها |
| --- | --- |
| `markdown` | توضیح، هشدار امنیتی یا راهنمای کوتاه در بالای فرم |
| `input` | اطلاعات کوتاه مثل نسخهٔ Go، سیستم‌عامل، نسخهٔ پروژه، نام ماژول |
| `textarea` | توضیح مشکل، مراحل بازتولید، لاگ‌ها و نمونه‌کد (`render: go`) |
| `dropdown` | انتخاب نوع مشکل، نوع مستندات یا مرحلهٔ خرابی |
| `checkboxes` | تأیید Pre-flight Checks، رعایت نکات امنیتی و تمایل به مشارکت |

- هر فیلد قابل‌استفاده در `body` باید `id` یکتا داشته باشد (به‌جز `markdown`).
- ‏`validations.required: true` فیلد را اجباری می‌کند؛ از اجباری کردن فیلدهای غیرضروری پرهیز کنید تا فرم کوتاه و قابل‌استفاده بماند.
- ‏`render: go` در Textarea باعث نمایش نمونه‌کد با Syntax Highlighting زبان Go می‌شود.

## توضیح کوتاه هر Template

| Template | چه زمانی استفاده می‌شود؟ | فیلدهای کلیدی |
| --- | --- | --- |
| `bug-report.yml` | رفتار نادرست یا خطای قابل‌بازتولید | نسخهٔ Go، OS/Arch، نسخهٔ پروژه، مراحل بازتولید، رفتار مورد انتظار/واقعی، نمونه‌کد، لاگ |
| `feature-request.yml` | ایده یا قابلیت جدید | مسئله، راه‌حل پیشنهادی، گزینه‌های جایگزین، نمونهٔ استفاده |
| `documentation.yml` | مستندات ناقص/اشتباه/نامفهوم | محل مستندات، نوع مشکل، توضیح، پیشنهاد بهبود |
| `performance-issue.yml` | کندی، مصرف زیاد حافظه/CPU یا افت عملکرد | نسخهٔ Go، محیط، نوع بار کاری، روش بازتولید، نتایج Benchmark/Profile |
| `security-vulnerability.yml` | هشدار و هدایت به مسیر گزارش خصوصی | متن هشدار، لینک Private Reporting، تأیید عدم درج جزئیات حساس |
| `question.yml` | سؤال استفاده یا درخواست راهنمایی | سؤال، نسخهٔ Go (اختیاری)، نمونه‌کد، خروجی/خطا |
| `dependency-issue.yml` | مشکل با ماژول/وابستگی | نسخهٔ Go، نام و نسخهٔ ماژول، نوع مشکل، توضیح و خروجی خطا |
| `build-ci-failure.yml` | شکست Build یا Workflow | مرحلهٔ خرابی، Workflow/Command، نسخهٔ Go، خروجی خطا |
| `refactoring.yml` | پیشنهاد بهبود ساختار/خوانایی/کیفیت کد | محدودهٔ کد، مشکل فعلی، پیشنهاد Refactor، ریسک‌ها و طرح نمونه |

## شخصی‌سازی

- ‏**Labelها و Assigneeها:** در هر YAML می‌توانید `labels` را تغییر دهید یا `assignees` اضافه کنید (مثلاً تیم مسئول هر بخش).
- ‏**Prefix عنوان:** مقدار `title` مثل `[Bug]:` یا `[Feature]:` را با سیاست پروژه خود هماهنگ کنید.
- **فیلدها:** می‌توانید فیلد اضافه یا حذف کنید؛ فقط `id`های یکتا و فیلدهای ضروری واقعی را رعایت کنید.
- **زبان و لحن:** متن‌های انگلیسی این قالب‌ها را می‌توانید به فارسی یا زبان تیم خود ترجمه کنید.
- **قالب‌های جدید:** برای حوزه‌های دیگر (مثلاً `api-change`, `migration`, `ui`) می‌توانید YAML جدیدی با همان ساختار اضافه کنید.
- **فقط Blank Issue:** اگر نمی‌خواهید قالب‌ها را محدود کنید `blank_issues_enabled: true` بگذارید.
- **لینک به Discussions:** اگر GitHub Discussions فعال دارید، می‌توانید در `contact_links` لینک پرسش‌ها را اضافه کنید.

## ‏Best Practices

- از کاربران بخواهید **قبل از ثبت Issue** جستجو کنند؛ فیلد Pre-flight Checkbox این کار را یادآوری می‌کند.
- در فرم‌های عمومی هرگز اطلاعات حساس (توکن، رمز، دادهٔ شخصی، جزئیات آسیب‌پذیری) درخواست نکنید.
- در متن راهنما از کاربران بخواهید لاگ‌ها و نمونه‌کدها را قبل از ارسال پاک‌سازی کنند.
- فرم‌ها را کوتاه و هدفمند نگه دارید؛ فیلدهای غیرضروری و تکراری باعث رها کردن فرم توسط کاربر می‌شود.
- برای گزارش آسیب‌پذیری از مسیر خصوصی و `SECURITY.md` استفاده کنید و Issue عمومی را فقط برای هماهنگی غیرحساس به کار ببرید.
- ‏Labelهای مناسب برای Triage تعریف کنید تا Issueها سریع دسته‌بندی شوند.

## ارتباط با سایر بخش‌های این پوشه

- ‏[Overview پوشهٔ Templateها](../README.md)
- ‏[Pull Request Templates](../pull-request-templates/README.md)
- ‏[GitHub Actions Templates](../github-actions/README.md)
- ‏[Makefile Templates](../makefiles/README.md)

## منابع رسمی

- ‏https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/syntax-for-issue-forms
- ‏https://docs.github.com/en/communities/using-templates-to-encourage-useful-issues-and-pull-requests/configuring-issue-templates-for-your-repository
- ‏https://docs.github.com/en/code-security/security-advisories/guidance-on-reporting-and-writing/privately-reporting-a-security-vulnerability
