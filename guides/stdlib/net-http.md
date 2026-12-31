# ‏net/http: HTTP Server و Client

پکیج `net/http` کتابخانهٔ استاندارد و قدرتمند HTTP در Go است که برای ساخت API، Web Service، Proxy و Client استفاده می‌شود. برای پروژه‌های جدی معمولاً از آن همراه با Routerها و ابزارهای Ecosystem استفاده می‌کنیم.

## ‏Server ساده

```go
func main() {
    mux := http.NewServeMux()

    mux.HandleFunc("GET /hello", func(w http.ResponseWriter, r *http.Request) {
        w.Header().Set("Content-Type", "text/plain; charset=utf-8")
        fmt.Fprintln(w, "hello")
    })

    srv := &http.Server{
        Addr:              ":8080",
        Handler:           mux,
        ReadHeaderTimeout: 5 * time.Second,
        ReadTimeout:       10 * time.Second,
        WriteTimeout:      10 * time.Second,
        IdleTimeout:       60 * time.Second,
    }

    log.Println("listening on :8080")
    if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
        log.Fatal(err)
    }
}
```

- از `http.Server` با Timeoutها استفاده کنید؛ `http.ListenAndServe` بدون Timeout در Production خطرناک است.
- از Go 1.22 Routing `net/http` از Method و Path Parameter پشتیبانی می‌کند:

  ```go
  mux.HandleFunc("GET /users/{id}", func(w http.ResponseWriter, r *http.Request) {
      id := r.PathValue("id")
      fmt.Fprintf(w, "user id: %s", id)
  })
  ```

‏  Patternهای رایج: `"POST /users"`، `"GET /users/{id}"`، `"GET /static/{path...}"`.
- برای Multiplexerهای بزرگ‌تر می‌توانید از کتابخانه‌هایی مثل `chi` استفاده کنید (به [اکوسیستم HTTP و gRPC](../ecosystem/http-grpc.md) مراجعه کنید).

## ‏Handler و Middleware

‏Handler یک Interface ساده است:

```go
type Handler interface {
    ServeHTTP(w http.ResponseWriter, r *http.Request)
}
```

‏Middleware یک تابع است که یک `http.Handler` را Wrap می‌کند:

```go
func Logging(next http.Handler) http.Handler {
    return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
        start := time.Now()
        next.ServeHTTP(w, r)
        log.Printf("%s %s %s", r.Method, r.URL.Path, time.Since(start))
    })
}

handler := Logging(mux)
```

- ‏Middlewareها را با `Use` در Routerهای جانبی یا به‌صورت زنجیره‌ای روی Handler اعمال کنید.
- ‏Middleware خوب: پردازش Request ID، Auth، Rate Limit، Recovery از Panic، CORS، Logging و Compression.

## ‏JSON API

```go
type CreateUserRequest struct {
    Name string `json:"name"`
}

func createUser(w http.ResponseWriter, r *http.Request) {
    defer r.Body.Close()
    r.Body = http.MaxBytesReader(w, r.Body, 1<<20) // حداکثر ۱ مگابایت

    var req CreateUserRequest
    dec := json.NewDecoder(r.Body)
    dec.DisallowUnknownFields()
    if err := dec.Decode(&req); err != nil {
        http.Error(w, "invalid body: "+err.Error(), http.StatusBadRequest)
        return
    }

    if req.Name == "" {
        http.Error(w, "name is required", http.StatusBadRequest)
        return
    }

    w.Header().Set("Content-Type", "application/json")
    w.WriteHeader(http.StatusCreated)
    _ = json.NewEncoder(w).Encode(map[string]string{"name": req.Name})
}
```

- همیشه `r.Body` را Close کنید؛ `MaxBytesReader` برای جلوگیری از Bodyهای حجیم.
- وضعیت‌های HTTP را صریح برگردانید (`http.StatusCreated`، `http.StatusBadRequest` و ...).
- خطاهای داخلی را به کاربر لو ندهید؛ پیام مناسب برگردانید و جزئیات را Log کنید.

