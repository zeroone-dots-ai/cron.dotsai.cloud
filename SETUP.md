# Setup Guide — cron.dotsai.cloud

Complete step-by-step setup for deploying the prawn/seafood cron dashboard.

---

## Phase 1: Prerequisites (30 minutes)

### 1.1 Accounts & Services

Before starting development, create these accounts:

**Required:**
- [ ] **GitHub** — https://github.com (store repo)
- [ ] **Vercel** — https://vercel.com (deploy frontend)
- [ ] **Supabase** — https://supabase.com (PostgreSQL database)
- [ ] **SendGrid** — https://sendgrid.com (email notifications)

**Optional but recommended:**
- [ ] **Slack** — https://slack.com (alert webhooks)
- [ ] **Sentry** — https://sentry.io (error tracking)
- [ ] **Redis** — https://redis.com (job queue for high volume)

### 1.2 Local Development Tools

Install on your MacBook:

```bash
# Node.js & npm (required)
brew install node@20

# Verify installation
node --version  # Should be 20.x
npm --version   # Should be 10.x

# Optional: Volta for Node version management
brew install volta
volta install node@20

# Docker Desktop (for local services)
# Download from https://www.docker.com/products/docker-desktop

# Vercel CLI (for deployments)
npm install -g vercel

# Git (should already be installed)
git --version
```

---

## Phase 2: Supabase Setup (20 minutes)

### 2.1 Create Supabase Project

1. Go to https://supabase.com → **New Project**
2. Set up:
   - **Project name:** `cron-dotsai-cloud`
   - **Database password:** Use strong password (store in 1Password/Vault)
   - **Region:** Choose closest to you (e.g., us-west-1 for US)
3. Wait for database to initialize (2-3 minutes)
4. Copy these values to `.env.local`:
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
   SUPABASE_SERVICE_ROLE_KEY=eyJ...
   ```

### 2.2 Create Database Tables

1. Go to **SQL Editor** in Supabase
2. Run this migration:

```sql
-- Users table (extends NextAuth default)
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT DEFAULT 'viewer', -- 'admin' | 'operator' | 'viewer'
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Cron jobs table
CREATE TABLE cron_jobs (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  schedule TEXT NOT NULL,
  handler TEXT NOT NULL,
  enabled BOOLEAN DEFAULT true,
  retry_attempts INTEGER DEFAULT 3,
  retry_delay_ms INTEGER DEFAULT 5000,
  timeout_ms INTEGER DEFAULT 60000,
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT now(),
  updated_at TIMESTAMP DEFAULT now()
);

-- Job executions table
CREATE TABLE job_executions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id TEXT REFERENCES cron_jobs(id) ON DELETE CASCADE,
  status TEXT, -- 'pending' | 'running' | 'success' | 'failed'
  started_at TIMESTAMP,
  ended_at TIMESTAMP,
  duration_ms INTEGER,
  error_message TEXT,
  created_at TIMESTAMP DEFAULT now()
);

-- Logs table
CREATE TABLE logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id TEXT REFERENCES cron_jobs(id) ON DELETE CASCADE,
  execution_id UUID REFERENCES job_executions(id) ON DELETE CASCADE,
  level TEXT, -- 'error' | 'warn' | 'info' | 'debug' | 'trace'
  message TEXT,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT now()
);

-- Alerts table
CREATE TABLE alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id TEXT REFERENCES cron_jobs(id) ON DELETE CASCADE,
  alert_type TEXT, -- 'email' | 'slack' | 'webhook'
  recipient TEXT,
  triggered_at TIMESTAMP,
  sent_at TIMESTAMP,
  status TEXT, -- 'pending' | 'sent' | 'failed'
  created_at TIMESTAMP DEFAULT now()
);

-- Create indexes
CREATE INDEX idx_jobs_enabled ON cron_jobs(enabled);
CREATE INDEX idx_executions_job_id ON job_executions(job_id);
CREATE INDEX idx_executions_created_at ON job_executions(created_at DESC);
CREATE INDEX idx_logs_job_id ON logs(job_id);
CREATE INDEX idx_logs_created_at ON logs(created_at DESC);
CREATE INDEX idx_alerts_job_id ON alerts(job_id);

