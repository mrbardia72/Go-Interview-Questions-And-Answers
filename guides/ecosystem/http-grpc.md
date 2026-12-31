# ‏HTTP و gRPC در اکوسیستم Go

‏Go برای ساخت API و Microservice بسیار محبوب است. در این سند گزینه‌های HTTP (از `net/http` استاندارد تا Frameworkها) و gRPC را بررسی می‌کنیم. مبنای `net/http` در [کتابخانه استاندارد](../stdlib/net-http.md) توضیح داده شده است.

## انتخاب رویکرد HTTP

| گزینه | مزیت | ملاحظه |
| --- | --- | --- |
| `net/http` (Go 1.22+) | بدون Dependency، پایدار، Routing بهبودیافته | Middleware و ابزارهای جانبی را خودتان اضافه کنید |
| `chi` | سبک، سازگار با `net/http`، Middleware خوب | Dependency خارجی |
| `gin` / `echo` | امکانات زیاد، Community بزرگ، Binding/Validation | API اختصاصی، کمی از `net/http` فاصله می‌گیرد |
| `fiber` | سریع (بر پایه fasthttp) | با `net/http.Handler` سازگار نیست؛ اکوسیستم متفاوت |

- برای بیشتر APIها، `net/http` همراه با یک Router سبک مثل `chi` یا همان `http.ServeMux` کافی است.
- از `net/http` برای سرویس‌های ساده و کم‌وابستگی، و از Frameworkها برای پروژه‌های بزرگ با نیاز به Validation/OpenAPI یکپارچه استفاده کنید.

## ‏Middleware، Validation و OpenAPI

- ‏Middleware را با امضای استاندارد `func(http.Handler) http.Handler` بسازید تا قابل ترکیب با هر Router باشد.
- برای Validation ورودی می‌توانید از Struct Tagها و کتابخانه‌هایی مثل `go-playground/validator` استفاده کنید، یا Validator دستی بنویسید (برای APIهای کوچک ساده‌تر است).
- مستندسازی API با OpenAPI:
  - ‏`swaggo/swag` برای تولید خودکار از Commentها روی Handlerها.
  - ‏`oapi-codegen` برای تولید Server/Client/Typeها از فایل OpenAPI (Design-First).

## ‏gRPC و Protocol Buffers

‏gRPC یک RPC Framework با کارایی بالا روی HTTP/2 و Protocol Buffers است.

### تعریف سرویس (proto)

```proto
syntax = "proto3";

package user.v1;

service UserService {
  rpc GetUser(GetUserRequest) returns (User);
}

message GetUserRequest {
  int64 id = 1;
}

message User {
  int64 id = 1;
  string name = 2;
}
```

### ابزارها

```sh
go install google.golang.org/protobuf/cmd/protoc-gen-go@latest
go install google.golang.org/grpc/cmd/protoc-gen-go-grpc@latest

protoc --go_out=. --go_opt=paths=source_relative \
       --go-grpc_out=. --go-grpc_opt=paths=source_relative \
       user/v1/user.proto
```

- ‏`protoc` را از [protobuf.dev](https://protobuf.dev/installation/) نصب کنید.
- ابزار `buf` (buf.build) مدیریت Protoها، تشخیص Breaking Change و تولید کد را ساده‌تر می‌کند.
- در پروژه‌های واقعی از `buf` یا اسکریپت‌های Make برای تولید کد استفاده کنید و فایل‌های Generated را سازمان‌دهی کنید.

### سرور gRPC (ساده)

```go
type userServer struct {
    pb.UnimplementedUserServiceServer
}

func (s *userServer) GetUser(ctx context.Context, req *pb.GetUserRequest) (*pb.User, error) {
    return &pb.User{Id: req.GetId(), Name: "Ali"}, nil
}

func main() {
    lis, err := net.Listen("tcp", ":50051")
    if err != nil {
        log.Fatal(err)
    }
    grpcServer := grpc.NewServer()
    pb.RegisterUserServiceServer(grpcServer, &userServer{})
    log.Println("gRPC listening on :50051")
    if err := grpcServer.Serve(lis); err != nil {
        log.Fatal(err)
    }
}
```

### نکات gRPC

- ‏**Deadline/Timeout**: همیشه `context.WithTimeout` را به سمت سرور پاس دهید (`grpc.DialContext` و Interceptorها).
- ‏**Interceptorها**: مثل Middleware، برای Logging، Auth، Metrics و Recovery از `grpc.UnaryInterceptor`/`grpc.ChainUnaryInterceptor` استفاده کنید.
- ‏**Health Check**: پکیج `google.golang.org/grpc/health` برای Liveness/Readiness.
- ‏**Reflection**: برای ابزارهایی مثل `grpcurl` در محیط توسعه.
- ‏**Status Codes**: از `status.Error(codes.NotFound, "...")` و `status.FromError` استفاده کنید، نه Errorهای خام.
- ‏**Streaming**: `server-streaming`، `client-streaming` و `bidirectional` را با `stream.Send`/`Recv` مدیریت کنید.
- ‏**grpc-gateway** یا **Connect (connectrpc.com)** برای پل HTTP/JSON ↔ gRPC.

## مقایسه HTTP/JSON و gRPC

| معیار | REST/JSON (net/http) | gRPC |
| --- | --- | --- |
| مرورگر و ابزار | پشتیبانی گسترده، Debug ساده | نیاز به Client/ابزار (grpcurl) |
| کارایی | خوب | بهتر (HTTP/2، Protobuf) |
| Contract | OpenAPI/Swagger | Proto (Type-Safe) |
| Streaming | محدودتر | پشتیبانی کامل |
| استفادهٔ رایج | APIهای عمومی، Webhook | Microserviceهای داخلی |

## اشتباهات رایج

- انتخاب Framework سنگین برای API ساده.
- فراموش کردن Timeout و Context در Handlerها و Clientها.
- نبود Logging/Metrics/Tracing در سرویس‌های HTTP/gRPC.
- رها کردن Protoها بدون Versioning (`user.v1`) و بدون مدیریت Breaking Change.
- برگرداندن Stack Trace یا پیام‌های داخلی به کاربر.
- توجه نکردن به CORS، Authentication/Authorization و Rate Limiting.

## تمرین

1. یک CRUD API با `net/http` و JSON بسازید و سپس همان را با `chi` پیاده‌سازی کنید.
2. یک سرویس gRPC با یک RPC اضافه کنید و با `grpcurl` تست کنید.
3. یک Interceptor/Middleware برای Logging و Recovery بنویسید.
4. برای یک API، Timeout و Graceful Shutdown را پیاده‌سازی کنید.
5. یک Proto با `buf` تولید کد را انجام دهید و Breaking Change را بررسی کنید.

## منابع رسمی

- ‏https://go.dev/doc/articles/wiki/
- ‏https://pkg.go.dev/net/http
- ‏https://grpc.io/docs/languages/go/
- ‏https://protobuf.dev/
- ‏https://buf.build/docs/
- ‏https://go.dev/doc/tutorial/handle-errors
