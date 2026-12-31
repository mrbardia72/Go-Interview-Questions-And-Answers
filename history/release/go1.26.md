# ‏Go 1.26

- تاریخ انتشار: فوریه 2026
- ‏Release Notes رسمی: https://go.dev/doc/go1.26

## خلاصه سریع

- ‏`new` حالا می‌تواند یک Expression به‌عنوان مقدار اولیه بگیرد (مفید برای Pointer Fieldهای Optional).
- ‏Green Tea GC به‌صورت پیش‌فرض فعال شد.
- ‏`go fix` بازنویسی شد و خانهٔ Modernizerهای Go شد.
- پکیج جدید `crypto/hpke` برای HPKE.
- ‏Profile آزمایشی `goroutineleak` برای پیدا کردن Goroutine Leakها.
- ‏`errors.AsType` جنریک اضافه شد.

## تغییرات زبان

- تابع داخلی `new` اکنون می‌تواند یک Expression بگیرد و مقدار اولیهٔ متغیر را مشخص کند:

  ```go
  type Person struct {
      Name string
      Age  *int
  }

  p := Person{
      Name: "Ali",
      Age:  new(42), // *int با مقدار 42
  }
  ```

  این قابلیت برای پکیج‌هایی مانند `encoding/json` و protobuf که مقدار Optional را با Pointer نمایش می‌دهند کاربردی است.

- یک نوع جنریک می‌تواند در Type Parameter List خودش به خودش ارجاع دهد:

  ```go
  type Adder[A Adder[A]] interface {
      Add(A) A
  }
  ```

## ابزارها

- ‏`go fix` کاملاً بازنویسی شد و اکنون میزبان Modernizerهای Go است: ده‌ها Fixer برای استفاده از قابلیت‌های جدید زبان و کتابخانه، به‌همراه یک Inliner سطح سورس با Directive `//go:fix inline`. این ابزار روی همان Analysis Framework دستور `go vet` ساخته شده و Fixerهای قدیمی و منسوخ حذف شدند.
- ‏`go mod init` اکنون نسخهٔ `go` پایین‌تری در `go.mod` می‌نویسد: Toolchain نسخهٔ `1.N.X` مقدار `go 1.(N-1).0` و نسخه‌های Pre-release مقدار `go 1.(N-2).0` را ایجاد می‌کنند. برای کنترل بیشتر می‌توان از `go get go@version` استفاده کرد.
- ‏`cmd/doc` و `go tool doc` حذف شدند؛ به‌جای آن‌ها از `go doc` استفاده کنید.
- ‏Web UI ابزار `pprof` (با Flag `-http`) حالا به‌صورت پیش‌فرض Flame Graph را نشان می‌دهد؛ Graph View در منوی `View -> Graph` یا مسیر `/ui/graph` در دسترس است.

## ‏Runtime و Garbage Collector

- ‏**Green Tea GC** که در Go 1.25 آزمایشی بود، اکنون به‌صورت پیش‌فرض فعال است. این طراحی Marking و Scanning آبجکت‌های کوچک را بهتر می‌کند و انتظار می‌رود سربار GC در برنامه‌های واقعی ۱۰ تا ۴۰ درصد کاهش پیدا کند. روی CPUهای جدید amd64 (Intel Ice Lake یا AMD Zen 4 به بعد) از دستورات Vector هم برای Scanning استفاده می‌شود. برای غیرفعال کردن: `GOEXPERIMENT=nogreenteagc` (قرار است در Go 1.27 حذف شود).
- سربار پیش‌فرض فراخوانی‌های cgo حدود ۳۰ درصد کاهش یافته است.
- روی پلتفرم‌های 64-bit، آدرس پایهٔ Heap در زمان راه‌اندازی تصادفی می‌شود (بهبود امنیت؛ غیرفعال‌سازی با `GOEXPERIMENT=norandomizedheapbase64`).
- ‏**Goroutine Leak Profile (آزمایشی):** با `GOEXPERIMENT=goroutineleakprofile` پروفایل جدید `goroutineleak` در `runtime/pprof` و Endpoint `/debug/pprof/goroutineleak` در `net/http/pprof` فعال می‌شود. این پروفایل با کمک GC، Goroutineهایی را که روی یک Primitive همزمانی (Channel، Mutex، Cond و ...) برای همیشه Block شده‌اند تشخیص می‌دهد. هدف این است که در Go 1.27 به‌صورت پیش‌فرض فعال شود.

## کامپایلر و لینکر

- کامپایلر در موارد بیشتری می‌تواند Backing Store مربوط به Sliceها را روی Stack تخصیص دهد.
- روی `windows/arm64` لینکر از Internal Linking برای برنامه‌های cgo پشتیبانی می‌کند (`-ldflags=-linkmode=internal`).
- تغییرات جزئی در ساختار فایل‌های اجرایی (ELF/Mach-O) اعمال شده که روی اجرای برنامه‌ها اثر ندارد ولی ممکن است ابزارهای تحلیل Executableها را تحت تأثیر قرار دهد.

## کتابخانه استاندارد

### پکیج‌های جدید

- ‏`crypto/hpke` — پیاده‌سازی Hybrid Public Key Encryption (HPKE) طبق RFC 9180، شامل پشتیبانی از Post-Quantum Hybrid KEMها.
- ‏`simd/archsimd` (آزمایشی، با `GOEXPERIMENT=simd`) — دسترسی به عملیات SIMD اختصاصی معماری؛ فعلاً روی amd64 و برای Vectorهای 128، 256 و 512 بیتی.
- ‏`runtime/secret` (آزمایشی، با `GOEXPERIMENT=runtimesecret`) — پاک‌سازی امن مقادیر موقت (Registerها، Stack و Allocationهای Heap) در کدهای مرتبط با اطلاعات حساس؛ فعلاً روی Linux amd64 و arm64.

