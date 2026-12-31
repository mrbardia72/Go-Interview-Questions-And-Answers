# ‏Go 1.27

- تاریخ انتشار: آگوست 2026
- ‏Release Notes رسمی: https://go.dev/doc/go1.27

## خلاصه سریع

- **متدهای جنریک** به زبان اضافه شدند.
- پکیج‌های جدید `encoding/json/v2` و `encoding/json/jsontext`.
- پکیج جدید `crypto/mldsa` برای امضای Post-Quantum (ML-DSA / FIPS 204).
- ‏Goroutine Leak Profile از حالت آزمایشی خارج شد و به‌صورت عمومی در دسترس است.
- تخصیص حافظه برای آبجکت‌های کوچک سریع‌تر شد.
- پکیج جدید `uuid`.

## تغییرات زبان

- **متدهای جنریک (Generic Methods):** یک متد می‌تواند Type Parameterهای مخصوص خودش را تعریف کند:

  ```go
  type Box[T any] struct{ v T }

  func (b *Box[T]) Map[U any](f func(T) U) *Box[U] {
      return &Box[U]{v: f(b.v)}
  }
  ```

  البته متدهای Interfaceها نمی‌توانند Type Parameter داشته باشند و متدهای جنریک نمی‌توانند متد Interface را پیاده‌سازی کنند. برای نمونه، `math/rand/v2` حالا متد جنریک `(*Rand).N[Int intType](Int) Int` دارد.

- کلید (Key) در Struct Literal می‌تواند هر Field Selector معتبری برای آن Struct باشد، نه فقط نام یک Field سطح بالا.
- ‏Type Inference برای Function Typeها در همهٔ Contextهایی که یک تابع جنریک به متغیری از جنس Function Type معتبر Assign یا Convert می‌شود تعمیم پیدا کرده است.

## ابزارها

- ‏Response File (`@file`) برای ابزارهای `compile`، `link`، `asm`، `cgo`، `cover` و `pack` پشتیبانی می‌شود؛ فرمت آن با GCC سازگار است.
- ‏`go` command:
  - پشتیبانی از System Version Control `bzr` حذف شد.
  - اگر یک تنظیم `GODEBUG` حذف‌شده (مثل `asynctimerchan`) در `go.mod` یا `//go:debug` تنظیم شده باشد، `go` آن را فقط در صورتی می‌پذیرد که مقدارش برابر مقدار پیش‌فرض نهایی باشد؛ در غیر این صورت Build خطا می‌دهد.
  - ‏`go test` به‌صورت پیش‌فرض تحلیل `stdversion` را اجرا می‌کند که استفاده از Symbolهای جدیدتر از نسخهٔ `go.mod` فایل را گزارش می‌دهد.
  - ‏`go test -json` فیلد جدید `OutputType` را به خط‌های `"Action":"output"` اضافه می‌کند.
  - ‏`go doc` حالا Syntax‌های `package@version` و Flag `-ex` (نمایش Exampleها) را پشتیبانی می‌کند.
  - ‏`go fix` چند Modernizer جدید دارد: `atomictypes`، `embedlit`، `slicesbackward` و `unsafefuncs`. تحلیل‌گر `fmtappendf` حذف و `waitgroup` به `waitgroupgo` تغییر نام داد.
  - برای ماژول‌هایی با `go 1.27` یا بالاتر، `go mod tidy` بلوک‌های تکراری `require` را در `go.mod` ادغام می‌کند (در نهایت حداکثر دو بلوک: Direct و Indirect).
- ‏`gofmt`: الگوریتم تصمیم‌گیری برای Alignment ستون‌ها اصلاح شد تا وابسته به معماری CPU نباشد؛ ممکن است روی برخی فایل‌ها تغییرات Whitespace جزئی اعمال کند.
- ‏`vet`: تحلیل‌گر `printf` حالا مواردی مانند `fmt.Errorf("...: %w", p)` که در آن `p` از نوع Pointer به یک Error Type است را گزارش می‌کند (معمولاً یک باگ Latent است).
- ‏`go tool trace -http`: اگر فقط پورت داده شود (مثل `-http=:6060`)، فقط به localhost گوش می‌دهد؛ برای همهٔ آدرس‌ها باید آدرس را صریح بدهید (مثل `-http=0.0.0.0:6060`).

## ‏Runtime

