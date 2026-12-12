# 0001: Count the page in the browser, not on a server

## Context

A metrics page lists every label value the service has seen: customer IDs, emails, internal paths, host names. People are rightly wary of pasting it into a website.

## Decision

The parser, the counts, the findings and the relabel replay all live in `core/`, a TypeScript package with no runtime dependencies that runs in the page, in the CLI and in tests. The page sends nothing anywhere unless the user presses Share or Explain.

## Consequences

The page is limited by the tab: 8 MB and 400,000 series, which covers any single target's page we have seen. Counting a whole Prometheus server's TSDB is out of scope; for that, its own status page already exists.
