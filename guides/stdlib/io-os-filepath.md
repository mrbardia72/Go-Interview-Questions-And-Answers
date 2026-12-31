# ‏io، os و filepath

در این سند کار با Streamها، فایل‌ها، محیط اجرا و مسیرها را یاد می‌گیرید.

## پکیج io

```go
type Reader interface {
    Read(p []byte) (n int, err error)
}

type Writer interface {
    Write(p []byte) (n int, err error)
}
```

- ‏**Reader/Writer** اساس I/O در Go هستند: فایل، Socket، `bytes.Buffer`، `strings.Reader` و `http.Request.Body` همگی Reader/Writer هستند.
- ‏`io.Copy(dst, src)` داده را Stream می‌کند و برای فایل‌های بزرگ بهتر از `io.ReadAll` است:

  ```go
  src, err := os.Open("input.txt")
  if err != nil {
      return err
  }
  defer src.Close()

  dst, err := os.Create("output.txt")
  if err != nil {
      return err
  }
  defer dst.Close()

  if _, err := io.Copy(dst, src); err != nil {
      return err
  }
  ```

- ‏`io.ReadAll(r)` تا EOF می‌خواند؛ برای ورودی‌های نامحدود یا بسیار بزرگ از `io.LimitReader(r, maxBytes)` استفاده کنید.
- ‏`io.MultiWriter` و `io.TeeReader` برای نوشتن/خواندن هم‌زمان در چند مقصد یا Debug.
- ‏`io.EOF` پایان طبیعی جریان است؛ آن را با `errors.Is(err, io.EOF)` بررسی کنید.

## ‏bufio

```go
file, err := os.Open("data.txt")
if err != nil {
    return err
}
defer file.Close()

scanner := bufio.NewScanner(file)
for scanner.Scan() {
    line := scanner.Text()
    _ = line
}
if err := scanner.Err(); err != nil {
    return err
}
```

- ‏`bufio.Scanner` برای خواندن خط‌به‌خط سبک است ولی اندازهٔ Token پیش‌فرض ۶۴KB است؛ برای خطوط بلندتر:

  ```go
  scanner.Buffer(make([]byte, 0, 64*1024), 1024*1024)
  ```

- همیشه `scanner.Err()` را بعد از حلقه بررسی کنید.
- ‏`bufio.Writer` تعداد Writeهای سیستم را کم می‌کند؛ در پایان `Flush()` را صدا بزنید:

  ```go
  w := bufio.NewWriter(file)
  if _, err := w.WriteString("hello\n"); err != nil {
      return err
  }
  if err := w.Flush(); err != nil {
      return err
  }
  ```

## پکیج os

```go
func fileExamples() error {
    // خواندن کامل فایل
    data, err := os.ReadFile("config.txt")
    if err != nil {
        return err
    }

    // نوشتن فایل (اگر وجود داشته باشد بازنویسی می‌شود)
    if err := os.WriteFile("out.txt", data, 0644); err != nil {
        return err
    }

    // ساخت پوشه
    if err := os.MkdirAll("data/cache", 0755); err != nil {
        return err
    }

    // بررسی وجود فایل
    if _, err := os.Stat("config.txt"); errors.Is(err, os.ErrNotExist) {
        // فایل وجود ندارد
    }

    // متغیرهای محیطی
    value, ok := os.LookupEnv("PORT")
    if !ok {
        value = "8080"
    }
    _ = value

    // آرگومان‌های خط فرمان
    _ = os.Args
    return nil
}
```

- مود فایل‌ها: `0644` برای فایل معمولی و `0755` برای پوشه/Executable رایج است.
- ‏`os.Exit(code)` بلافاصله برنامه را خارج می‌کند و `defer`ها اجرا نمی‌شوند؛ در تابع `main` و بعد از پاک‌سازی منابع استفاده کنید.
- فایل‌ها، Network Connectionها و Response Bodyها را همیشه Close کنید؛ `defer f.Close()` را فراموش نکنید و در کدهای حساس خطای Close را هم بررسی کنید.
- فایل موقت:

  ```go
  dir, err := os.MkdirTemp("", "myapp-*")
  if err != nil {
      return err
  }
  defer os.RemoveAll(dir)
  ```