-- Enable RLS (Row Level Security)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE cron_jobs ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_executions ENABLE ROW LEVEL SECURITY;
ALTER TABLE logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE alerts ENABLE ROW LEVEL SECURITY;
```

### 2.3 Insert First User

```sql
INSERT INTO users (email, password_hash, role) VALUES (
  'admin@dotsai.cloud',
  '$2b$12$...',  -- bcrypt hash of "changeme" (generate in Node)
  'admin'
);
```

To generate password hash:
```bash
node -e "const bcrypt = require('bcrypt'); console.log(bcrypt.hashSync('changeme', 12))"
```

---

## Phase 3: SendGrid Setup (10 minutes)

### 3.1 Create SendGrid Account & API Key

1. Go to https://sendgrid.com → **Sign Up**
2. Verify email
3. Go to **Settings → API Keys → Create API Key**
4. Name it: `cron-dotsai-cloud`
5. Copy key to `.env.local`:
   ```
   SENDGRID_API_KEY=SG.xxx
   ALERT_EMAIL=ops@dotsai.cloud
   ALERT_EMAIL_FROM=noreply@cron.dotsai.cloud
   ```

### 3.2 Verify Sender Domain (optional but recommended)

1. Go to **Settings → Sender Authentication**
2. Verify domain: `cron.dotsai.cloud`
3. Follow DNS setup instructions
4. Verification takes 24 hours

---

## Phase 4: Local Development (15 minutes)

### 4.1 Clone Repository

```bash
cd ~/Desktop
git clone https://github.com/zeroone-dots-ai/cron.dotsai.cloud.git
cd cron.dotsai.cloud
```

### 4.2 Install Dependencies

```bash
npm install
# Should complete in 1-2 minutes
```

### 4.3 Configure Environment

```bash
cp .env.example .env.local

# Edit .env.local with your values:
# - NEXTAUTH_SECRET: Generate with: openssl rand -base64 32
# - NEXT_PUBLIC_SUPABASE_URL: From Supabase dashboard
# - NEXT_PUBLIC_SUPABASE_ANON_KEY: From Supabase dashboard
# - SUPABASE_SERVICE_ROLE_KEY: From Supabase settings
# - SENDGRID_API_KEY: From SendGrid
# - SLACK_WEBHOOK_URL: (optional) From Slack
```

### 4.4 Start Development Server

```bash
npm run dev

# Output should show:
# ▲ Next.js 14.1.0
# - Local:        http://localhost:3000
# - Environments: .env.local
#
# ✓ Ready in 1.2s
```

### 4.5 Test Login

1. Open http://localhost:3000
2. You should redirect to `/dashboard`
3. If not logged in, redirect to `/auth/login`
4. Login with:
   - Email: `admin@dotsai.cloud`
   - Password: `changeme`

---

## Phase 5: Cron Jobs Setup (20 minutes)

### 5.1 Add Your First Job

1. Navigate to `/dashboard/jobs`
2. Click **Create Job**
3. Fill in:
   - **Name:** `Daily Inventory Sync`
   - **Schedule:** `0 6 * * *` (6 AM daily)
   - **Handler:** `inventorySync`
   - **Retry Attempts:** 3
4. Click **Create**

### 5.2 Create Job Handler

Create file: `lib/jobs/handlers/inventorySync.ts`

```typescript
import { logger } from '@/lib/logger';

export async function inventorySync(context: any) {
  const { jobId, startTime } = context;

  logger.info(`Starting job ${jobId}`);

  try {
    // Your logic here
    const warehouseData = await fetch('https://warehouse-api.example.com/inventory');
    const data = await warehouseData.json();

    logger.info(`Synced ${data.count} items`);

    return {
      success: true,
      message: `Synced ${data.count} items`,
      syncedAt: new Date()
    };
  } catch (error) {
    logger.error(`Job ${jobId} failed`, error);
    throw error; // Will trigger retry
  }
}
```

### 5.3 Register Handler

Edit `lib/jobs/executor.ts`:

```typescript
import { inventorySync } from './handlers/inventorySync';

