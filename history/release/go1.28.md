# ‏Go 1.28 (پیش‌نویس)

> **توجه:** Go 1.28 هنوز منتشر نشده است. این خلاصه بر اساس پیش‌نویس Release Notes در دسامبر 2026 است و ممکن است تغییر کند. انتشار مورد انتظار: فوریه 2027.

- ‏Release Notes رسمی: https://go.dev/doc/go1.28

## خلاصه سریع

- حذف Type در Composite Literalها وقتی از Context قابل استنتاج است.
- ‏Build حدود ۲۰ درصد سریع‌تر و فایل‌های Object حدود ۲۰ درصد کوچک‌تر.
- پکیج‌های `simd` و `simd/archsimd` به کتابخانه استاندارد اضافه شدند (با `GOEXPERIMENT=nosimdstable` قابل غیرفعال‌سازی).
- نوع جدید `sync.Counter` برای شمارنده‌های پرتغییر Concurrent.
- پروفایل جدید `procmem` برای نمایش دقیق‌تر مصرف حافظهٔ Process.
- بازنویسی Connection Pool در `net/http.Transport`.
- افزودن بررسی Revocation گواهی TLS و پیشرفت‌های Post-Quantum (ML-DSA-44 برای `sum.golang.org`).

## تغییرات زبان

- حذف Type در Composite Literal وقتی از Context قابل استنتاج باشد:

  ```go
  type Point struct{ X, Y float64 }

  var origin Point  = {}      // Point{}
  var ptr    *Point = {1, 2}  // &Point{1, 2}
  ```

  قبلاً این کار فقط داخل Array، Slice یا Map Literal مجاز بود.

- تبدیل مقدار صحیح به `string` فقط زمانی معتبر است که `x` نوع پایهٔ `byte` یا `rune` داشته باشد یا یک Untyped Rune Constant باشد:

  ```go
  string('a') // "a"
  string(97)  // در Go 1.28 نامعتبر است
  ```

  این محدودیت برای فایل‌هایی با Language Version `go 1.28` یا بالاتر اعمال می‌شود و همان بررسی قدیمی `vet` را به سطح زبان می‌آورد. ابزار `go fix` تحلیل‌گر `stringintconv` را برای مهاجرت دارد.

- اعلام Generic Type Alias حالا حداقل Language Version `go 1.24` می‌خواهد (این باگ در نسخه‌های قبل وجود داشت).

## ابزارها