سه روش خواندن فایل:

| روش | کاربرد |
| --- | --- |
| `os.ReadFile` | فایل‌های کوچک و متوسط؛ ساده‌ترین راه |
| `bufio.Scanner` | خواندن خط‌به‌خط فایل‌های بزرگ |
| `io.Copy` / Stream | پردازش دادهٔ حجیم یا انتقال بین Reader/Writer |

## پکیج path/filepath

```go
p := filepath.Join("data", "2026", "report.csv")
base := filepath.Base(p)   // report.csv
dir := filepath.Dir(p)     // data/2026
ext := filepath.Ext(p)     // .csv

abs, err := filepath.Abs(p)
clean := filepath.Clean("./a/../b")

// پیمایش پوشه
filepath.WalkDir("data", func(path string, d fs.DirEntry, err error) error {
    if err != nil {
        return err
    }
    if !d.IsDir() && filepath.Ext(path) == ".go" {
        fmt.Println(path)
    }
    return nil
})

files, err := filepath.Glob("data/*.csv")
```

- برای مسیرهای فایل‌سیستم از `path/filepath` و برای مسیرهای URL از `path` استفاده کنید.
- ‏`filepath.WalkDir` از `filepath.Walk` سریع‌تر و کم‌حافظه‌تر است.

## ‏embed (Go 1.16+)

فایل‌های استاتیک (مثل Template، JSON، فایل HTML) را می‌توان داخل Binary قرار داد:

```go
import (
    "embed"
    "fmt"
)

//go:embed config.json
var configData []byte

//go:embed templates/*.html
var templates embed.FS

func main() {
    fmt.Println(len(configData))
    data, err := templates.ReadFile("templates/index.html")
    _ = data
    _ = err
}
```

- برای `[]byte` یا `string` یک فایل، `//go:embed path` کافی است.
- برای پوشه/چند فایل از `embed.FS` استفاده کنید.
- دستور `//go:embed` باید بلافاصله بالای متغیر package-level باشد و `import "embed"` (یا `_ "embed"` اگر استفادهٔ مستقیم نمی‌شود) لازم است.

## اشتباهات رایج

- نادیده گرفتن خطای `scanner.Err()` یا `Close()`.
- خواندن فایل‌های بسیار بزرگ با `io.ReadAll` بدون `LimitReader`.
- استفاده از `path` به‌جای `path/filepath` برای مسیر فایل‌سیستم.
- فراموش کردن `defer` و نشت File Descriptor.
- استفاده از `os.Exit` داخل تابع و نادیده گرفتن `defer`های پاک‌سازی.
- بررسی نکردن `err` در `os.Stat` و عدم تمایز `os.ErrNotExist` از خطای دسترسی.

## تمرین

1. برنامه‌ای بنویسید که یک فایل را خط‌به‌خط بخواند و تعداد خطوط، کلمات و بایت‌ها را گزارش کند.
2. فایل‌های `.log` یک پوشه را با `filepath.WalkDir` پیدا و به پوشهٔ `archive/` منتقل کنید.
3. یک فایل Template را با `embed` داخل Binary قرار دهید و آن را Render کنید.
4. محتوای یک فایل را با `io.Copy` و `bufio.Writer` کپی کنید و سرعت را مقایسه کنید.
5. یک برنامهٔ CLI ساده با `os.Args` و `os.LookupEnv` بنویسید.

## منابع رسمی

- ‏https://pkg.go.dev/io
- ‏https://pkg.go.dev/bufio
- ‏https://pkg.go.dev/os
- ‏https://pkg.go.dev/path/filepath
- ‏https://pkg.go.dev/embed
- ‏https://go.dev/blog/io2013-talk-concurrency
