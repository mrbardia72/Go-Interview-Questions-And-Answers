# ‏Design Patterns و Clean Architecture در Go

‏Go یک زبان ساده و Pragmatic است؛ الگوهای طراحی در آن غالباً با Interfaceهای کوچک، Composition و توابع انجام می‌شوند، نه با سلسله‌مراتب پیچیدهٔ کلاس‌ها.

## اصول طراحی در Go

- ‏**Composition over Inheritance**: با Embedding و Interface رفتار را ترکیب کنید.
- ‏**Interface را در محل مصرف تعریف کنید** و به نیاز واقعی مصرف‌کننده محدودش کنید.
- **برنامه‌ریزی برای رفتار، نه تایپ**: Interface رفتار را توصیف می‌کند.
- ‏**Functional Options**: برای ساخت Object با تنظیمات اختیاری.
- ‏**Dependency Injection**: وابستگی‌ها را از بیرون تزریق کنید (Constructor) تا کد تست‌پذیر شود.
- ‏**Zero Value قابل استفاده** و **Avoid Global State**.
- **سادگی**: اگر یک الگو کد را پیچیده‌تر می‌کند و ارزش عملی ندارد، استفاده نکنید.

## ‏Functional Options

```go
type Server struct {
    addr         string
    readTimeout  time.Duration
    writeTimeout time.Duration
    logger       *slog.Logger
}

type Option func(*Server)

func WithAddr(addr string) Option {
    return func(s *Server) { s.addr = addr }
}

func WithReadTimeout(d time.Duration) Option {
    return func(s *Server) { s.readTimeout = d }
}

func WithLogger(l *slog.Logger) Option {
    return func(s *Server) { s.logger = l }
}

func NewServer(opts ...Option) *Server {
    s := &Server{
        addr:        ":8080",
        readTimeout: 5 * time.Second,
        logger:      slog.Default(),
    }
    for _, opt := range opts {
        opt(s)
    }
    return s
}

srv := NewServer(WithAddr(":9090"), WithReadTimeout(10*time.Second))
```

## ‏Repository و Adapter

```go
// در لایهٔ سرویس (Consumer)
type UserRepository interface {
    GetByID(ctx context.Context, id int) (User, error)
    Save(ctx context.Context, u User) error
}

type UserService struct {
    repo UserRepository
}

func NewUserService(repo UserRepository) *UserService {
    return &UserService{repo: repo}
}

func (s *UserService) Rename(ctx context.Context, id int, name string) error {
    u, err := s.repo.GetByID(ctx, id)
    if err != nil {
        return err
    }
    u.Name = name
    return s.repo.Save(ctx, u)
}
```

- ‏Interface را در پکیج `service` تعریف کردیم، نه در پکیج `database`؛ بنابراین سرویس به جزئیات دیتابیس وابسته نیست و تست با Fake ساده است.
- پیاده‌سازی واقعی (PostgresUserRepository) در لایهٔ Adapter/Infrastructure قرار می‌گیرد و در `main` تزریق می‌شود.

## ‏Middleware و Decorator

```go
type HandlerFunc func(ctx context.Context, req Request) (Response, error)

type Middleware func(HandlerFunc) HandlerFunc

func WithLogging(logger *slog.Logger) Middleware {
    return func(next HandlerFunc) HandlerFunc {
        return func(ctx context.Context, req Request) (Response, error) {
            start := time.Now()
            resp, err := next(ctx, req)
            logger.Info("handled",
                slog.String("method", req.Method),
                slog.Duration("duration", time.Since(start)),
                slog.Any("err", err),
            )
            return resp, err
        }
    }
}
```

- ‏Middlewareها را با ترکیب زنجیره‌ای (`WithLogging(WithAuth(handler))`) اعمال کنید.
- در HTTP از `func(http.Handler) http.Handler` و در سطح سرویس از Decorator مشابه استفاده کنید.

## سایر الگوهای پرکاربرد