- ‏Traceback برنامه‌هایی که `go` Directive آن‌ها 1.27 یا بالاتر است، حالا برچسب‌های Goroutine (Goroutine Labels از `runtime/pprof`) را در خط Header نمایش می‌دهد؛ با `GODEBUG=tracebacklabels=0` قابل غیرفعال‌سازی است.
- تنظیم `asynctimerchan` (از Go 1.23) به‌طور دائم حذف شد؛ Channelهای پکیج `time` همیشه Unbuffered (همزمان) هستند.
- **تخصیص حافظهٔ سریع‌تر:** کامپایلر برای Allocationهای کوچک (کمتر از ۸۰ بایت) توابع تخصصی بر اساس Size تولید می‌کند و هزینهٔ آن‌ها را تا ۳۰ درصد کاهش می‌دهد. بهبود کلی در برنامه‌های Allocation-heavy حدود ۱ درصد است و حجم Binary حدود ۶۰ کیلوبایت بیشتر می‌شود. برای غیرفعال‌سازی: `GOEXPERIMENT=nosizespecializedmalloc` (قرار است در Go 1.28 حذف شود).
- ‏**Goroutine Leak Profile:** پروفایل `goroutineleak` که در Go 1.26 آزمایشی بود، حالا به‌صورت عمومی در `runtime/pprof` و Endpoint `/debug/pprof/goroutineleak` در `net/http/pprof` در دسترس است. تنظیم `GOEXPERIMENT=goroutineleakprofile` حذف شد.
- کامپایلر: نام فایل نسبی در Directiveهای `//line` یا `/*line*/` نسبت به پوشهٔ همان فایل حل می‌شود؛ نام Symbolهای Function Literalها ساده‌تر و مستقل از Inlining می‌شود و ممکن است چند نمونه از یک Closure در Binary کد مشترک داشته باشند.
- لینکر: روی macOS گزینه‌های `-macos` و `-macsdk` برای مشخص کردن نسخهٔ OS و SDK در `LC_BUILD_VERSION` پذیرفته می‌شود.

## کتابخانه استاندارد

### پکیج‌های جدید

- ‏`encoding/json/v2` و `encoding/json/jsontext` — بازبینی اساسی `encoding/json`. پکیج v2 توابع `Marshal`، `MarshalWrite`، `MarshalEncode`، `Unmarshal`، `UnmarshalRead` و `UnmarshalDecode` را با `Options`های Variadic ارائه می‌دهد و `jsontext` پردازش سطح پایین‌تر JSON را با `Encoder`/`Decoder` و `Token`/`Value` فراهم می‌کند.
  - پکیج قدیمی `encoding/json` حالا از پیاده‌سازی v2 استفاده می‌کند؛ رفتار حفظ شده ولی متن Errorها ممکن است فرق کند. API نسخهٔ ۱ همچنان پشتیبانی می‌شود.
  - پیش‌فرض‌های v2 سخت‌گیرانه‌تر و Interoperableتر هستند: UTF-8 نامعتبر و نام‌های تکراری در یک JSON Object رد می‌شوند.
  - ‏Unmarshal به‌طور قابل‌توجهی سریع‌تر شده است. برای برگشت به پیاده‌سازی قدیمی: `GOEXPERIMENT=nojsonv2`.
  - تغییرات نسبت به نسخهٔ آزمایشی: گزینهٔ Tag `inline` به `embed` تغییر نام داد؛ گزینه‌های `format` و `unknown` و `DiscardUnknownMembers` و `SkipFunc` حذف شدند؛ رفتار گزینهٔ `string` و `MatchCaseInsensitiveNames` به‌روزرسانی شد.
- ‏`crypto/mldsa` — پیاده‌سازی الگوریتم امضای Post-Quantum ML-DSA مطابق FIPS 204. همچنین `crypto/x509` از کلیدها و امضاهای ML-DSA پشتیبانی می‌کند و `crypto/tls` در TLS 1.3 از `MLDSA44`، `MLDSA65` و `MLDSA87` پشتیبانی می‌کند.
- ‏`uuid` — برای تولید و Parse کردن UUIDها.
- ‏`simd` (آزمایشی، با `GOEXPERIMENT=simd`) — API قابل حمل و مستقل از اندازهٔ Vector که روی همهٔ معماری‌ها در دسترس است. پکیج `simd/archsimd` هم به‌روزرسانی شد: پشتیبانی از Arm64 Neon 128-bit، WebAssembly 128-bit و بازبینی API روی amd64.

### تغییرات مهم

