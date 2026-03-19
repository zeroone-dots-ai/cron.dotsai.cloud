# cron.dotsai.cloud

> Real-time cron job dashboard for prawn/seafood operations management.
>
> Production-grade, SSL/TLS secured, authenticated, with real-time monitoring, logging, and minimalist design.

## Quick Start

```bash
# Clone and install
git clone https://github.com/zeroone-dots-ai/cron.dotsai.cloud.git
cd cron.dotsai.cloud
npm install

# Configure environment
cp .env.example .env.local
# Edit .env.local with your credentials

# Start dev server
npm run dev
# Open http://localhost:3000

# Login
# Email: admin@dotsai.cloud
# Password: (set in Supabase)
```

## Features

✅ **Real-time Dashboard** — Live cron job monitoring with WebSocket updates
✅ **Job Management** — Create, edit, pause, delete scheduled tasks
✅ **Execution History** — View past runs, durations, success/failure
✅ **Logging** — Structured Winston logs with 30-day retention
✅ **Alerts** — Email (SendGrid) + Slack notifications on failures
✅ **RBAC** — Admin, Operator, Viewer roles with fine-grained permissions
✅ **SSL/TLS** — Vercel-managed HTTPS, auto-renewal
✅ **Audit Trail** — All actions logged with user, timestamp, IP
✅ **Dark Mode** — Minimalist design with teal accent (Deep Ocean palette)
✅ **Mobile Responsive** — Works on any device

## Architecture

```
Frontend (Next.js 14)
  ├── Auth (NextAuth.js)
  ├── Dashboard (React + Tailwind)
  ├── API routes
  └── WebSocket (Socket.IO)
        ↓
Backend Services
  ├── Supabase (PostgreSQL)
  ├── node-cron scheduler
  ├── Bull job queue
  ├── Winston logger
  └── Notifications (SendGrid + Slack)
```

## Environment Setup

### Required Services

1. **Supabase** — PostgreSQL database
   - Create project at https://supabase.com
   - Copy URL and API keys to `.env.local`
   - Run migrations: `npm run db:migrate`

2. **SendGrid** — Email notifications
   - Sign up at https://sendgrid.com
   - Create API key
   - Set `SENDGRID_API_KEY` in `.env.local`

3. **Slack** — Webhook notifications (optional)
   - Create webhook at https://api.slack.com/apps
   - Set `SLACK_WEBHOOK_URL` in `.env.local`

4. **Redis** — Job queue (optional, for high volume)
   - Install locally or use cloud service
   - Set `REDIS_URL` in `.env.local`

5. **Sentry** — Error tracking (optional)
   - Create project at https://sentry.io
   - Set `SENTRY_DSN` in `.env.local`

### Local Development

```bash
# Start dev server with hot reload
npm run dev

# Type checking in parallel
npm run type-check

# Run linter
npm run lint

# Run tests
npm test

# Tail logs
npm run logs:tail
```

## Cron Jobs

### View All Jobs

```bash
npm run jobs:list
```

### Add New Job

1. **Define in registry:**
   ```typescript
   // lib/jobs/registry.ts
   NEW_JOB: {
     id: 'job_009',
     name: 'My Task',
     schedule: '0 10 * * *', // 10 AM daily
     handler: 'myTaskHandler',
     retryAttempts: 3
   }
   ```

2. **Create handler:**
   ```typescript
   // lib/jobs/handlers/myTaskHandler.ts
   export async function myTaskHandler(context) {
     logger.info('Starting task');
     // Your logic
     return { success: true };
   }
   ```

3. **Register in executor:**
   ```typescript
   // lib/jobs/executor.ts
   import { myTaskHandler } from './handlers/myTaskHandler';
   const handlers = { myTaskHandler, ... };
   ```

### Job Status

Check dashboard at `/dashboard/jobs` or query API:

```bash
curl -H "Authorization: Bearer $TOKEN" \
  https://cron.dotsai.cloud/api/jobs
```

## Logging

Logs are written to `logs/` directory (git-ignored).

### View Logs

**Real-time tail:**
```bash
npm run logs:tail
```

**In browser:**
- Go to `/dashboard/logs`
- Filter by job, date range, level
- Export as CSV

**Direct access:**
```bash
tail -f logs/combined_2026-03-19.log
```

## Deployment

### Prerequisites

- [ ] Vercel account (free tier sufficient)
- [ ] GitHub repo connected
- [ ] Environment variables configured in Vercel

### Deploy to Vercel

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy (uses vercel.json)
vercel --prod

