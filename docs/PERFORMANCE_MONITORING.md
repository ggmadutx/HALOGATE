# Performance Monitoring Setup

This guide provides comprehensive performance monitoring recommendations for the Halogate platform.

---

## Table of Contents

1. [Application Performance Monitoring (APM)](#apm)
2. [Database Monitoring](#database-monitoring)
3. [Frontend Performance](#frontend-performance)
4. [Infrastructure Monitoring](#infrastructure-monitoring)
5. [Alerting](#alerting)
6. [Metrics to Track](#metrics-to-track)

---

## Application Performance Monitoring (APM)

### Recommended Tools

1. **New Relic** - Comprehensive APM with transaction tracing
2. **Datadog APM** - Distributed tracing with infrastructure integration
3. **AppDynamics** - Enterprise-grade performance monitoring
4. **Open Source:** Prometheus + Grafana

### Quick Setup with New Relic

```bash
npm install newrelic
```

```javascript
// newrelic.js (root of project)
'use strict'

exports.config = {
  app_name: ['Halogate'],
  license_key: process.env.NEW_RELIC_LICENSE_KEY,
  logging: {
    level: 'info'
  },
  allow_all_headers: true,
  attributes: {
    exclude: [
      'request.headers.cookie',
      'request.headers.authorization',
      'request.headers.x-*'
    ]
  },
  distributed_tracing: {
    enabled: true
  }
}
```

```typescript
// server/index.ts (first line)
import 'newrelic';
// ... rest of imports
```

### Custom Transaction Instrumentation

```typescript
import newrelic from 'newrelic';

// Instrument DSAR processing
async function processDsar(dsarId: number) {
  return newrelic.startSegment('processDsar', true, async () => {
    const dsar = await fetchDsar(dsarId);
    const data = await collectData(dsar);
    const response = await generateResponse(data);
    return response;
  });
}

// Track custom metrics
newrelic.recordMetric('Custom/DSAR/ProcessingTime', processingTime);
newrelic.recordMetric('Custom/AI/TokensUsed', tokensUsed);
```

---

## Database Monitoring

### Built-in PostgreSQL Stats

```sql
-- Create monitoring views
CREATE VIEW slow_queries AS
SELECT
  query,
  calls,
  total_exec_time,
  mean_exec_time,
  max_exec_time,
  stddev_exec_time
FROM pg_stat_statements
WHERE mean_exec_time > 100  -- Queries averaging >100ms
ORDER BY total_exec_time DESC
LIMIT 50;

-- Query the view
SELECT * FROM slow_queries;
```

### Enable pg_stat_statements

```sql
-- In postgresql.conf
shared_preload_libraries = 'pg_stat_statements'

-- Create extension
CREATE EXTENSION pg_stat_statements;

-- Check if enabled
SELECT * FROM pg_extension WHERE extname = 'pg_stat_statements';
```

### Database Monitoring Dashboard

```typescript
// server/routes/admin/database-metrics.ts
import { db } from '../../db';

export async function getDatabaseMetrics() {
  // Connection pool stats
  const poolStats = {
    total: db.pool.totalCount,
    idle: db.pool.idleCount,
    waiting: db.pool.waitingCount,
  };

  // Cache hit ratio
  const cacheHitRatio = await db.execute(`
    SELECT
      sum(heap_blks_hit) / (sum(heap_blks_hit) + sum(heap_blks_read)) as ratio
    FROM pg_statio_user_tables
  `);

  // Table sizes
  const tableSizes = await db.execute(`
    SELECT
      tablename,
      pg_size_pretty(pg_total_relation_size(schemaname||'.'||tablename)) AS size
    FROM pg_tables
    WHERE schemaname = 'public'
    ORDER BY pg_total_relation_size(schemaname||'.'||tablename) DESC
    LIMIT 10
  `);

  // Active connections
  const activeConnections = await db.execute(`
    SELECT COUNT(*) as count
    FROM pg_stat_activity
    WHERE state = 'active'
  `);

  return {
    pool: poolStats,
    cacheHitRatio: cacheHitRatio.rows[0].ratio,
    tableSizes: tableSizes.rows,
    activeConnections: activeConnections.rows[0].count,
  };
}
```

---

## Frontend Performance

### Web Vitals Tracking

```typescript
// client/src/lib/web-vitals.ts
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

function sendToAnalytics(metric: any) {
  // Send to your analytics endpoint
  fetch('/api/analytics/vitals', {
    method: 'POST',
    body: JSON.stringify(metric),
    headers: { 'Content-Type': 'application/json' },
  });
}

// Track Core Web Vitals
getCLS(sendToAnalytics);
getFID(sendToAnalytics);
getFCP(sendToAnalytics);
getLCP(sendToAnalytics);
getTTFB(sendToAnalytics);
```

```typescript
// client/src/main.tsx
import './lib/web-vitals';
// ... rest of app
```

### Performance API

```typescript
// Track route changes
import { useEffect } from 'react';
import { useLocation } from 'wouter';

export function usePageTracking() {
  const [location] = useLocation();

  useEffect(() => {
    const navigationStart = performance.now();

    return () => {
      const duration = performance.now() - navigationStart;

      // Track page view duration
      fetch('/api/analytics/page-view', {
        method: 'POST',
        body: JSON.stringify({
          path: location,
          duration,
          timestamp: Date.now(),
        }),
      });
    };
  }, [location]);
}
```

### Bundle Size Monitoring

```bash
# Add to package.json scripts
"analyze": "vite build --mode analyze"
```

```typescript
// vite.config.ts
import { visualizer } from 'rollup-plugin-visualizer';

export default defineConfig({
  plugins: [
    // ... other plugins
    visualizer({
      open: true,
      gzipSize: true,
      brotliSize: true,
    }),
  ],
});
```

---

## Infrastructure Monitoring

### Docker Container Metrics

```yaml
# docker-compose.yml
services:
  cadvisor:
    image: gcr.io/cadvisor/cadvisor:latest
    container_name: cadvisor
    ports:
      - "8080:8080"
    volumes:
      - /:/rootfs:ro
      - /var/run:/var/run:ro
      - /sys:/sys:ro
      - /var/lib/docker/:/var/lib/docker:ro
```

### Node.js Process Metrics

```typescript
// server/lib/metrics.ts
import { EventEmitter } from 'events';

export class MetricsCollector extends EventEmitter {
  private interval: NodeJS.Timeout;

  start() {
    this.interval = setInterval(() => {
      const metrics = {
        timestamp: Date.now(),
        memory: process.memoryUsage(),
        cpu: process.cpuUsage(),
        uptime: process.uptime(),
        eventLoop: this.measureEventLoop(),
      };

      this.emit('metrics', metrics);
    }, 10000); // Collect every 10 seconds
  }

  stop() {
    clearInterval(this.interval);
  }

  private measureEventLoop(): number {
    const start = process.hrtime.bigint();
    setImmediate(() => {
      const delay = Number(process.hrtime.bigint() - start) / 1e6; // Convert to ms
      this.emit('eventLoopDelay', delay);
    });
    return 0;
  }
}

// Usage
const metricsCollector = new MetricsCollector();
metricsCollector.on('metrics', (metrics) => {
  logger.debug('Process Metrics', metrics);
});
metricsCollector.start();
```

---

## Alerting

### Alert Conditions

```typescript
// server/lib/alerts.ts
export interface AlertCondition {
  name: string;
  severity: 'info' | 'warning' | 'critical';
  condition: () => Promise<boolean>;
  message: string;
}

export const alertConditions: AlertCondition[] = [
  {
    name: 'High Memory Usage',
    severity: 'warning',
    condition: async () => {
      const usage = process.memoryUsage();
      return usage.heapUsed / usage.heapTotal > 0.85;
    },
    message: 'Memory usage exceeds 85%',
  },
  {
    name: 'Database Connection Pool Exhausted',
    severity: 'critical',
    condition: async () => {
      return db.pool.waitingCount > 10;
    },
    message: 'More than 10 queries waiting for database connections',
  },
  {
    name: 'High Error Rate',
    severity: 'critical',
    condition: async () => {
      const errorRate = await getErrorRate();
      return errorRate > 0.05; // 5% error rate
    },
    message: 'Error rate exceeds 5%',
  },
  {
    name: 'Slow API Response',
    severity: 'warning',
    condition: async () => {
      const p95 = await getP95ResponseTime();
      return p95 > 1000; // 1 second
    },
    message: 'p95 response time exceeds 1 second',
  },
];

// Check alerts periodically
setInterval(async () => {
  for (const alert of alertConditions) {
    if (await alert.condition()) {
      sendAlert(alert);
    }
  }
}, 60000); // Check every minute
```

### Integration with PagerDuty

```typescript
// server/lib/pagerduty.ts
import fetch from 'node-fetch';

export async function sendPagerDutyAlert(
  severity: 'info' | 'warning' | 'error' | 'critical',
  summary: string,
  details?: Record<string, any>
) {
  const response = await fetch('https://events.pagerduty.com/v2/events', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Token token=${process.env.PAGERDUTY_TOKEN}`,
    },
    body: JSON.stringify({
      routing_key: process.env.PAGERDUTY_ROUTING_KEY,
      event_action: 'trigger',
      payload: {
        summary,
        severity,
        source: 'halogate-api',
        custom_details: details,
      },
    }),
  });

  return response.json();
}
```

### Slack Notifications

```typescript
// server/lib/slack.ts
export async function sendSlackAlert(message: string, severity: 'info' | 'warning' | 'critical') {
  const color = {
    info: '#36a64f',
    warning: '#ff9800',
    critical: '#ff0000',
  }[severity];

  await fetch(process.env.SLACK_WEBHOOK_URL!, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      attachments: [
        {
          color,
          title: 'Halogate Alert',
          text: message,
          ts: Math.floor(Date.now() / 1000),
        },
      ],
    }),
  });
}
```

---

## Metrics to Track

### API Metrics

- **Request Rate:** Requests per second
- **Response Time:** p50, p95, p99 latencies
- **Error Rate:** 4xx and 5xx responses
- **Throughput:** Requests per minute
- **Endpoint Performance:** Per-route latencies

### Database Metrics

- **Query Performance:** Slow queries (>100ms)
- **Connection Pool:** Active, idle, waiting connections
- **Cache Hit Ratio:** Target >99%
- **Table Sizes:** Growth over time
- **Index Usage:** Unused indexes
- **Lock Waits:** Blocked queries

### Business Metrics

- **DSAR Processing Time:** Average time to complete
- **Compliance Score Changes:** Trends over time
- **Integration Success Rate:** Per connector
- **AI Token Usage:** Cost tracking
- **User Activity:** Active users, sessions
- **Policy Generation:** Success rate, time taken

### System Metrics

- **CPU Usage:** Per-process and overall
- **Memory Usage:** Heap, RSS, external
- **Event Loop Delay:** Node.js event loop lag
- **Garbage Collection:** GC pause times
- **Disk I/O:** Read/write operations
- **Network I/O:** Inbound/outbound bandwidth

---

## Dashboard Examples

### Grafana Dashboard (Prometheus Data Source)

```yaml
# prometheus.yml
scrape_configs:
  - job_name: 'halogate'
    static_configs:
      - targets: ['localhost:5000']
    metrics_path: '/metrics'
