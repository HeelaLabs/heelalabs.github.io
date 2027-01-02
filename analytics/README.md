# Heela Labs analytics

Cloudflare Web Analytics reports page views and visits for heelalabs.github.io.
The Worker records language filter selections, catalog link clicks and resource
link clicks in Workers Analytics Engine. Resource URLs contain only the origin
and path. Counts measure actions, including repeated clicks.

From this directory, run `node test.mjs` for the local tests and
`npx wrangler@4 deploy` to publish the collector. The public endpoint and Web
Analytics site token are configured in `../analytics.js`.

Use the Analytics Engine SQL API with a read-only account token to retrieve
the last 30 days of language activity.

```sql
SELECT blob2 AS language, blob1 AS action, SUM(_sample_interval) AS actions
FROM heela_catalog
WHERE timestamp >= NOW() - INTERVAL '30' DAY
GROUP BY language, action
ORDER BY actions DESC
```

For the most frequently opened resources, use this query.

```sql
SELECT blob2 AS language, blob3 AS resource, SUM(_sample_interval) AS clicks
FROM heela_catalog
WHERE timestamp >= NOW() - INTERVAL '30' DAY AND blob1 = 'resource'
GROUP BY language, resource
ORDER BY clicks DESC
LIMIT 50
```