const handlers = {
  inventorySync,
  // ... other handlers
};
```

---

## Phase 6: Deployment to Vercel (30 minutes)

### 6.1 Push to GitHub

```bash
git add .
git commit -m "Initial setup: cron dashboard project"
git push origin main
```

### 6.2 Connect to Vercel

1. Go to https://vercel.com/dashboard
2. Click **Add New → Project**
3. Select GitHub repository: `cron.dotsai.cloud`
4. Click **Import**

### 6.3 Configure Environment Variables

In Vercel project settings → **Environment Variables**, add:

```
NEXTAUTH_URL=https://cron.dotsai.cloud
NEXTAUTH_SECRET=<your-secret>
NEXT_PUBLIC_SUPABASE_URL=<url>
NEXT_PUBLIC_SUPABASE_ANON_KEY=<key>
SUPABASE_SERVICE_ROLE_KEY=<key>
SENDGRID_API_KEY=<key>
SLACK_WEBHOOK_URL=<url> (optional)
LOG_LEVEL=info
SENTRY_DSN=<dsn> (optional)
```

### 6.4 Deploy

1. Click **Deploy**
2. Wait for build to complete (3-5 minutes)
3. Visit: https://cron.dotsai.cloud
4. You should see login page

### 6.5 Set Custom Domain

1. In Vercel → **Settings → Domains**
2. Add domain: `cron.dotsai.cloud`
3. Follow DNS setup instructions
4. SSL certificate auto-generated by Let's Encrypt

---

## Phase 7: Monitoring & Alerts (15 minutes)

### 7.1 Configure Email Alerts

1. Go to `/dashboard/alerts`
2. Add alert:
   - **Type:** Email
   - **Recipient:** ops@dotsai.cloud
   - **Trigger:** Job failure
   - **Save**

### 7.2 Configure Slack (optional)

1. Create Slack workspace channel: `#cron-alerts`
2. Create incoming webhook:
   - Go to https://api.slack.com/apps
   - **Create New App → From scratch**
   - Name: `Cron Dashboard`
   - Select workspace
   - **Incoming Webhooks → Add New Webhook to Workspace**
   - Select channel: `#cron-alerts`
   - Copy webhook URL to `.env.local`:
     ```
     SLACK_WEBHOOK_URL=https://hooks.slack.com/services/T.../B.../xxx
     ```

### 7.3 Set Up Monitoring

1. Test health endpoint:
   ```bash
   curl https://cron.dotsai.cloud/api/health
   ```

2. View logs in production:
   ```bash
   vercel logs cron-dotsai-cloud
   ```

---

## Phase 8: Verification Checklist

Ensure everything is working:

- [ ] Local dev server runs (`npm run dev`)
- [ ] Can login to dashboard
- [ ] Can view/create cron jobs
- [ ] Jobs execute on schedule
- [ ] Logs visible in `/dashboard/logs`
- [ ] Email alerts configured
- [ ] Slack alerts working (optional)
- [ ] Production deployment live
- [ ] SSL certificate valid (green lock icon)
- [ ] Health check passes: `/api/health`

---

## Troubleshooting

### Port 3000 Already in Use

```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>

# Then restart
npm run dev
```

### Database Connection Failed

1. Check `SUPABASE_URL` and keys in `.env.local`
2. Verify Supabase project is running
3. Check firewall/VPN
4. Test connection:
   ```bash
   node -e "const { createClient } = require('@supabase/supabase-js'); \
     const client = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY); \
     client.from('users').select('*').then(r => console.log(r))"
   ```

### Vercel Deployment Fails

1. Check build logs: `vercel logs --follow`
2. Verify all env vars set in Vercel UI
3. Ensure package.json has all required dependencies
4. Try rebuild: `vercel --prod --yes`

### NextAuth Login Not Working

1. Clear browser cookies
2. Verify `NEXTAUTH_SECRET` is set
3. Check database user exists
4. Review logs: `npm run logs:tail`

---

## Next Steps

1. **Configure more jobs** — Add inventory sync, temperature monitor, order processing
2. **Set up monitoring** — Configure Sentry for error tracking
3. **Customize UI** — Update colors, branding in `styles/globals.css`
4. **Add team members** — Invite operators/viewers in `/dashboard/settings`
5. **Document SOPs** — Create runbooks for common issues
6. **Set up backups** — Enable daily Supabase backups
7. **Monitor costs** — Check Vercel & Supabase billing monthly

---

## Support

- **Full Documentation:** See `CLAUDE.md` in project root
- **Architecture:** See `README.md`
- **Help:** Meet Deshani — meet.deshani@dotsai.cloud

---

**Status:** Ready for Development ✅

Start with Phase 1 prerequisites, then work through phases 2-8 sequentially.
Estimated total time: **2.5-3 hours** for complete setup.
