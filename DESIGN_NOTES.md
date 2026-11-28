# Saaya portal redesign

- Added one light and dark token system in `app/tokens.css`: warm neutral surfaces, deep green actions, semantic device states, a compact type scale, and restrained borders.
- Added reusable controls in `components/ui/Primitives.tsx` for buttons, inputs, status, battery, metrics, tables, tabs, dialogs, notifications, empty states, and chart framing.
- Rebuilt login, overview, device list, account, and the device snapshot around sensor values and data freshness. Offline and low battery devices appear first on Overview; the device list supports search, status filters, sorting, and mobile stacked rows.
- Replaced CSV export alerts with callback driven notifications. Kept Firebase queries, device ownership checks, routes, and export formats intact.
- Added loading, empty, stale data, and retry states. The detail view retains existing charts, raw readings, and summaries.

No new dependencies were added.