## ‏Graceful Shutdown

```go
func main() {
    srv := &http.Server{Addr: ":8080", Handler: mux}

    go func() {
        if err := srv.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
            log.Printf("server error: %v", err)
        }
    }()

    ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
    defer stop()

    <-ctx.Done()

    shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
    defer cancel()
    if err := srv.Shutdown(shutdownCtx); err != nil {
        log.Printf("shutdown error: %v", err)
    }
}
```

- ‏`Shutdown` به Requestهای در حال اجرا فرصت می‌دهد تمام شوند و سپس Server را متوقف می‌کند.
- در Kubernetes، Graceful Shutdown برای Rolling Update ضروری است.

## ‏Client

```go
client := &http.Client{Timeout: 5 * time.Second}

req, err := http.NewRequestWithContext(ctx, http.MethodGet, "https://example.com", nil)
if err != nil {
    return err
}

resp, err := client.Do(req)
if err != nil {
    return err
}
defer resp.Body.Close()

if resp.StatusCode != http.StatusOK {
    return fmt.Errorf("unexpected status: %s", resp.Status)
}

body, err := io.ReadAll(io.LimitReader(resp.Body, 1<<20))
```

- **همیشه** `resp.Body` را Close کنید.
- در کد Production از `http.Client` با Timeout استفاده کنید؛ `http.DefaultClient` بدون Timeout است.
- برای Cancellation از `NewRequestWithContext` استفاده کنید.
- ‏`http.Get` و `http.Post` میان‌برهای ساده هستند؛ برای کنترل کامل از `http.Client` استفاده کنید.
- ‏`resp.Body` را با `io.LimitReader` محدود کنید تا در برابر پاسخ‌های حجیم محافظت شوید.

## نکات امنیتی و بهینه‌سازی

- ‏SSL/TLS را در Production با HTTPS و `tls.Config` مناسب تنظیم کنید (حداقل TLS 1.2، Cipher Suiteهای امن).
- ‏Server را روی همهٔ Interfaceها (`:8080`) فقط در محیط‌های مناسب اجرا کنید؛ در محیط‌های حساس `127.0.0.1:8080` بهتر است.
- ‏Headerها و Bodyها را محدود کنید (`MaxHeaderBytes`، `MaxBytesReader`، Timeoutها).
- از `httptest` برای تست Handlerها و Clientها استفاده کنید (به [تست و بنچمارک](testing.md) مراجعه کنید).
- برای Profiling و Debug در محیط‌های غیرProduction می‌توانید `net/http/pprof` را Register کنید.

## اشتباهات رایج

- فراموش کردن `defer resp.Body.Close()` و نشت Connection.
- نداشتن Timeout در Server و Client.
- نوشتن مستقیم Query/Path در SQL یا Command بدون اعتبارسنجی (به مباحث امنیت و SQL Injection دقت کنید).
- استفاده از `http.ListenAndServe` بدون `http.Server` و Timeout.
- استفادهٔ نادرست از `r.Body` بعد از Close.
- خواندن پاسخ خطا با `io.ReadAll` بدون محدودیت.

## تمرین

1. یک API ساده با دو Endpoint (`GET /health` و `POST /users`) بنویسید.
2. یک Middleware Logging و یک Middleware Recovery بنویسید.
3. یک Client با Timeout بسازید که یک API را صدا بزند و خطاها را مدیریت کند.
4. ‏Graceful Shutdown سرور را با Ctrl+C تست کنید.
5. یک Handler با Validation و `MaxBytesReader` بنویسید و با `httptest` تست کنید.

## منابع رسمی

- ‏https://pkg.go.dev/net/http
- ‏https://go.dev/doc/articles/wiki/
- ‏https://go.dev/blog/context
- ‏https://go.dev/doc/go1.22#net/http
- ‏https://go.dev/blog/pprof