# Check deployment logs
vercel logs
```

**Or use GitHub integration:**
1. Push to GitHub
2. Vercel auto-deploys on push to `main`
3. Check https://vercel.com/dashboard

### Post-Deployment

1. Verify SSL: https://cron.dotsai.cloud (should show 🔒)
2. Check health: https://cron.dotsai.cloud/api/health
3. Test auth: Login at https://cron.dotsai.cloud/auth/login
4. Monitor: Check `/dashboard` for active jobs

## Security

### Authentication

- **Method:** NextAuth.js with Supabase
- **Sessions:** JWT-based, 7-day expiration
- **Password:** Hashed with bcrypt, 12 rounds
- **2FA:** Optional (setup in account settings)

### Authorization

Three roles with different permissions:

| Action | Admin | Operator | Viewer |
|--------|-------|----------|--------|
| Create job | ✅ | ❌ | ❌ |
| Edit job | ✅ | ❌ | ❌ |
| Delete job | ✅ | ❌ | ❌ |
| Pause job | ✅ | ✅ | ❌ |
| View logs | ✅ | ✅ (own) | ✅ (summary) |
| View alerts | ✅ | ✅ | ❌ |
| Manage users | ✅ | ❌ | ❌ |

### HTTPS

- **Protocol:** TLS 1.3 (Vercel + Let's Encrypt)
- **Renewal:** Automatic every 90 days
- **HSTS:** Enabled (1 year)
- **Headers:** CSP, X-Frame-Options, X-Content-Type-Options set

### Secrets

Never commit:
- `.env.local` (add to `.gitignore`)
- API keys or passwords
- Database credentials
- Webhook URLs

Use Vercel environment variables instead.

## API Reference

### Jobs

**List all jobs:**
```bash
GET /api/jobs
Authorization: Bearer <token>
```

**Get single job:**
```bash
GET /api/jobs/:id
Authorization: Bearer <token>
```

**Create job:**
```bash
POST /api/jobs
Authorization: Bearer <token>
Content-Type: application/json

{
  "name": "Daily Report",
  "schedule": "0 23 * * *",
  "handler": "reportGeneration",
  "retryAttempts": 3
}
```

**Execute job immediately:**
```bash
POST /api/jobs/:id/execute
Authorization: Bearer <token>
```

**Pause job:**
```bash
POST /api/jobs/:id/pause
Authorization: Bearer <token>
```

**Resume job:**
```bash
POST /api/jobs/:id/resume
Authorization: Bearer <token>
```

### Logs

**Get logs:**
```bash
GET /api/logs?jobId=job_001&limit=50&offset=0
Authorization: Bearer <token>
```

## Monitoring

### Health Check

```bash
curl https://cron.dotsai.cloud/api/health
```

Response:
```json
{
  "status": "healthy",
  "uptime": 1234567,
  "database": "connected",
  "redis": "connected",
  "jobs_active": 8,
  "jobs_failed_24h": 2,
  "timestamp": "2026-03-19T14:32:45Z"
}
```

### Alerts

**Configure via `/dashboard/alerts`:**
- Email on job failure
- Slack on job failure + retry
- Daily summary email
- Webhook on critical job

## Troubleshooting

### Jobs not running

Check:
1. Job enabled in dashboard
2. Cron syntax valid (use https://crontab.guru)
3. Logs for errors: `npm run logs:tail`
4. Redis connection if using queue

### Auth issues

- Clear browser cookies
- Verify `NEXTAUTH_SECRET` is set
- Check Supabase connection
- Look for errors in `/api/auth/signin` console

### High latency

- Check DB indexes
- Paginate logs (limit to 50)
- Enable caching in Tailwind
- Monitor function execution time in Vercel

### Deployment stuck

- Check build logs: `vercel logs`
- Verify environment variables in Vercel UI
- Clear `.next` cache: `rm -rf .next`
- Rebuild: `vercel --prod --yes`

## Development

### File Structure

```
app/              Next.js app directory (pages & API)
components/       React components
lib/              Utilities, services, configs
styles/           CSS & Tailwind
public/           Static assets
```

### Code Style

- **Type:** TypeScript everywhere
- **Format:** Prettier (run on save)
- **Lint:** ESLint (run `npm run lint`)
- **Tests:** Jest (run `npm test`)

### Git Workflow

1. Branch: `feature/job-name` or `fix/issue-name`
2. Commit: Follow conventional commits
3. PR: Request review
4. Merge: Squash into main
5. Deploy: Auto-deploys via Vercel

### Testing

```bash
# Watch mode
npm test

# Coverage report
npm test -- --coverage

# Single run
npm test -- --testPathPattern="jobs"
```

## Performance

### Benchmarks (Target)

- **FCP:** < 2s
- **LCP:** < 3s
- **CLS:** < 0.1
- **TTL:** < 4s

### Optimizations

- Next.js Image optimization
- Code splitting per route
- Tailwind CSS purging
- Database query optimization
- Redis caching layer

Check Lighthouse:
```bash
npm run build
npm start
# Open http://localhost:3000
# DevTools → Lighthouse
```

## Contributing

1. Read `CLAUDE.md` for full rules
2. Create branch: `git checkout -b feature/xyz`
3. Write tests for new features
4. Ensure linting passes: `npm run lint`
5. Submit PR with description

## Support

- **Email:** meet.deshani@dotsai.cloud
- **Slack:** #cron-incidents
- **GitHub Issues:** https://github.com/zeroone-dots-ai/cron.dotsai.cloud/issues
- **Status Page:** https://status.dotsai.cloud

## License

Proprietary — ZeroOne D.O.T.S AI

---

**Built with ❤️ by Meet Deshani**

[Live Dashboard](https://cron.dotsai.cloud) · [API Docs](https://cron.dotsai.cloud/api) · [GitHub](https://github.com/zeroone-dots-ai/cron.dotsai.cloud)
