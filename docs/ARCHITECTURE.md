# Cardinal: architecture

Cardinal has three parts. The core does all the work and runs wherever JavaScript does; the web page and the CLI are two ways to drive it; a small Go server stores shared links.

## core (TypeScript, no runtime dependencies)

- `parse.ts` reads the Prometheus text format and OpenMetrics: HELP, TYPE and UNIT lines, label escapes, quoted metric names, timestamps and exemplars. Samples are grouped into families (a histogram's `_bucket`, `_sum`, `_count` and `_created` belong to it) and each distinct name and label set counts once. Lines it cannot read are reported with their line number and skipped.
- `count.ts` counts series per family and, for each label, how many distinct values it has and how many series would merge if it were removed from that family. That second number is what "the label that multiplies the rest" means in practice.
- `shapes.ts` classifies values (UUID, hex or numeric ID, email, IP, timestamp, path with IDs) and decides when a label is unbounded (ADR 0002).
- `relabel.ts` is the part of Prometheus relabeling the suggestions need (ADR 0003).
- `findings.ts` turns counts into findings, worst first: unbounded labels, histograms with many buckets on a large share of the page, a family that dominates a large page, `_created` series, labels that never change, identity labels set by the app, and families without TYPE. Each finding carries the rules that fix it, if any.
- `report.ts` runs it all, replays the page through the rules for the after counts and what each finding saves, and multiplies by the fleet (targets, price per thousand series).
- `share.ts` writes the stand-in page for a shared link (ADR 0004). `text.ts` and `cli.ts` are the CI face: `cardinal check page.txt --targets 40 --fail-on unbounded`.

## web (React and Vite, static)

The page calls the core on every edit, a beat behind the typing (`useDeferredValue`). Nothing is fetched to count. Share posts the stand-in case to the server; Explain sends names, counts and shapes to Gemini with the user's own key, from the browser.

## server (Go, Neon Postgres)

The same server as the other projects in this repository: an origin allow-list, JSON only, a 2.5 MB body limit, per-address rate limits, random ids, a delete key stored as a hash, and rows that expire after 30 days. What is specific to Cardinal is the case check in `internal/api/case.go`, which accepts only stand-in pages. The API's database role cannot change the schema (ADR 0005).

## What is deliberately missing

No live connection to Prometheus, no series churn over time, no vendor-specific pricing. Each would need credentials or history the page does not have.
