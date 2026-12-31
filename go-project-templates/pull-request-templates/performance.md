## Description

<!-- What was optimized and why? -->

Refs #

## Baseline

<!-- Show measurements before the change. -->

- Command: `go test -bench=. -benchmem ./...`
- Before:

## Changes

- 

## Benchmark Results

| Benchmark   | Before | After | Improvement |
| ----------- | ------ | ----- | ----------- |
|             |        |       |             |

## Testing

- [ ] `go test -bench=. -benchmem ./...`
- [ ] `go test -race ./...`
- [ ] `go vet ./...`
- [ ] No unexpected allocation or latency regression

## Checklist

- [ ] Measured before and after the change
- [ ] Profiling used to identify the bottleneck (CPU / heap / mutex / block)
- [ ] Public API unchanged
- [ ] No unrelated changes included
