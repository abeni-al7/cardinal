# Cardinal: specification

## Problem

A metrics bill, or a Prometheus that runs out of memory, is driven by one number: active time series. Every distinct combination of label values is a series, and a single careless label multiplies all the others. The usual culprits are well known (a `user_id` or `path` label carrying raw IDs, a histogram with forty buckets and five labels, an `instance` label on a metric scraped from two hundred pods), but they hide in a `/metrics` page that is thousands of lines long. Teams find them on the invoice.

## Users

Backend and platform engineers who add or review instrumentation, and whoever owns the Prometheus, Mimir or vendor bill.

## What it does

1. Read a Prometheus or OpenMetrics exposition, pasted or dropped as a file (the output of `curl host:port/metrics`). Read `# HELP`, `# TYPE` and `# UNIT` lines, samples with labels and escapes, histograms (`_bucket`, `_sum`, `_count`), summaries, and counters with `_total` and `_created`.
2. Count series per metric family, per label, and per label value, and how they multiply: the families that hold most of the series, and inside each, which label contributes the most distinct values.
3. Recognise values that grow without bound: UUIDs, long hex or numeric IDs, email addresses, IP addresses, raw URL paths with IDs in them, timestamps. Mark the labels carrying them.
4. Scale the page to the fleet: how many targets expose it (pods, instances) and, optionally, a price per thousand series the user enters. Show the total and what each family costs.
5. Findings, worst first: an unbounded label, a histogram whose buckets multiply a high-cardinality label, a label that never varies (wasted), metrics duplicated under two names, `_created` series that the backend may not need, families with no HELP or TYPE.
6. Suggested changes as Prometheus `metric_relabel_configs` (drop a label, rewrite path IDs to a placeholder, drop a family, keep fewer buckets) and the counts replayed on them, before and after.
7. Share a link (the counts and label names, with label values reduced to their shapes, never raw values) and Explain with the user's own Gemini key.
8. A CLI: `curl -s localhost:9090/metrics | cardinal check - --targets 40 --fail-on unbounded`.

## Out of scope

Querying a live Prometheus (the page reads what is pasted), series churn over time, and vendor-specific billing rules beyond a price per thousand series.

## Acceptance

An engineer can paste a metrics page and say, without opening Prometheus: how many series it makes across the fleet, which three labels cause most of them, which values will keep growing, and which relabel rules to add.
