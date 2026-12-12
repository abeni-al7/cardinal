# 0004: A shared case holds stand-in values, and the server enforces it

## Context

A shared link must reproduce the counts and findings for whoever opens it, and must not publish the page's real label values.

## Decision

The page writes a new page to share: metric and label names as they are, a TYPE line per family, every sample value 0, and each label value replaced by a stand-in of the same shape, numbered per label so distinct values stay distinct (a UUID by `00000000-0000-4000-8000-…`, a number by another number, an email by `userN@example.com`, a plain value by `vN`). HELP text is dropped. Bucket and quantile bounds are kept.

The server accepts only text of that form: each line is a TYPE line or a sample of value 0 whose label values all match the stand-in grammar. A client that skipped the rewrite is refused.

## Consequences

Plain values lose their meaning (`method="GET"` becomes `method="v1"`), so the receiver sees the structure, not the content. Metric and label names are kept because the findings and rules are about them; teams whose metric names are themselves sensitive should not share. Pages over 20,000 series cannot be shared.
