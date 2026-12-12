# 0003: Suggest relabel rules and replay them on the page

## Context

The lasting fix is in the code that records the metric, but the fastest relief is in the scrape config. A suggested rule that is subtly wrong (a regex that does not anchor, a replacement that leaves the label) is worse than none.

## Decision

`core/src/relabel.ts` implements the part of Prometheus relabeling the suggestions use (`replace`, `drop`, `keep`, `labeldrop`), with Prometheus' semantics: regexes are anchored, source labels are joined with `;`, an empty replacement deletes the label. Every suggested rule is applied to the page and the after counts come from that run, not from arithmetic. The path rewrite regexes were checked to give the same results in Go's `regexp`, which Prometheus uses.

To remove a label from one family only, the rule matches `__name__` and writes an empty value, rather than `labeldrop`, which would apply to every metric in the job.

## Consequences

Rules for paths rewrite one ID segment per rule (Prometheus regexes match whole values), so the page emits as many rules as the longest path has IDs, up to four.
