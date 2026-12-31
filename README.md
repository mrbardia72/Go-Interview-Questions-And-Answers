# Golang Interview Questions and Answers
![Image of Yaktocat](img.png)

A comprehensive collection of best practices, design patterns, and learning resources for software developers with a special focus on the Go programming language.

## 📋 Table of Contents

- [About](#-about)
- **Roadmap**
  - [Full Go Roadmap](roadmap/golang.md)
  - [Week-by-Week Study Plan](roadmap/week_by_week.md)
- **Learning Guides**
  - [Overview](guides/README.md)
  - **Basics**
    - [Overview](guides/basics/README.md)
    - [Syntax, Variables & Data Types](guides/basics/syntax-and-types.md)
    - [Functions, Structs, Collections & Packages](guides/basics/functions-structs-collections.md)
  - **Advanced**
    - [Overview](guides/advanced/README.md)
    - [Interfaces & Generics](guides/advanced/interfaces-and-generics.md)
    - [Error Handling](guides/advanced/error-handling.md)
    - [Concurrency & Context](guides/advanced/concurrency-and-context.md)
    - [Memory Management](guides/advanced/memory-management.md)
  - **Standard Library**
    - [Overview](guides/stdlib/README.md)
    - [Common Packages](guides/stdlib/common-packages.md)
    - [io, os & filepath](guides/stdlib/io-os-filepath.md)
    - [encoding/json](guides/stdlib/encoding-json.md)
    - [net/http](guides/stdlib/net-http.md)
    - [database/sql](guides/stdlib/database-sql.md)
    - [Testing & Benchmarking](guides/stdlib/testing.md)
  - **Best Practices & Architecture**
    - [Overview](guides/practices/README.md)
    - [Coding Style](guides/practices/coding-style.md)
    - [Project Structure](guides/practices/project-structure.md)
    - [Design Patterns & Clean Architecture](guides/practices/design-patterns-and-clean-architecture.md)
    - [Performance](guides/practices/performance.md)
  - **Ecosystem**
    - [Overview](guides/ecosystem/README.md)
    - [Debugging & Profiling](guides/ecosystem/debugging-profiling.md)
    - [HTTP & gRPC](guides/ecosystem/http-grpc.md)
    - [Databases](guides/ecosystem/databases.md)
    - [Tools & Libraries](guides/ecosystem/tools-and-libraries.md)
  - **Exercises**
    - [Exercises & Projects](guides/exercises/README.md)
- **Go Project Templates**
  - [Overview](go-project-templates/README.md)
  - **Makefiles**
    - [Guide](go-project-templates/makefiles/README.md)
    - [Makefile.basic](go-project-templates/makefiles/Makefile.basic)
    - [Makefile.standard](go-project-templates/makefiles/Makefile.standard)
    - [Makefile.advanced](go-project-templates/makefiles/Makefile.advanced)
  - **GitHub Actions**
    - [Guide](go-project-templates/github-actions/README.md)
    - [ci.yml](go-project-templates/github-actions/ci.yml)
    - [lint.yml](go-project-templates/github-actions/lint.yml)
    - [build.yml](go-project-templates/github-actions/build.yml)
    - [release.yml](go-project-templates/github-actions/release.yml)
    - [dependency-check.yml](go-project-templates/github-actions/dependency-check.yml)
    - [dependabot.yml](go-project-templates/github-actions/dependabot.yml)
  - **Pull Request Templates**
    - [Guide](go-project-templates/pull-request-templates/README.md)
    - [Default](go-project-templates/pull-request-templates/PULL_REQUEST_TEMPLATE.md)
    - [Active default in this repo](.github/PULL_REQUEST_TEMPLATE.md)
    - [Feature](go-project-templates/pull-request-templates/feature.md)
    - [Bug Fix](go-project-templates/pull-request-templates/bug-fix.md)
    - [Refactoring](go-project-templates/pull-request-templates/refactoring.md)
    - [Performance](go-project-templates/pull-request-templates/performance.md)
    - [Documentation](go-project-templates/pull-request-templates/documentation.md)
    - [Testing](go-project-templates/pull-request-templates/testing.md)
    - [Security](go-project-templates/pull-request-templates/security.md)
    - [Dependencies](go-project-templates/pull-request-templates/dependencies.md)
    - [Hotfix](go-project-templates/pull-request-templates/hotfix.md)
  - **Issue Templates**
    - [Guide](go-project-templates/issue-templates/README.md)
    - [config.yml](go-project-templates/issue-templates/config.yml)
    - [Bug Report](go-project-templates/issue-templates/bug-report.yml)
    - [Feature Request](go-project-templates/issue-templates/feature-request.yml)
    - [Documentation](go-project-templates/issue-templates/documentation.yml)
    - [Performance Issue](go-project-templates/issue-templates/performance-issue.yml)
    - [Security Vulnerability](go-project-templates/issue-templates/security-vulnerability.yml)
    - [Question / Help](go-project-templates/issue-templates/question.yml)
    - [Dependency Issue](go-project-templates/issue-templates/dependency-issue.yml)
    - [Build / CI Failure](go-project-templates/issue-templates/build-ci-failure.yml)
    - [Refactoring](go-project-templates/issue-templates/refactoring.yml)
- **Go Command Handbook**
  - [Overview](go-command-handbook/README.md)
  - [go mod](go-command-handbook/go-mod.md)
  - [go test](go-command-handbook/go-test.md)
  - [go build](go-command-handbook/go-build.md)
  - [go run](go-command-handbook/go-run.md)
  - [go install](go-command-handbook/go-install.md)
  - [go env](go-command-handbook/go-env.md)
  - [go doc](go-command-handbook/go-doc.md)
  - [go generate](go-command-handbook/go-generate.md)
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
