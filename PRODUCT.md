# Product

<!-- impeccable:product-schema 1 -->

> Inferred from the owner's brief ("use the default choices"; the owner is away and asked for the work to continue without them); no interview was run. Facts marked (inferred) are open to correction.

## Platform

web

## Stack

delegated: a TypeScript core package (Prometheus and OpenMetrics exposition parser, series counts per family and label, ID-shape detection, a subset of Prometheus relabeling, findings with suggested metric_relabel_configs, a share format that replaces every label value with a stand-in of the same shape) that runs in the browser, in a Node CLI and in tests. React + Vite frontend, static. A small Go API stores shared cases for 30 days in Neon Postgres. Gemini is called from the browser with the user's own key.

## Users

Backend and platform engineers who add or review instrumentation, and whoever owns the Prometheus, Mimir or vendor metrics bill. Often arriving after "Prometheus ran out of memory" or "the metrics invoice doubled". They know what a label is; few can say which one of theirs multiplies the rest. (inferred)

## Product Purpose

Cardinal reads a /metrics page and shows where the series come from: which metric families hold most of them, which label inside each multiplies the rest, which values grow with traffic (IDs, emails, IPs, raw paths), and what that is across the fleet and, with a price, per month. It suggests relabel rules and replays the page through them. Success: in two minutes an engineer knows the three labels that cost the most and has the rules to paste into the scrape config.

## Positioning

The bill and the TSDB status page say how many series there are. Cardinal says which label made them, before the page is ever scraped, and shows the rules working.

## Operating Context

A browser tab beside a pull request that adds metrics, or beside a cost review. Input is pasted from `curl host:port/metrics` or dropped as a file. A shared link goes into the PR or the cost ticket. In CI the same check runs as `cardinal check - --fail-on unbounded`.

## Capabilities and Constraints

- Pages up to 8 MB and 400,000 series, counted in the page.
- Pages never leave the tab unless the user shares (names kept, every label value replaced by a stand-in of the same shape) or asks for an explanation (names and counts only).
- Fleet size and price per thousand series are typed by the user; nothing is assumed about a vendor's billing.
- Built-in examples are generated pages with made-up names.
- AI is optional and uses the user's own Gemini key.

## Evidence on Hand

No users or testimonials. Behaviour is fixed by tests: on the checkout example, raw order paths and customer IDs are found first and the suggested rules cut the page by more than four fifths; the path rewrite gives the same result in JavaScript and in Go's regexp, which Prometheus uses; a short fixed set of values is never called unbounded by label name alone; a shared page reproduces counts and findings with no real value in it.

## Product Principles

1. Name the label, not just the metric.
2. Every count is shown for one scrape and for the fleet.
3. A rule is shown working on the page before it is offered.
4. No real label value leaves the tab.

## Accessibility & Inclusion

WCAG 2.2 AA. Every chart has a table beside or under it with the same numbers. Severity is told by words, never colour alone. Reduced motion respected. Keyboard reachable throughout.
