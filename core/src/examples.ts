// Example pages with made-up names, generated so they stay small in the bundle.

export interface Example {
  id: string
  title: string
  story: string
  targets: number
  text: string
}

/** A small deterministic generator, so examples read the same on every load. */
function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

const hex = (r: () => number, n: number) => Array.from({ length: n }, () => Math.floor(r() * 16).toString(16)).join('')
const uuid = (r: () => number) => `${hex(r, 8)}-${hex(r, 4)}-4${hex(r, 3)}-a${hex(r, 3)}-${hex(r, 12)}`

function histogram(lines: string[], name: string, help: string, buckets: string[], sets: Record<string, string>[]) {
  lines.push(`# HELP ${name} ${help}`, `# TYPE ${name} histogram`)
  for (const set of sets) {
    const l = Object.entries(set).map(([k, v]) => `${k}="${v}"`).join(',')
    let c = 0
    for (const b of [...buckets, '+Inf']) lines.push(`${name}_bucket{${l}${l ? ',' : ''}le="${b}"} ${(c += 3)}`)
    lines.push(`${name}_sum{${l}} ${(c * 0.04).toFixed(3)}`, `${name}_count{${l}} ${c}`)
  }
}

function goRuntime(lines: string[]) {
  lines.push('# HELP go_gc_duration_seconds A summary of the wall-time pause (stop-the-world) duration in garbage collection cycles.', '# TYPE go_gc_duration_seconds summary')
  for (const q of ['0', '0.25', '0.5', '0.75', '1']) lines.push(`go_gc_duration_seconds{quantile="${q}"} 0.00004`)
  lines.push('go_gc_duration_seconds_sum 0.41', 'go_gc_duration_seconds_count 812')
  lines.push('# HELP go_goroutines Number of goroutines that currently exist.', '# TYPE go_goroutines gauge', 'go_goroutines 41')
  for (const m of ['alloc_bytes', 'heap_alloc_bytes', 'heap_idle_bytes', 'heap_inuse_bytes', 'heap_objects', 'heap_released_bytes', 'heap_sys_bytes', 'stack_inuse_bytes', 'sys_bytes'])
    lines.push(`# HELP go_memstats_${m} Go runtime memory statistic.`, `# TYPE go_memstats_${m} gauge`, `go_memstats_${m} 1.2e+07`)
  lines.push('# HELP process_cpu_seconds_total Total user and system CPU time spent in seconds.', '# TYPE process_cpu_seconds_total counter', 'process_cpu_seconds_total 912.4')
  lines.push('# HELP process_resident_memory_bytes Resident memory size in bytes.', '# TYPE process_resident_memory_bytes gauge', 'process_resident_memory_bytes 6.1e+07')
}

function checkout(): string {
  const r = rng(7)
  const lines: string[] = []
  const routes = ['/api/cart', '/api/checkout', '/healthz', '/api/products']
  const sets: Record<string, string>[] = []
  for (const method of ['GET', 'POST']) {
    for (const status of ['200', '404', '500']) {
      for (const p of routes) sets.push({ method, path: p, status })
      // Raw paths with order numbers: one series set per order seen since the pod started.
      for (let i = 0; i < 28; i++) sets.push({ method, path: `/api/orders/${4100000 + Math.floor(r() * 90000)}${r() < 0.4 ? '/items' : ''}`, status })
    }
  }
  histogram(lines, 'http_request_duration_seconds', 'Time to serve an HTTP request.', ['0.005', '0.01', '0.025', '0.05', '0.075', '0.1', '0.25', '0.5', '0.75', '1', '2.5', '5', '7.5', '10'], sets)
  lines.push('# HELP http_requests_in_flight Requests being served.', '# TYPE http_requests_in_flight gauge', 'http_requests_in_flight 3')
  lines.push('# HELP payment_attempts_total Payment attempts by provider and outcome.', '# TYPE payment_attempts_total counter')
  for (const provider of ['card', 'wallet', 'bank']) for (const outcome of ['ok', 'declined', 'error']) lines.push(`payment_attempts_total{provider="${provider}",outcome="${outcome}"} ${Math.floor(r() * 900)}`)
  lines.push('# HELP cart_items Items in a cart at checkout, by customer.', '# TYPE cart_items gauge')
  for (let i = 0; i < 140; i++) lines.push(`cart_items{customer_id="${uuid(r)}"} ${1 + Math.floor(r() * 9)}`)
  histogram(lines, 'db_query_duration_seconds', 'Database query time.', ['0.001', '0.005', '0.01', '0.05', '0.1', '0.5', '1'], ['select_cart', 'insert_order', 'update_stock'].map((query) => ({ query })))
  goRuntime(lines)
  return lines.join('\n') + '\n'
}

