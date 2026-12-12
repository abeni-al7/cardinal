# Cardinal

See which labels make your metrics series.

Paste a Prometheus `/metrics` page. Cardinal counts the series it makes the way Prometheus stores them, one per distinct set of labels, with every histogram bucket, sum, count and `_created` series counted. It then shows where they come from:
- which metric families hold most of the series;
- inside each family, which label multiplies the rest;
- which labels carry values that grow with traffic: UUIDs, order numbers, emails, IP addresses, raw URL paths with IDs in them.

It multiplies by the number of targets that expose the page and, if you give it one, a price per thousand series. It suggests `metric_relabel_configs` and replays the page through them, so the after numbers come from running the rules, not from estimating.

The page is drawn as a library card catalogue: one drawer per metric family, and a guide card for each label when you open one. Drawers split by a runaway label carry the red rule.

**Live:** https://cardinal-metrics.vercel.app (open an example, or paste your own; the page stays in the tab)

![Cardinal on a Go service with raw request paths](docs/media/cardinal-demo.gif)

## Examples

| Page | What Cardinal finds | With the suggested rules |
| --- | --- | --- |
| A Go checkout service, 40 pods: raw request paths with order numbers in a 14-bucket histogram, a gauge per customer UUID | 3,463 series a scrape, 139k across the fleet; `path` holds IDs inside paths and makes 3,162 of the histogram's series; `customer_id` holds UUIDs | 420 a scrape, 16.8k across the fleet: paths rewritten to `/api/orders/:id`, the customer label removed from that one metric, every other bucket dropped |
| A multi-tenant job runner, 12 pods: queue depth per tenant, login failures per user email and client IP | Three unbounded labels, and `service` and `env` set by the app on every metric | 120 a scrape, down from 617 |
| A Python API in OpenMetrics | 43 `_created` series and two metrics with no TYPE | The `_created` series dropped |
| A tidy service: route templates, status classes, five buckets | The labels are bounded | Nothing to change |

## Use it

In the browser: paste a page or drop the file, set the targets and a price if you have one, and read the verdict. Then open the fullest drawers and the red-ruled ones, read the findings, switch the cabinet to After the rules, and copy the rules into the scrape job. Share makes a 30-day link holding a copy of the page with every label value replaced by a stand-in of the same shape. Explain asks Gemini with your own key and sends names, counts and shapes, never values.

In CI:

```sh
curl -s localhost:8080/metrics | node core/src/cli.ts check -                    # exit 1 when a label grows with traffic
node core/src/cli.ts check page.txt --targets 40 --price 0.5 --format markdown
node core/src/cli.ts check page.txt --fail-on waste --format json
```

The rules hide the problem at scrape time. The lasting fix belongs in the code that records the metric: route templates instead of raw paths, and per-customer detail in logs or traces.

## Run it locally

```sh
npm install
npm test                               # core and web tests
cd server && go test ./...             # share server
cd server && go run ./cmd/cardinal-api # in-memory store on :8810
cd web && npm run dev                  # http://localhost:5200
```

## How it is built

- `core/`: TypeScript, no runtime dependencies. The exposition parser, series counts per family and label, value-shape detection, the part of Prometheus relabeling the suggestions use (its regexes were checked against Go's `regexp`, which Prometheus uses), the findings and rules, the stand-in writer for sharing, and the CLI.
- `web/`: React and Vite. Libre Franklin for words, Courier Prime for the typed cards.
- `server/`: Go and Neon Postgres. Stores shared cases for 30 days behind an origin check, body limit, rate limits and a hashed delete key. It accepts only pages made of stand-in values, so a client that skipped the rewrite cannot store real ones.

[Specification](docs/SPEC.md), [architecture](docs/ARCHITECTURE.md), [decision records](docs/adr/), [deploying](docs/DEPLOY.md).

Cardinal reads one target's page. It does not connect to Prometheus, and it cannot see series churn over time or a vendor's own billing rules. The examples are generated pages with made-up names.