```

```typescript
// server/routes/metrics.ts
import { register, collectDefaultMetrics, Counter, Histogram } from 'prom-client';

// Collect default metrics
collectDefaultMetrics();

// Custom metrics
export const httpRequestDuration = new Histogram({
  name: 'http_request_duration_ms',
  help: 'Duration of HTTP requests in ms',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [10, 50, 100, 200, 500, 1000, 2000, 5000],
});

export const dsarProcessingDuration = new Histogram({
  name: 'dsar_processing_duration_seconds',
  help: 'DSAR processing time in seconds',
  buckets: [60, 300, 600, 1800, 3600],
});

// Expose metrics endpoint
app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.end(await register.metrics());
});
```

---

## Quick Start Checklist

- [ ] Enable pg_stat_statements for database monitoring
- [ ] Set up Web Vitals tracking in frontend
- [ ] Implement request logging with duration tracking
- [ ] Create /metrics endpoint for Prometheus
- [ ] Set up Grafana dashboards
- [ ] Configure alerting (Slack/PagerDuty)
- [ ] Monitor error rates in Sentry
- [ ] Track business metrics (DSAR completion time, etc.)
- [ ] Set up uptime monitoring (UptimeRobot, Pingdom)
- [ ] Configure log aggregation (CloudWatch, Datadog)

---

## Cost Optimization

Track metrics that impact costs:

- **AI API Calls:** OpenAI/Anthropic token usage
- **Database Size:** Storage costs
- **Bandwidth:** CDN and API data transfer
- **Compute:** Server CPU/memory usage
- **Log Volume:** Log storage costs

Set up alerts when costs approach budgets.

---

## Next Steps

1. Choose an APM tool (New Relic recommended for quick start)
2. Set up database monitoring dashboard
3. Implement Web Vitals tracking
4. Configure alerting for critical conditions
5. Review metrics weekly and adjust thresholds

**See also:**
- [DATABASE_OPTIMIZATION.md](./DATABASE_OPTIMIZATION.md) - Database performance tuning
- [FIXES_APPLIED.md](../FIXES_APPLIED.md) - Overview of all improvements