function tenants(): string {
  const r = rng(11)
  const lines: string[] = []
  lines.push('# HELP queue_depth Jobs waiting, per tenant and queue.', '# TYPE queue_depth gauge')
  for (let i = 0; i < 260; i++) for (const q of ['import', 'export']) lines.push(`queue_depth{tenant="${uuid(r)}",queue="${q}",service="jobs",env="prod"} ${Math.floor(r() * 40)}`)
  lines.push('# HELP login_failures_total Failed logins.', '# TYPE login_failures_total counter')
  for (let i = 0; i < 90; i++) lines.push(`login_failures_total{user="user${Math.floor(r() * 9000)}@corp.example",client_ip="203.0.113.${Math.floor(r() * 250)}",service="jobs",env="prod"} ${1 + Math.floor(r() * 4)}`)
  lines.push('# HELP job_runs_total Jobs run.', '# TYPE job_runs_total counter')
  for (const kind of ['import', 'export', 'report']) for (const result of ['ok', 'failed']) lines.push(`job_runs_total{kind="${kind}",result="${result}",service="jobs",env="prod"} ${Math.floor(r() * 5000)}`)
  lines.push('# HELP build_info Build facts.', '# TYPE build_info gauge', 'build_info{version="3.4.1",commit="9f2c1e0",service="jobs",env="prod"} 1')
  return lines.join('\n') + '\n'
}

function python(): string {
  const lines: string[] = []
  lines.push('# HELP api_requests Requests by endpoint and status.', '# TYPE api_requests counter')
  const eps = ['/v1/search', '/v1/items', '/v1/items/{id}', '/v1/users/{id}', '/v1/login', '/v1/logout', '/v1/feed']
  for (const e of eps) for (const s of ['200', '400', '401', '404', '500']) {
    lines.push(`api_requests_total{endpoint="${e}",status="${s}"} 12.0`, `api_requests_created{endpoint="${e}",status="${s}"} 1.7e+09`)
  }
  lines.push('# HELP api_latency_seconds Request latency.', '# TYPE api_latency_seconds summary')
  for (const e of eps) {
    for (const q of ['0.5', '0.9', '0.99']) lines.push(`api_latency_seconds{endpoint="${e}",quantile="${q}"} 0.03`)
    lines.push(`api_latency_seconds_sum{endpoint="${e}"} 41.2`, `api_latency_seconds_count{endpoint="${e}"} 1200.0`, `api_latency_seconds_created{endpoint="${e}"} 1.7e+09`)
  }
  lines.push('# HELP cache_hits Cache hits.', '# TYPE cache_hits counter', 'cache_hits_total 812.0', 'cache_hits_created 1.7e+09')
  lines.push('worker_busy 3', 'worker_idle 5')
  lines.push('# EOF')
  return lines.join('\n') + '\n'
}

function tidy(): string {
  const lines: string[] = []
  const sets: Record<string, string>[] = []
  for (const route of ['/orders/:id', '/orders', '/cart', '/healthz']) for (const method of ['GET', 'POST']) for (const code of ['2xx', '4xx', '5xx']) sets.push({ route, method, code })
  histogram(lines, 'http_server_duration_seconds', 'Time to serve a request, by route template.', ['0.025', '0.1', '0.25', '1', '2.5'], sets)
  lines.push('# HELP orders_placed_total Orders placed.', '# TYPE orders_placed_total counter', 'orders_placed_total{channel="web"} 1902', 'orders_placed_total{channel="app"} 3311')
  lines.push('# HELP build_info Build facts.', '# TYPE build_info gauge', 'build_info{version="2.1.0"} 1')
  return lines.join('\n') + '\n'
}

export const EXAMPLES: Example[] = [
  {
    id: 'checkout',
    title: 'A Go checkout service',
    story: 'Raw request paths with order numbers in a histogram with 14 buckets, and a gauge per customer. Scraped from 40 pods.',
    targets: 40,
    text: checkout(),
  },
  {
    id: 'tenants',
    title: 'A multi-tenant job runner',
    story: 'Queue depth per tenant, login failures per user and client IP, and service and env labels set in the app. Scraped from 12 pods.',
    targets: 12,
    text: tenants(),
  },
  {
    id: 'python',
    title: 'A Python API in OpenMetrics',
    story: 'Route templates are used properly, but every counter and summary carries a `_created` series, and two gauges have no TYPE.',
    targets: 8,
    text: python(),
  },
  {
    id: 'tidy',
    title: 'A tidy service',
    story: 'Route templates, status classes, five buckets and an info metric.',
    targets: 20,
    text: tidy(),
  },
]