- ‏`strings.CutLast` و `bytes.CutLast` — برش رشته/بایت‌ها حول آخرین Occurrence یک جداکننده.
- ‏`compress/flate` — سرعت Compression بهبود یافته؛ خروجی Encoder ممکن است با Go 1.26 متفاوت باشد (پکیج‌هایی مانند `compress/gzip`، `archive/zip`، `compress/zlib` و `image/png` نیز از آن استفاده می‌کنند).
- ‏`crypto`: مقدار Hash جدید `MLDSAMu` اضافه شد.
- ‏`crypto/ecdsa`: متد `PrivateKey.Sign` در صورت غیر-nil بودن `SignerOpts` طول Hash را بررسی می‌کند.
- ‏`crypto/tls`:
  - پشتیبانی از Key Exchange با `MLKEM1024` (با اضافه کردن به `Config.CurvePreferences`).
  - فیلد `ConnectionState.LocalCertificate` شامل زنجیرهٔ گواهی ارائه‌شده به طرف مقابل.
  - فیلد `QUICConfig.ClientHelloInfoConn`.
  - ‏`Config.Rand` منسوخ شد؛ برای تست قطعی از `testing/cryptotest.SetGlobalRandom` استفاده کنید.
  - حذف دائمی `GODEBUG`های `tlsunsafeekm`، `tlsrsakex`، `tls3des`، `tls10server` و `x509keypairleaf`.
- ‏`crypto/x509`:
  - فیلدهای `RawSignatureAlgorithm` در `Certificate`، `CertificateRequest` و `RevocationList`.
  - ‏`SystemCertPool` روی Windows و Darwin حالا `SSL_CERT_FILE` و `SSL_CERT_DIR` را رعایت می‌کند.
  - ‏`crypto/x509/pkix`: `RDNSequence.String` مقادیر رشته‌ای را حتی با OID ناشناخته به‌صورت رشته نمایش می‌دهد.
- ‏`database/sql.ConvertAssign` برای Driverها؛ Interface جدید `driver.RowsColumnScanner` برای Scan مستقیم.
- ‏`database/sql/driver`: پیاده‌سازی `RowsColumnScanner` توسط Driverها.
- ‏`go/constant.StringLen`، `go/scanner.Scanner.End`، `go/token.File.String`.
- ‏`go/types`: نوع‌های `Hasher` و `HasherIgnoreTags`؛ حذف دائمی `GODEBUG=gotypesalias`.
- ‏`hash/maphash`: Interface `Hasher` و نوع `ComparableHasher`.
- ‏`math/big`: متد `Int.Divide` با حالت‌های گرد کردن `Trunc`، `Floor`، `Round` و `Ceil`.
- ‏`math/rand/v2`: متد جنریک `Rand.N` هم‌ارز تابع سطح بالای `N`.
- ‏`net`: متدهای Read در `UnixConn` در صورت EOF، مستقیماً `io.EOF` برمی‌گردانند.
- ‏`net/http`:
  - پشتیبانی از سیگنال‌های اولویت HTTP/2 طبق RFC 9218 (با `Server.DisableClientPriority` می‌توان رفتار Round-Robin قبلی را برگرداند).
  - فیلد `Server.MaxHeaderValueCount`.
  - بدنهٔ HTTP/1 (`Response.Body`) هنگام Close، محتوای خوانده‌نشده را تا یک حد محافظه‌کارانه Drain می‌کند تا اتصال بهتر Reuse شود.
  - پشتیبانی از مذاکرهٔ ALPN روی `net.Conn`های سفارشی که متد `ConnectionState() tls.ConnectionState` دارند.
  - ‏`httptest.NewTestServer` برای ساخت Server با شبکهٔ Fake درون‌حافظه‌ای برای `testing/synctest`.
- ‏`net/url`: متدهای `URL.Clone` و `Values.Clone`.
- ‏`runtime/secret`: Goroutineهایی که در Secret Mode ساخته می‌شوند هم در همان حالت اجرا می‌شوند.
- ‏`testing/synctest.Sleep` — ترکیب `time.Sleep` و `synctest.Wait`.
- ‏`unicode`: پکیج و پشتیبانی سیستم از Unicode 15 به Unicode 17 ارتقا یافت.
- ‏`syscall` روی Plan 9 نوع `Errno` تعریف شد.
- ‏`crypto/x509` و `crypto/tls` (موارد بالا) و سایر تغییرات جزئی مانند بهبود `bytes`/`strings` پوشش داده شد.

## ‏Ports

- ‏Go 1.27 حداقل macOS 13 Ventura را نیاز دارد.
- پورت `linux/ppc64` (Big-Endian) از ABI جدید ELFv2 استفاده می‌کند؛ Cgo، PIE و External Linking روی آن پشتیبانی می‌شوند.
