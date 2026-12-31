# ‏Go Command Handbook

مرجع کاربردی و جمع‌بندی مهم‌ترین دستورات Go برای استفادهٔ روزمره و پروژه‌های واقعی. این مستندات بر اساس Go 1.27 نوشته شده‌اند (بسیاری از دستورها در نسخه‌های قبلی هم کار می‌کنند). برای جزئیات دقیق هر نسخه بهتر است `go help <command>` را ببینید.

## فهرست

- ‏[go mod](go-mod.md) — مدیریت ماژول‌ها و وابستگی‌ها
- ‏[go test](go-test.md) — اجرای تست، Coverage، Benchmark، Fuzz و Profiling
- ‏[go build](go-build.md) — کامپایل و ساخت خروجی اجرایی
- ‏[go run](go-run.md) — اجرای مستقیم برنامه‌های Go
- ‏[go install](go-install.md) — کامپایل و نصب ابزارها و برنامه‌ها
- ‏[go env](go-env.md) — تنظیمات و متغیرهای محیطی Go
- ‏[go doc](go-doc.md) — مشاهدهٔ مستندات Packageها و Symbolها
- ‏[go generate](go-generate.md) — تولید کد با Directiveها

## الگوهای Package

در بیشتر دستورهای Go (مثل `go build`، `go test` و `go run`) می‌توانید Package یا Pattern بدهید:

| Pattern | معنی |
| --- | --- |
| `.` | پکیج پوشهٔ فعلی |
| `./...` | همهٔ پکیج‌های زیرپوشه‌های پوشهٔ فعلی |
| `./cmd/...` | همهٔ پکیج‌های زیر پوشهٔ `cmd` |
| `all` | همهٔ پکیج‌های ماژول اصلی و وابستگی‌ها |
| `std` | پکیج‌های کتابخانهٔ استاندارد |
| `cmd` | ابزارهای خط فرمان Go |
| `example.com/pkg/...` | همهٔ پکیج‌های یک مسیر Import مشخص |

## ترتیب Flagها

- ‏Flagهای Build (مثل `-race`، `-tags`، `-ldflags`، `-gcflags` و `-mod`) معمولاً قبل از Package نوشته می‌شوند.
- در `go run`، آرگومان‌های برنامه بعد از Package می‌آیند: `go run . -port 8080`.
- در `go test`، برای پرچم‌هایی که باید مستقیم به Test Binary برسند از `-args` استفاده کنید.

## دستورات کمکی

| دستور | کاربرد |
| --- | --- |
| `go help` | لیست دستورها و موضوع‌ها |
| `go help <command>` | راهنمای یک دستور (مثلاً `go help testflag`) |
| `go version` | نمایش نسخهٔ Go و معماری |
| `go env` | نمایش تنظیمات محیطی Go |
| `go env -w KEY=VALUE` | ذخیرهٔ تنظیم در محیط کاربر |
| `go list ./...` | لیست پکیج‌های ماژول |
| `go list -m all` | لیست ماژول‌ها و نسخه‌ها |
| `go clean -cache` | پاک کردن Build Cache |
| `go clean -testcache` | پاک کردن Cache نتایج تست |
| `go doc <pkg>` | مشاهدهٔ مستندات پکیج یا Symbol |

## نکته‌های سریع

- برای توسعهٔ روزمره: `go run .`، `go test ./...` و `go build ./...`.
- قبل از Commit یا Push: `go vet ./...` و تست‌ها را اجرا کنید؛ در این ریپو مستندات ابزارهای Lint در [tools/lint](../tools/lint/README.md) آمده است.
- برای دیدن همهٔ Flagهای هر دستور از `go help <command>` و برای Flagهای تست از `go help testflag` استفاده کنید.
- برای دیدن Patternها و قوانین Package از `go help packages` استفاده کنید.
