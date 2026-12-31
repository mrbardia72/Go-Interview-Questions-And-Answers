# ساختار پروژه و ماژول‌های Go

ساختار درست پروژه به خوانایی، تست‌پذیری و مقیاس‌پذیری کمک می‌کند. Go یک «چیدمان رسمی واحد» تحمیل نمی‌کند، اما چند قرارداد رایج و مستندات رسمی برای Organizing Modules وجود دارد.

## چیدمان پیشنهادی

```text
myapp/
├── cmd/
│   ├── api/
│   │   └── main.go        # فقط Composition Root و راه‌اندازی
│   └── worker/
│       └── main.go
├── internal/
│   ├── app/               # Wiring و Application Setup
│   ├── user/              # Feature/Package مرتبط با User
│   │   ├── handler.go
│   │   ├── service.go
│   │   ├── repository.go
│   │   └── service_test.go
│   └── platform/          # زیرساخت مشترک (database, config, logging)
├── api/                   # OpenAPI/Protobuf/سند API
├── configs/               # فایل‌های Config نمونه
├── migrations/            # Migrationهای دیتابیس
├── scripts/               # اسکریپت‌های کمک توسعه
├── test/                  # Testهای Integration یا داده‌های تست
├── go.mod
├── go.sum
├── Makefile
└── README.md
```

## اصول مهم

- ‏**`main` نازک باشد**: در `cmd/.../main.go` فقط Dependencyها را بسازید، Wiring کنید و Server/Worker را اجرا کنید. منطق کسب‌وکار در `internal/` باشد.
- ‏**`internal/`**: کدی که فقط داخل ماژول باید قابل استفاده باشد را در `internal/` قرار دهید؛ Go دسترسی پکیج‌های خارجی به آن را محدود می‌کند.
- ‏**`pkg/`**: فقط اگر می‌خواهید کدی را برای استفادهٔ پروژه‌های دیگر Export کنید. اکثر پروژه‌ها نیازی به `pkg/` ندارند.
- ‏**Package بر اساس Feature**: پکیج‌های `user` و `order` بهتر از پکیج‌های `handlers`، `services` و `models` هستند؛ کد مرتبط به هم کنار هم می‌ماند و وابستگی‌ها واضح‌ترند.
- از پکیج‌های `common`، `utils` و `helpers` به‌عنوان زباله‌دان پرهیز کنید؛ هر پکیج باید مسئولیت روشنی داشته باشد.
- از Import Cycle پرهیز کنید؛ اگر دو پکیج به هم وابسته شدند، Interface را در پکیج Consumer تعریف کنید یا پکیج را بشکنید.

## ماژول و وابستگی‌ها

```sh
go mod init example.com/myapp
go mod tidy
```

- ‏Module Path معمولاً همان مسیر Repository است (`github.com/you/project`).
- برای به‌روزرسانی وابستگی‌ها و مدیریت `go.mod` به [go mod](../../go-command-handbook/go-mod.md) مراجعه کنید.
- نسخهٔ Go را در `go.mod` قابل‌فهم نگه دارید؛ از `toolchain` برای مشخص کردن نسخهٔ دقیق می‌توانید استفاده کنید.

## ‏Monorepo و Workspace

اگر چند ماژول در یک Repository دارید (مثلاً `service` و `shared`)، می‌توانید از Go Workspace استفاده کنید:

```sh
go work init ./service ./shared
go work use ./service ./shared
```

```text
workspace/
├── go.work
├── service/
│   ├── go.mod
│   └── main.go
└── shared/
    ├── go.mod
    └── shared.go
```

- ‏`go.work` برای توسعهٔ محلی چند ماژول مفید است؛ آن را به‌عنوان انتخاب توسعهٔ لوکال در نظر بگیرید و در CI رفتار ماژول‌ها را جداگانه تست کنید.
- جایگزین: استفاده از `replace` در `go.mod`، ولی `go.work` مدیریت ساده‌تر و کم‌دردسرتری دارد.

## ‏Config و Dependencyها

- ‏Config را از Environment Variable بخوانید (یا فایل Config + Override با Env). `os.LookupEnv` ساده و کافی است؛ برای پروژه‌های بزرگ‌تر `viper` یا `envconfig` را بررسی کنید.
- ‏Dependencyها را در `main` بسازید و به لایه‌های پایین‌تر تزریق کنید (Constructor Injection). از Global Singleton و `init()` سنگین پرهیز کنید.
- ‏Logging را با `log/slog` و در لایهٔ Application تنظیم کنید.
- ‏Graceful Shutdown را در `main` مدیریت کنید (جزئیات در [net/http](../stdlib/net-http.md)).

## تست، CI و مستندات

- تست‌ها را کنار کد (`user_test.go`) قرار دهید و برای تست‌های Integration از پوشهٔ `test/` استفاده کنید.
- یک `Makefile` یا Taskfile برای دستورهای پرتکرار داشته باشید:

  ```makefile
  test:
  	go test -race -count=1 ./...

  lint:
  	go vet ./...
  	golangci-lint run ./...
  ```

- ‏CI را در `.github/workflows` (یا GitLab CI) تنظیم کنید: Build، Lint، Test، Race، Security و Coverage.
- یک `README.md` با راهنمای Setup، اجرا، تست و Architecture Branchs بنویسید.
- در صورت استفاده از Docker، از Multi-stage Build با Image کوچک (مثلاً `distroless` یا `alpine`) استفاده کنید.

## اشتباهات رایج

- گذاشتن منطق کسب‌وکار در `main.go` و `cmd/`.
- ساخت پوشه‌های `utils` و `common` بدون مرز مشخص.
- ‏Deep Nesting بیش از حد و پکیج‌های ریز بی‌دلیل (Package اتمیک‌های الکی).
- ‏Import Cycle با تعریف Interface در پکیج پیاده‌سازی به‌جای پکیج مصرف‌کننده.
- ‏Commit کردن فایل‌های Generated بدون توضیح (مثل Protobuf یا مایگریشن).
- استفادهٔ نادرست از `pkg/` و Export کردن کدهای داخلی.

## تمرین

1. یک پروژهٔ CLI با ساختار `cmd/`، `internal/` و `go.mod` بسازید.
2. یک پکیج `user` با `service`، `repository` (Interface) و `handler` طراحی کنید.
3. یک Workspace با دو ماژول `app` و `shared` بسازید و `go work` را تست کنید.
4. یک `Makefile` برای `build`، `test`، `lint` بنویسید.
5. یک Dockerfile چندمرحله‌ای برای Binary Go بنویسید و Image نهایی را کوچک کنید.

## منابع رسمی

- ‏https://go.dev/doc/modules/layout
- ‏https://go.dev/doc/modules/managing-dependencies
- ‏https://go.dev/doc/modules/developing
- ‏https://go.dev/doc/tutorial/workspaces
- ‏https://go.dev/doc/modules/version-numbers
- ‏https://github.com/golang-standards/project-layout (غیررسمی؛ فقط به‌عنوان مرجع رایج)
