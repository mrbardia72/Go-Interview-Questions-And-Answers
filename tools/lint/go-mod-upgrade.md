# ‏go-mod-upgrade

‏`go-mod-upgrade` ابزاری برای به‌روزرسانی تعاملی وابستگی‌های Go است. به‌جای اجرای دستی `go get` برای هر ماژول، این ابزار همهٔ نسخه‌های جدید را نمایش می‌دهد و به شما اجازه می‌دهد آن‌ها را انتخاب و به‌روزرسانی کنید.

- مخزن: https://github.com/oligot/go-mod-upgrade

## چرا استفاده کنیم؟

- به‌روزرسانی تعاملی چندین ماژول در یک زمان.
- نمایش نسخهٔ فعلی و نسخهٔ جدید با رنگ‌بندی نوع Update:
  - ‏Magenta: Major
  - ‏Yellow: Minor
  - ‏Green: Patch
  - ‏Red: Prerelease
- پشتیبانی از Major Versionها با استفاده از API `pkg.go.dev`.
- قابلیت `--list` برای استفاده در CI یا بررسی سریع.

## نصب

```sh
go install github.com/oligot/go-mod-upgrade@latest
```

‏Binaryهای آمادهٔ OSهای مختلف نیز در صفحهٔ Releases موجود است.

## استفاده

```sh
# اجرای تعاملی در ریشهٔ پروژهٔ Go
go-mod-upgrade

# نمایش لیست به‌روزرسانی‌های موجود بدون تعامل
go-mod-upgrade --list

# اعمال همهٔ به‌روزرسانی‌ها بدون تعامل
go-mod-upgrade --force

# فقط نسخه‌های Publish شدهٔ حداقل ۷ روز پیش را در نظر بگیر
go-mod-upgrade --cooldown 7d

# نادیده گرفتن Major Versionها
go-mod-upgrade --no-major

# نادیده گرفتن ماژول‌های خاص با Regex
go-mod-upgrade --ignore 'github.com/foobar/.*'

# صفحه‌بندی و Verbose
go-mod-upgrade --pagesize 20 --verbose
```

## گزینه‌های مهم

- ‏`--list` / `-l`: نمایش لیست بدون تعامل (مناسب CI/CD).
- ‏`--force` / `-f`: اعمال همهٔ به‌روزرسانی‌ها در حالت Non-interactive.
- ‏`--cooldown` / `-c`: فقط نسخه‌هایی که حداقل این مدت از انتشارشان گذشته در نظر گرفته شوند (مثل `7d`، `12h`، `30m`).
- ‏`--no-major`: غیرفعال کردن بررسی Major Versionها.
- ‏`--ignore` / `-i`: نادیده گرفتن ماژول‌های منطبق با Regex.
- ‏`--pagesize` / `-p`: تعداد آیتم‌های هر صفحه.
- ‏`--verbose` / `-v`: خروجی بیشتر.
- ‏`--hook`: اجرای Hook برای هر ماژول به‌روزرسانی‌شده.
- ‏`--no-cache`: نادیده گرفتن Cache دیسک برای بررسی Major Versionها.

‏Cache بررسی Major Versionها به‌مدت ۲۴ ساعت در `os.UserCacheDir()/go-mod-upgrade` ذخیره می‌شود. با `GOMODUPGRADE_CACHE_DIR` می‌توانید مسیر Cache را تغییر دهید.

## نکته‌ها

- قبل از اجرا مطمئن شوید Working Tree گیت تمیز است تا بعد از به‌روزرسانی بتوانید تغییرات `go.mod` و `go.sum` را راحت بررسی یا Revert کنید.
- بعد از به‌روزرسانی، حتماً تست‌ها را اجرا کنید:

  ```sh
  go test ./...
  ```

- ‏`--cooldown` به شما کمک می‌کند نسخه‌های تازه‌منتشرشده را بلافاصله استفاده نکنید؛ اما تضمین امنیتی کامل نیست (زمان Tag در VCS ملاک است).
- گزینه‌های جایگزین خود Go:

  ```sh
  go list -u -m all
  go get -u ./...
  go get module@latest
  ```