- **سرعت Build:** با تکنیک Early Export در کامپایلر (نوشتن Export Data بلافاصله بعد از Type Check و بیدار کردن Compile بعدی بدون انتظار برای Object Code) و کاهش کار Compile جنریک‌ها و تولید Object Fileهای حدود ۲۰ درصد کوچک‌تر، Buildها به‌طور معمول حدود ۲۰ درصد سریع‌تر می‌شوند.
- ‏`GOFIPS140=certified` حالا نسخهٔ v1.26.0 از FIPS 140-3 Go Cryptographic Module را انتخاب می‌کند (دارای CMVP Certificate #5581).
- ‏`GOAMD64` مقدار جدید `local` را می‌پذیرد که بالاترین Microarchitecture Level پشتیبانی‌شده توسط CPU محلی را انتخاب می‌کند.
- هنگام بررسی امضای `sum.golang.org`، علاوه بر Ed25519 امضای ML-DSA-44 هم الزامی می‌شود؛ برای برگشت به رفتار قبلی می‌توان `GOSUMDB` را به‌صورت صریح روی کلید قدیمی تنظیم کرد.
- ‏`go` command حالا وقتی Build Cache بر اساس رشد حجم پر شود، سریع‌تر آن را Trim می‌کند (حذف Entryهایی که دوباره استفاده نشده‌اند)؛ روی Linux تشخیص تقریبی پر بودن دیسک هم انجام می‌شود. غیرفعال‌سازی: `GOEXPERIMENT=notrimbuildcache`.
- بردن Flag `-h` یا `-help` به Subcommandهای `go` حالا Flagها و توضیحاتشان را چاپ می‌کند.
- **حالت Build محدود:** متغیر محیطی جدید `GORESTRICTEDBUILD=1` دستورهای `go build`، `go install`، `go list`، `go vet`، `go fix` و `go test -c` را در حالتی اجرا می‌کند که از فراخوانی مستقیم VCS و C Toolchain جلوگیری می‌کند. در این حالت `CGO_ENABLED=0` اجباری است (مگر `CGO_ENABLED=bindings`)، Internal Linking اجبار می‌شود، `-buildvcs=false` است و فایل‌های غیراستاندارد `.syso` رد می‌شوند. این حالت Sandbox کامل نیست و مثلاً `go run`، `go generate` و `go tool` را محدود نمی‌کند.
- ‏**cgo Bindings (آزمایشی):** با `GOEXPERIMENT=cgobindings` و `CGO_ENABLED=bindings` یا `CGO_ENABLED=1`، می‌توان بدون نیاز به C Toolchain در زمان Build Go، به کتابخانه‌های C از پیش کامپایل‌شده متصل شد. بستهٔ `runtime/cgo` هم طوری بازنویسی شده که بدون C Toolchain قابل Build باشد (غیرفعال‌سازی: `GOEXPERIMENT=noruntimecgopurego`).
- ‏**Workspace-defined vet checks (آزمایشی):** با `GOEXPERIMENT=vetfiles`، فایل‌های `go.vet` می‌توانند Analyzerهای دلخواه را تعریف کنند تا `go test` آن‌ها را روی خود پکیج و پکیج‌های Importکننده اجرا کند. این قابلیت برای Go 1.29 برنامه‌ریزی شده است.
- ‏`go doc` و `go fmt` (و `go/format`) دیگر دنباله‌های نقل‌قول ASCII را در Doc Commentها به Smart Quote یونیکد تبدیل نمی‌کنند.
- ‏`go fix` تحلیل‌گرهای جدید دارد: `importcomment`، `reflecttypeassert`، `slicesclip` و `stringintconv`. تحلیل‌گر `omitzero` حذف شد.
- ‏`go vet`:
  - تحلیل‌گر جدید `scannererr` برای بررسی خطاهای `bufio.Scanner` پس از Loop.
  - تحلیل‌گر جدید `sqlrowserr` برای بررسی خطاهای `sql.Rows.Next`.
  - تحلیل‌گر `printf` حالا فرمت کردن Pointer یا Channel با `%d` را برای فایل‌هایی با Go 1.27 یا بالاتر گزارش می‌کند.
- بازطراحی بزرگ Type Export Data: پکیج جدید `go/types/exportdata` برای Encode و Decode پکیج‌های `go/types` اضافه شد؛ فرمت یکپارچهٔ کامپایلر داخلی و ناپایدار می‌شود و `golang.org/x/tools/go/gcexportdata` دیگر نمی‌تواند آن را بخواند. الگوریتم محاسبهٔ Build ID در `go list` تغییر کرده است.
- ‏`test2json` هنگام اجرای یک Command با Exit Code غیرصفر، یک Event از نوع `"output"` هم تولید می‌کند.

## ‏Runtime

- **پروفایل حافظهٔ Process (`procmem`):** پروفایل جدیدی که مصرف حافظهٔ Process را به Go Memory و Non-Go Memory تقسیم می‌کند. از طریق `runtime/pprof.Lookup("procmem")` و `net/http/pprof` در دسترس است. این پروفایل Heap (شامل آبجکت‌های زنده و مرده)، Stackها و Runtime Metadata را همراه با حافظهٔ غیر-Go (بر اساس آمار OS مثل RSS در Linux و Darwin) نشان می‌دهد و Superset پروفایل `inuse_space` است. غیرفعال‌سازی: `GODEBUG=procmemprofile=0`.
- کامپایلر: تبدیل مقداری به Interface Type که شامل `runtime/cgo.Incomplete` است (مثلاً Struct C که تعریف شده ولی پیاده‌سازی نشده) رد می‌شود.
- لینکر: روی macOS و iOS حالا Split DWARF تولید می‌شود و اطلاعات Debug در مسیر `<out>.dSYM/Contents/Resources/DWARF/<out>` قرار می‌گیرد؛ به‌صورت پیش‌فرض برای `-buildmode=c-shared` و `-buildmode=plugin` فعال است. گزینهٔ `-splitdwarf` هم اضافه شده. متد `debug/macho.File.DWARF` Split DWARF را می‌خواند.
- ‏Bootstrap: Go 1.28 به Go 1.26.0 یا بالاتر نیاز دارد.

## کتابخانه استاندارد

### پکیج‌های جدید

- ‏`simd` و `simd/archsimd` — پشتیبانی SIMD (عملیات برداری سخت‌افزاری) روی `amd64`، `arm64`، `wasm` و `wasm32` و شبیه‌سازی‌شده روی سایر پلتفرم‌ها. پکیج `simd` API قابل حمل دارد و با Function Multi-Compilation در زمان اجرا بهترین دستورات CPU میزبان را انتخاب می‌کند؛ پکیج `simd/archsimd` API اختصاصی معماری را فراهم می‌کند. غیرفعال‌سازی: `GOEXPERIMENT=nosimdstable`. APIهای آزمایشی بیشتر (مثل Arm64 SVE و پوشش بیشتر AVX روی amd64) با `GOEXPERIMENT=simd` در دسترس‌اند.
- ‏`go/analysis` — API چارچوب Analysis (همان API پکیج `golang.org/x/tools/go/analysis`) حالا بخشی از کتابخانه استاندارد است.
- ‏`go/types/exportdata` — کدک Export/Decode اطلاعات نوع (`go/types.Package`) با حالت‌های «deep» و «shallow».

### تغییرات مهم

- ‏`sync.Counter` — شمارندهٔ Sharded از `int64`، `uint64` یا `float64` که برای Updateهای مکرر Concurrent بهینه است: `Add` روی Shardهای هر Processor پخش می‌شود و `Value` مجموع Shardها را با هزینه‌ای متناسب با `GOMAXPROCS` برمی‌گرداند. Zero Value آن آمادهٔ استفاده است.
- ‏`crypto/tls`:
  - بررسی Revocation گواهی‌های سرور با UPKI از طریق Cache محلی؛ در صورت Revoked بودن، Handshake با `CertificateVerificationError` که `ErrUPKIRevoked` را Wrap می‌کند شکست می‌خورد. برنامه‌های با `go 1.28` یا بالاتر به‌صورت خودکار Cache کاربر و سیستم را جستجو می‌کنند. `GODEBUG=tlsupki=0` تشخیص خودکار را غیرفعال می‌کند و فیلد جدید `Config.UPKIRevocation` تنظیمات صریح را ممکن می‌کند.
  - ‏Extension `signature_algorithms_cert` دیگر به‌صورت پیش‌فرض ارسال نمی‌شود (پشتیبانی از امضای SHA-1 در گواهی‌ها به‌صورت پیش‌فرض اعلام نمی‌شود)؛ فعال‌سازی مجدد با `GODEBUG=tlssigalgscert=1`.
- ‏`crypto/ecdsa`: توابع `SignASN1`، `Sign` و `PrivateKey.Sign` در صورت کوتاه‌تر از ۱۶ یا بلندتر از ۶۴ بایت بودن Hash خطا برمی‌گردانند و `Verify`/`VerifyASN1` مقدار `false` می‌دهند.
- ‏`crypto/x509`: پارسرها حالا داده‌های اضافی (Trailing Data) را در گواهی‌ها، درخواست‌ها و کلیدهای عمومی/خصوصی رد می‌کنند و پارامترهای نامعتبر الگوریتم امضا را نمی‌پذیرند.
- ‏`net/http`:
  - بازنویسی کامل Connection Pool در `Transport` که HTTP/1 و HTTP/2 را در یک Pool مدیریت می‌کند؛ محدودیت‌های `MaxIdleConns`، `MaxIdleConnsPerHost` و `MaxConnsPerHost` حالا برای مجموع اتصال‌های HTTP/1 و HTTP/2 اعمال می‌شوند.
  - درخواست‌های هم‌زمان به یک Host در حالت HTTP/2 روی یک Dial ادغام می‌شوند.
  - محدودیت اندازهٔ داده‌های Parseشده: `Server.QueryLimits`، `Server.PostFormLimits` و `Server.MultipartFormLimits` و متدهای `Request.ParseQueryWithLimits`، `Request.ParsePostFormWithLimits` و `Request.ParseMultipartFormWithLimits`.
  - ‏APIهای تفکیک Query از Form: فیلد `Request.Query`، متد `Request.QueryValue`، `Request.ParseQuery` و `Request.ParsePostForm` و فیلد `Server.DisableImplicitMultipartForm`.
  - متد HTTP جدید `MethodQuery` طبق RFC 10008.
  - فیلد `HTTP2Config.EnableConnectProtocol` برای Extended CONNECT (RFC 8441) و متد `Server.HandleRequest`.
  - ‏Goroutine سرویس‌دهی HTTP/2 وقتی اتصال کاری ندارد خارج می‌شود و در صورت نیاز مجدداً اجرا می‌شود.
  - ‏`ProxyFromEnvironment` حالا متغیرهای محیطی حروف کوچک (`http_proxy`، `https_proxy`، `no_proxy`) را در صورت تفاوت با نسخهٔ حروف بزرگ ترجیح می‌دهد.
  - ‏`Transport.CancelRequest` (مدت‌ها منسوخ) حالا کار نمی‌کند؛ از `NewRequestWithContext` استفاده کنید (`GODEBUG=httptransportcancelrequest=1` رفتار قبلی را برمی‌گرداند).
- ‏`net/url`: تابع `MustParse` و `ParseQueryWithLimits`.
- ‏`net`: نوع‌های `IPMask` و `HardwareAddr` حالا `encoding.TextUnmarshaler` را پیاده‌سازی می‌کنند؛ نوع `DNSConfigError` منسوخ شد.
- ‏`maps.Grow` — افزایش ظرفیت Map برای افزودن تعداد مشخصی Entry بدون رشد تدریجی.
- ‏`math.FMA32` — محاسبهٔ `x*y + z` برای `float32` با تنها یک Rounding (در صورت وجود از دستور FMA سخت‌افزاری استفاده می‌کند).
- ‏`mime/multipart.Reader.ReadFormWithLimits` برای تعیین محدودیت حافظه و دیسک.
- ‏`regexp`: متدهای Iterator جدید مانند `All`، `AllIndex`، `AllString`، `AllStringIndex`، `AllStringSubmatch`، `AllStringSubmatchIndex`، `AllSubmatch`، `AllSubmatchIndex` و همچنین `SplitSeq`.
- ‏`reflect`: `Value.Interface`، `TypeAssert` و `Value.Convert` برای نوع‌های حاوی `runtime/cgo.Incomplete` Panic می‌کنند؛ `Type.CanSeq` برای Channelهای Send-Only مقدار `false` می‌دهد.
- ‏`flag`: متد `FlagSet.All` و تابع `All` برای Flagهای Global؛ فیلد `Flag.IsSet`.
- ‏`go/doc.Deprecated` برای گزارش Deprecation Notice در Doc Comment؛ `go/parser.ResolveFile` برای Resolve قدیمی Identifierها؛ در `go/types` توابع `CommonUnderlying`، `StrictlyComparable`، `NewTypeList`، `NewTypeParamList` و متد `Scope.Objects`.
- ‏`log/slog`: باگ `Handler.WithGroup("")` که یک Group با نام خالی اضافه می‌کرد (از جمله در `MultiHandler`) اصلاح شد.
- ‏`testing/synctest.Subtest` — ترکیب `testing.T.Run` و `testing/synctest.Test`.
- ‏`testing/fstest`: متدهای `ReadAt` فایل‌های `MapFS.Open` در صورت Offset برابر یا بزرگ‌تر از انتهای فایل، `io.EOF` برمی‌گردانند.
- ‏`time`: `Parse` و `ParseInLocation` حالا Zone Abbreviation عددی با دقیقه (مثل `"+0530"`) را برای Layoutهایی مثل `MST` می‌پذیرند؛ روی Windows دقت Monotonic Clock به ۱۰۰ نانوثانیه بهبود یافت.
- ‏`syscall`: روی Linux فیلدهای جدید `SysProcAttr` برای Landlock (`UseLandlock`، `LandlockFD`، `LandlockFlags`) و `PR_SET_NO_NEW_PRIVS`؛ روی Windows فیلدهای `Jobs`، `Console`، `Desktop` و `AppContainer`.
- ‏`encoding/base32` و `encoding/base64`: متد `EncodedLen` در صورت Overflow مقدار `int` حالا Panic می‌کند.
- ‏`runtime/secret` (آزمایشی): پشتیبانی از `linux/loong64`.
- ‏`strconv.Unquote`: برگرداندن صحیح UTF-8 برای Rune Literalهایی با Escape هگز یا اکتال (مثل `'\xff'`).
- منسوخ شدن `debug/pe.ImportDirectory` و `go/build.ArchChar`؛ `debug/macho.File.DWARF` حالا Split DWARF را می‌خواند.

## ‏Ports

- پورت `aix/ppc64` به‌عنوان Broken علامت خورد.
- ‏Go 1.28 آخرین نسخه‌ای است که روی macOS 13 Ventura اجرا می‌شود؛ Go 1.29 حداقل macOS 14 Sonoma را می‌خواهد.
- پورت `openbsd/amd64` حالا از حالت PIE (`-buildmode=pie`) پشتیبانی می‌کند.
- پورت جدید `wasip1/wasm32` به‌صورت کامل 32-bit برای WebAssembly (Pointerها و `int`های 32 بیتی) با Interoperability بهتر با Host و مصرف حافظهٔ خطی کمتر.
- برای `GOARCH=wasm` مقدار جدید `GOWASM=stackswitch` آزمایشی است: استفاده از WebAssembly Stack Switching برای جابه‌جایی Goroutineها که Binary حدود ۷ درصد کوچک‌تر می‌سازد و بیشتر کد را سریع‌تر اجرا می‌کند.
