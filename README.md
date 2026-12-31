# Golang Interview Questions and Answers
![Image of Yaktocat](img.png)

A comprehensive collection of best practices, design patterns, and learning resources for software developers with a special focus on the Go programming language.

## 📋 Table of Contents

- [About](#-about)
- **Roadmap**
  - [Full Go Roadmap](roadmap/golang.md)
  - [Week-by-Week Study Plan](roadmap/week_by_week.md)
- **Go Command Handbook**
  - [Overview](go-command-handbook/README.md)
  - [go mod](go-command-handbook/go-mod.md)
  - [go test](go-command-handbook/go-test.md)
  - [go build](go-command-handbook/go-build.md)
  - [go run](go-command-handbook/go-run.md)
- **Interview Questions**
  - **Concurrency**
    - [Fundamentals](interview/Concurrency/Fundamentals/main.md)
    - [Channels](interview/Concurrency/Channels/main.md)
    - [Synchronization](interview/Concurrency/Synchronization/main.md)
    - [Context](interview/Concurrency/Context/main.md)
    - [Patterns](interview/Concurrency/Patterns/main.md)
    - [Problems](interview/Concurrency/Problems/main.md)
    - [Challenges](interview/Concurrency/Challenges/main.md)
    - [Advanced](interview/Concurrency/Advanced/main.md)
  - **Types**
    - [Fundamentals](interview/Types/Fundamentals/main.md)
    - [Collections](interview/Types/Collections/main.md)
    - [Pointers](interview/Types/Pointers/main.md)
    - [Interfaces](interview/Types/Interfaces/main.md)
    - [Memory](interview/Types/Memory/main.md)
    - [Advanced](interview/Types/Advanced/main.md)
- **Tools**
  - **Lint**
    - [Overview](tools/lint/README.md)
    - [gofmt / goimports / gofumpt](tools/lint/gofmt.md)
    - [go vet](tools/lint/go-vet.md)
    - [staticcheck](tools/lint/staticcheck.md)
    - [golangci-lint](tools/lint/golangci-lint.md)
    - [gosec](tools/lint/gosec.md)
    - [golint](tools/lint/golint.md)
    - [revive](tools/lint/revive.md)
    - [errcheck](tools/lint/errcheck.md)
    - [ineffassign](tools/lint/ineffassign.md)
    - [govulncheck](tools/lint/govulncheck.md)
    - [go-mod-upgrade](tools/lint/go-mod-upgrade.md)
    - [misspell](tools/lint/misspell.md)
- **Release History**
  - [Overview](history/release/README.md)
  - [Go 1.28 (draft)](history/release/go1.28.md)
  - [Go 1.27](history/release/go1.27.md)
  - [Go 1.26](history/release/go1.26.md)
- [Contributing](#-contributing)

## 🎯 About

This repository contains a curated collection of documentation, guides, and best practices for software development. It's designed to help developers improve their programming skills, master software architecture, and prepare for technical interviews. The content is particularly valuable for Go developers and those preparing for technical interviews.

## 🤝 Contributing

Contributions are welcome! If you'd like to improve the documentation or add new content:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-content`)
3. Commit your changes (`git commit -m 'Add amazing content'`)
4. Push to the branch (`git push origin feature/amazing-content`)
5. Open a Pull Request

Before opening a pull request, run the same checks as CI locally:

```sh
make ci
```

Run `make help` to list all available targets (`make lint`, `make lint-fix`, `make links`, `make content-check`, `make workflows`, `make hooks`).