### تغییرات مهم

- ‏`errors.AsType` — نسخهٔ جنریک و Type-Safe تابع `errors.As`.
- ‏`bytes.Buffer.Peek` — برگرداندن n بایت بعدی بدون جلو بردن Buffer.
- ‏`io.ReadAll` — حدوداً دو برابر سریع‌تر و با حدود نصف حافظهٔ میانی کمتر.
- ‏`log/slog.NewMultiHandler` — Handlerای که چند Handler را با هم صدا می‌زند.
- ‏`net/http`:
  - فیلد `HTTP2Config.StrictMaxConcurrentRequests`.
  - متد `Transport.NewClientConn` برای مدیریت اتصال.
  - ‏Cookieهای تنظیم‌شده بر اساس Host درخواست.
  - ‏Redirectهای Trailing Slash در `ServeMux` حالا از وضعیت ۳۰۷ به‌جای ۳۰۱ استفاده می‌کنند.
  - ‏`ReverseProxy.Director` منسوخ شد؛ به‌جای آن از `ReverseProxy.Rewrite` استفاده کنید.
  - ‏`httptest.Server.Client` درخواست‌های `example.com` و Subdomainهایش را به Server تست هدایت می‌کند.
- ‏`crypto/tls`: Key Exchangeهای Post-Quantum هیبریدی `SecP256r1MLKEM768` و `SecP384r1MLKEM1024` به‌صورت پیش‌فرض فعال شدند. عملیات ML-KEM حدود ۱۸ درصد سریع‌تر شده است.
- ‏`crypto/rsa`: تابع جدید `EncryptOAEPWithOptions`؛ همچنین رمزنگاری PKCS #1 v1.5 منسوخ (Deprecated) اعلام شد.
- بسیاری از توابع `crypto/...` پارامتر `random` را دیگر نادیده می‌گیرند و همیشه از منبع امن استفاده می‌کنند؛ برای تست‌های قطعی از `testing/cryptotest.SetGlobalRandom` استفاده کنید (`GODEBUG=cryptocustomrand=1` رفتار قبلی را موقتاً برمی‌گرداند).
- ‏`crypto/sha3`: Zero Value از `SHA3` حالا یک نمونهٔ قابل استفاده از SHA3-256 و Zero Value از `SHAKE` یک SHAKE256 قابل استفاده است.
- ‏`crypto/x509`: متدهای `String` برای `ExtKeyUsage` و `KeyUsage`، متد `ExtKeyUsage.OID` و تابع `OIDFromASN1OID`.
- ‏`os/signal.NotifyContext` حالا Context را با `CancelCauseFunc` و Error مربوط به Signal لغو می‌کند.
- ‏`os.Process.WithHandle` برای دسترسی به Process Handle داخلی (pidfd در Linux 5.4+ یا Handle در Windows).
- ‏`net/url.Parse` آدرس‌های دارای Colon در Host (مثل `http://::1/` یا `http://localhost:80:80/`) را رد می‌کند؛ `GODEBUG=urlstrictcolons=0` رفتار قبلی را برمی‌گرداند.
- ‏`image/jpeg`: Encoder و Decoder با پیاده‌سازی جدیدتر، سریع‌تر و دقیق‌تر جایگزین شدند؛ خروجی بیت‌به‌بیت ممکن است تغییر کند.
- ‏`reflect`: متدهای Iterator جدید شامل `Type.Fields`، `Type.Methods`، `Type.Ins`، `Type.Outs`، `Value.Fields` و `Value.Methods`.
- ‏`testing`: متدهای `T.ArtifactDir`، `B.ArtifactDir` و `F.ArtifactDir` برای ذخیرهٔ خروجی تست‌ها؛ همراه با Flag `-artifacts` در `go test`. همچنین `B.Loop` دیگر جلوی Inlining بدنهٔ Loop را نمی‌گیرد.
- ‏`go/ast.ParseDirective` برای Parse کردن Directive Comments؛ فیلد `BasicLit.ValueEnd`.
- ‏`runtime/metrics`: متریک‌های جدید Scheduler (تعداد Goroutineها در حالت‌های مختلف، تعداد Threadها و تعداد کل Goroutineهای ایجادشده).
- ‏`fmt.Errorf("x")` برای رشته‌های بدون Format، Allocation کمتری دارد.

## ‏Ports

- ‏Go 1.26 آخرین نسخه‌ای است که روی macOS 12 Monterey اجرا می‌شود؛ Go 1.27 حداقل macOS 13 Ventura را می‌خواهد.
- پورت `windows/arm` (پیش‌تر اعلام شده بود) حذف شد.
- پورت `freebsd/riscv64` به‌عنوان Broken علامت خورد.
- پورت `linux/riscv64` حالا از Race Detector پشتیبانی می‌کند.
- پورت `s390x` حالا آرگومان‌ها و نتایج توابع را از طریق Registerها پاس می‌دهد.
- ‏Go 1.26 آخرین نسخه با پشتیبانی از ABI قدیمی ELFv1 روی `linux/ppc64` است؛ Go 1.27 به ELFv2 می‌رود.
- ‏WebAssembly: دستورات Sign-Extension و Saturating Floating-Point Conversion همیشه استفاده می‌شوند و Runtime حافظهٔ Heap را در تکه‌های کوچک‌تری مدیریت می‌کند که برای Heapهای کوچک‌تر (کمتر از حدود 16 MiB) مصرف حافظه را به‌طور قابل‌توجهی کم می‌کند.
