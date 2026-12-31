# ‏encoding/json

پکیج `encoding/json` برای تبدیل داده‌های Go به JSON و برعکس استفاده می‌شود و در APIها، فایل‌های Config و ارتباطات شبکهای بسیار پرکاربرد است.

## ‏Marshal و Unmarshal

```go
type User struct {
    ID      int      `json:"id"`
    Name    string   `json:"name"`
    Email   string   `json:"email,omitempty"`
    Age     *int     `json:"age,omitempty"`
    Tags    []string `json:"tags,omitempty"`
    Secret  string   `json:"-"`
}

func main() {
    age := 30
    u := User{
        ID:   1,
        Name: "Ali",
        Age:  &age,
        Tags: []string{"go", "backend"},
        Secret: "hidden",
    }

    data, err := json.Marshal(u)
    if err != nil {
        return
    }
    fmt.Println(string(data))

    var decoded User
    if err := json.Unmarshal(data, &decoded); err != nil {
        return
    }
    fmt.Println(decoded.Name, *decoded.Age)
}
```

- فقط فیلدهای **Exported** (با حرف بزرگ) Marshal و Unmarshal می‌شوند.
- ‏Struct Tag `json:"name"` نام فیلد در JSON را تعیین می‌کند.
- ‏`omitempty` فیلدهای خالی (Zero Value مثل `0`، `""`، `nil`، `false`، Slice/Map خالی) را حذف می‌کند؛ برای Struct خالی کار نمی‌کند.
- در نسخه‌های جدید Go، گزینهٔ `omitzero` هم برای حذف Zero Value (از جمله Structهای خالی) اضافه شده است.
- ‏Tag `json:"-"` فیلد را کاملاً نادیده می‌گیرد.
- برای فیلدهای Optional، استفاده از Pointer با `omitempty` رایج است.
- برای خروجی خوانا از `json.MarshalIndent(v, "", "  ")` استفاده کنید.

## ‏Decoder و Encoder (Stream)

برای خواندن از `io.Reader` (مثل Body درخواست HTTP) یا نوشتن به `io.Writer` از Decoder/Encoder استفاده کنید:

```go
func handle(w http.ResponseWriter, r *http.Request) {
    var req User
    dec := json.NewDecoder(r.Body)
    dec.DisallowUnknownFields() // خطا در صورت وجود فیلد ناشناخته
    if err := dec.Decode(&req); err != nil {
        http.Error(w, "invalid json", http.StatusBadRequest)
        return
    }

    w.Header().Set("Content-Type", "application/json")
    enc := json.NewEncoder(w)
    enc.SetEscapeHTML(false)
    if err := enc.Encode(req); err != nil {
        http.Error(w, "encode error", http.StatusInternalServerError)
        return
    }
}
```

- ‏`UseNumber()` در Decoder باعث می‌شود اعداد به‌جای `float64` به‌صورت `json.Number` خوانده شوند؛ برای حفظ دقت اعداد بزرگ مهم است.
- ‏`Encoded` به‌طور پیش‌فرض `<`، `>` و `&` را Escape می‌کند؛ برای JSON خام یا Embed کردن در HTML می‌توانید `SetEscapeHTML(false)` را امتحان کنید (با احتیاط امنیتی).
- ‏`json.RawMessage` برای ذخیرهٔ JSON خام بدون Parse کردن استفاده می‌شود.

## ‏Custom Marshal/Unmarshal

اگر تایپ شما نمایش JSON خاصی دارد (مثل `time.Time`)، می‌توانید متدهای `MarshalJSON` و `UnmarshalJSON` پیاده‌سازی کنید:

```go
type UnixTime time.Time

func (t UnixTime) MarshalJSON() ([]byte, error) {
    tm := time.Time(t)
    return []byte(strconv.FormatInt(tm.Unix(), 10)), nil
}

func (t *UnixTime) UnmarshalJSON(data []byte) error {
    var unix int64
    if err := json.Unmarshal(data, &unix); err != nil {
        return err
    }
    *t = UnixTime(time.Unix(unix, 0))
    return nil
}
```

## مقابله با خطاها و فیلدهای ناشناخته

- خطای `Unmarshal` را همیشه بررسی کنید؛ JSON نامعتبر یا تایپ اشتباه خطا می‌دهد.
- ‏`DisallowUnknownFields` برای APIهای سخت‌گیرانه مفید است، اما در مقابل نسخه‌بندی (Versioning) ممکن است شکست ایجاد کند؛ با احتیاط استفاده کنید.
- در صورت نیاز به دقت بالا در اعداد از `json.Number` یا `UseNumber` استفاده کنید.

## ‏Go 1.27 و encoding/json/v2

از Go 1.27 پکیج‌های `encoding/json/v2` و `encoding/json/jsontext` اضافه شده‌اند و `encoding/json` نسخهٔ ۱ در پس‌زمینه از پیاده‌سازی v2 استفاده می‌کند؛ رفتار کلی حفظ شده اما جزئیاتی مثل متن خطاها تغییر کرده و پیش‌فرض‌های v2 سخت‌گیرانه‌ترند (مثلاً رد UTF-8 نامعتبر و نام‌های تکراری در Object). برای جزئیات به [خلاصهٔ Go 1.27](../../history/release/go1.27.md) مراجعه کنید.

## اشتباهات رایج

- استفاده از فیلد Unexported و انتظار Marshal شدن.
- ‏Tag اشتباه یا تایپ اشتباه در `Unmarshal` (مثلاً رشته برای عدد).
- فراموش کردن `&` در `json.Unmarshal(data, &v)`.
- نادیده گرفتن خطای `Decoder.Decode` و ادامه دادن با Struct خالی.
- استفاده از `omitempty` برای Struct غیرخالی و انتظار حذف آن.
- استفاده از `Map[string]interface{}` بی‌رویه؛ Struct تایپ‌دار خواناتر و امن‌تر است.
- ‏Marshal کردن ساختارهای درختی/circular بدون Custom Marshaler باعث خطا می‌شود.

## تمرین

1. ‏Structی با فیلدهای Optional و `omitempty` بسازید و خروجی JSON را بررسی کنید.
2. یک Handler HTTP بنویسید که JSON را با `DisallowUnknownFields` بخواند و پاسخ JSON با Encoder بدهد.
3. برای `time.Time` یک Custom Marshaler به‌صورت Unix Timestamp بنویسید.
4. یک JSON بزرگ را با `json.Decoder` به‌صورت Stream بخوانید و شمارش آیتم‌ها را انجام دهید.
5. عدد بزرگ (بزرگتر از 2^53) را با `UseNumber` بخوانید و مقایسه کنید.

## منابع رسمی

- ‏https://pkg.go.dev/encoding/json
- ‏https://go.dev/blog/json
- ‏https://go.dev/blog/json-streaming
- ‏https://pkg.go.dev/encoding/json/v2