| الگو | کاربرد در Go |
| --- | --- |
| Strategy | تابع یا Interface که الگوریتم را جایگزین‌پذیر می‌کند |
| Factory | تابع `New...` برای ساخت Object با تنظیمات |
| Singleton | معمولاً نه؛ در صورت نیاز با `sync.Once` |
| Pipeline / Worker Pool | Channel و Goroutine؛ ببینید [Concurrency](../advanced/concurrency-and-context.md) |
| Retry / Backoff | تابع تزئینی با `context` و `time.Timer` |
| Circuit Breaker | کتابخانه‌های Ecosystem یا پیاده‌سازی ساده با Mutex |

## ‏Clean Architecture با Go

در معماری لایه‌ای (Clean/Hexagonal)، جهت وابستگی‌ها از بیرون به درون است و منطق کسب‌وکار به Frameworkها وابسته نیست:

```text
myapp/
├── cmd/api/main.go
├── internal/
│   ├── domain/           # موجودیت‌ها و قواعد کسب‌وکار (بدون وابستگی خارجی)
│   ├── user/
│   │   ├── usecase.go    # منطق کاربرد
│   │   ├── repository.go # Interfaceهای موردنیاز
│   │   └── service.go
│   ├── adapter/
│   │   ├── postgres/     # پیاده‌سازی Repository
│   │   └── http/         # Handlerهای HTTP
│   └── platform/         # Config، Logging، Database
└── go.mod
```

قواعد:

- ‏**Domain/UseCase** به `database/sql`، `net/http` یا کتابخانهٔ خارجی وابسته نباشد.
- ‏**Adapterها** Interfaceهای درونی را پیاده‌سازی می‌کنند.
- ‏**Wiring** در `main` انجام شود؛ هیچ Packageی نباید پکیج‌های دیگر را از طریق Global State بشناسد.
- ‏DTOهای HTTP و مدل‌های دیتابیس را از Domain جدا کنید تا تغییر در API/DB به منطق اصلی نفوذ نکند.

## مثال Wiring

```go
func main() {
    db, err := sql.Open("pgx", os.Getenv("DATABASE_URL"))
    if err != nil {
        log.Fatal(err)
    }

    repo := postgres.NewUserRepository(db)
    svc := user.NewService(repo)
    h := httpadapter.NewUserHandler(svc)

    mux := http.NewServeMux()
    mux.HandleFunc("GET /users/{id}", h.Get)

    log.Fatal(http.ListenAndServe(":8080", mux))
}
```

## اشتباهات رایج

- ساختن Interface برای هر چیز حتی وقتی یک پیاده‌سازی وجود دارد (Over-Abstraction).
- ‏Interface بزرگ و چندمنظوره که تست‌ها را شکننده می‌کند.
- وابسته کردن Domain به ORM یا Framework.
- ‏Global DB/Logger و پنهان کردن وابستگی‌ها.
- کپی کردن الگوهای Java/C# به Go بدون دلیل (مثل AbstractFactoryهای سنگین).
- لایه‌بندی بیش از حد برای پروژه‌های کوچک؛ Clean Architecture وقتی ارزش دارد که پروژه به اندازهٔ کافی بزرگ باشد.

## تمرین

1. یک تابع با Functional Options بنویسید که Clientی با Timeout و BaseURL قابل‌تنظیم بسازد.
2. سرویسی طراحی کنید که به Interface `UserRepository` وابسته باشد و تست آن را با Fake بنویسید.
3. یک Middleware برای HTTP بنویسید که Request ID تولید و در Context ذخیره کند.
4. یک پروژهٔ کوچک با لایه‌های Domain/UseCase/Adapter بسازید و وابستگی‌ها را در `main` تزریق کنید.
5. کدی با Global Singleton وابسته به دیتابیس را به Constructor Injection تبدیل کنید.

## منابع رسمی

- ‏https://go.dev/doc/effective_go
- ‏https://go.dev/blog/package-names
- ‏https://go.dev/doc/modules/layout
- ‏https://go.dev/blog/organizing-go-code
- ‏https://pkg.go.dev/net/http
