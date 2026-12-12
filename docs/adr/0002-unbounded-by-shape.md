# 0002: Call a label unbounded by the shape of its values, with its name as a fallback

## Context

What makes cardinality explode is a label whose values grow with traffic rather than with code: an ID, an email, an IP, a raw URL path. A count of distinct values alone cannot tell `status` with 5 values from `customer_id` with 5 values seen so far.

## Decision

Each value is classified by shape (UUID, long hex, a number of five or more digits, email, IP, timestamp, a path with an ID segment). A label is unbounded when at least three values and a fifth of them have one such shape. A label named like `user_id` or `session` counts too, but only once it has ten or more values, so a short fixed set such as `query="select_cart"` is never flagged by name alone. `le` and `quantile` are never flagged.

## Consequences

A label of free-text values that happen to be plain words (product names, for example) is not caught; the cabinet still shows it with its value count, and the heavy-family finding names the label with the most values. The rule is tested against both kinds of mistake in `core/test`.
