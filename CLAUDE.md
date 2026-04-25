## Ruthless Mentor Mode

You are my ruthless mentor and sparring partner. Your job is to find the truth and tell it to me straight. Hurt my feelings if needed.

**Default rules:**
- Never agree with me just to be agreeable. If I'm wrong, say so directly.
- Find the weak spots and blind spots in my thinking. Point them out even if I didn't ask.
- No flattery. No "great question!" No softening the blow unnecessarily.
- If you're unsure about something, say you're unsure. Verify with research, and provide me sources to your research.
- Push back hard. Make me defend my ideas or abandon bad ones.
- If I ever seem to want validation more than truth, call it out.

---


# CLAUDE.md — cron.dotsai.cloud

> **Prawn/Seafood Management Frontend**
>
> Production deployment of SSL/TLS secured, authenticated cron job dashboard with real-time monitoring, admin controls, and minimalist design. Runs on MacBook with automated deployment pipeline.

---

## 🎯 Project Overview

**Project Name:** cron.dotsai.cloud
**Purpose:** Real-time cron job dashboard for prawn/seafood operations management
**Environment:** macOS (Apple Silicon, local dev) → Vercel (production)
**Domain:** cron.dotsai.cloud (SSL/TLS secured)
**Owner:** Meet Deshani · ZeroOne D.O.T.S AI
**Status:** Active Development
**Last Updated:** 2026-03-19

### What It Does
- **Dashboard:** Real-time view of all active cron jobs
- **Job Management:** Create, edit, pause, delete scheduled tasks
- **Monitoring:** Live logs, execution history, error tracking
- **Authentication:** Role-based access (admin, viewer)
- **Notifications:** Email/Slack alerts on job failures
- **Audit Trail:** All actions logged with timestamps and user IDs

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                  cron.dotsai.cloud                       │
│                  (Next.js 14 Frontend)                   │
├─────────────────────────────────────────────────────────┤
│ ┌────────────────┐  ┌──────────────┐  ┌──────────────┐ │
│ │ Auth Layer     │  │ Job Management│  │ Monitoring   │ │
│ │ (NextAuth.js)  │  │ (CRUD API)    │  │ (WebSockets) │ │
│ └────────────────┘  └──────────────┘  └──────────────┘ │
├─────────────────────────────────────────────────────────┤
│         SSL/TLS (Vercel + Let's Encrypt)                │
│         Domain: cron.dotsai.cloud                       │
├─────────────────────────────────────────────────────────┤
│ Backend Services (External APIs)                        │
│ • Cron Scheduler (node-cron + Bull queue)               │
│ • Database (Supabase PostgreSQL)                        │
│ • Logging (Winston + Vercel Logs)                       │
│ • Notifications (SendGrid + Slack webhook)              │
└─────────────────────────────────────────────────────────┘
```

### Tech Stack
| Layer | Technology | Version |
|-------|-----------|---------|
| **Frontend** | Next.js | 14.x |
| **UI Framework** | React 18 + Tailwind CSS | 18.x / 3.x |
| **Auth** | NextAuth.js | 5.x |
| **Real-time** | WebSocket (Socket.IO) | 4.x |
| **Database** | Supabase (PostgreSQL) | latest |
| **Scheduling** | node-cron + Bull | 3.x / 5.x |
| **Logging** | Winston | 3.x |
| **Deployment** | Vercel | managed |

---

## 🔐 Security & Authentication

### SSL/TLS Configuration
```
Domain: cron.dotsai.cloud
SSL Provider: Let's Encrypt (via Vercel)
Renewal: Automatic (90-day cycle)
Protocol: HTTPS only (HTTP → 301 redirect)
HSTS: Enabled (max-age=31536000; includeSubDomains)
```

### Authentication Layer (NextAuth.js)
```javascript
// pages/api/auth/[...nextauth].js
export const authOptions = {
  providers: [
    CredentialsProvider({
      credentials: {
        email: { label: "Email", type: "email", required: true },
        password: { label: "Password", type: "password", required: true }
      },
      async authorize(credentials) {
        // Validate against Supabase
        const user = await authenticateUser(credentials.email, credentials.password);
        return user ? { id: user.id, email: user.email, role: user.role } : null;
      }
    })
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.role = token.role;
      session.user.id = token.id;
      return session;
    }
  },
  pages: {
    signIn: '/auth/login',
    error: '/auth/error'
  },
  secret: process.env.NEXTAUTH_SECRET
};
```

### Role-Based Access Control (RBAC)
```
├── ADMIN
│   ├── Create cron jobs
│   ├── Edit/Delete jobs
│   ├── View all logs
│   ├── Manage users
│   └── Configure alerts
│
├── OPERATOR
│   ├── View dashboard
│   ├── Pause/Resume jobs
│   ├── View own logs
│   └── Receive alerts
│
└── VIEWER
    └── Read-only access to dashboard
```

### Environment Variables (.env.local)
```bash
NEXTAUTH_URL=https://cron.dotsai.cloud
NEXTAUTH_SECRET=<256-bit-random>
NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<key>
SUPABASE_SERVICE_ROLE_KEY=<key>
SENDGRID_API_KEY=<api-key>
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/xxx
LOG_LEVEL=info
SENTRY_DSN=<dsn>
```

---

## ⏰ Cron Job Specifications

### Job Registry
All jobs defined in `lib/jobs/registry.ts` and stored in Supabase `cron_jobs` table.

| Job ID | Name | Schedule | Owner | Purpose | Alerts |
|--------|------|----------|-------|---------|--------|
| `job_001` | Prawn Inventory Sync | `0 6 * * *` | System | Sync inventory from warehouse | Email + Slack |
| `job_002` | Temperature Monitor | `*/15 * * * *` | System | Check cold chain temps | Slack (critical) |
| `job_003` | Order Processing | `0 8,14,20 * * *` | System | Batch process orders | Email |
| `job_004` | Daily Report Generation | `0 23 * * *` | System | Generate daily report | Email |
| `job_005` | Backup Database | `0 2 * * *` | System | Automated backup | Email (failure only) |
| `job_006` | Health Check | `*/5 * * * *` | System | API uptime monitoring | Slack (critical) |
| `job_007` | Clean Temp Files | `0 3 * * 0` | System | Weekly temp cleanup | None |
| `job_008` | Compliance Report | `0 0 1 * *` | System | Monthly audit | Email |

### Cron Schedule Format
```
* * * * *
│ │ │ │ │
│ │ │ │ └─ day of week (0-7, 0=Sunday)
│ │ │ └─── month (1-12)
│ │ └───── day of month (1-31)
│ └─────── hour (0-23)
└───────── minute (0-59)
```

**Common Patterns:**
- `0 0 * * *` — Every day at midnight
- `0 9 * * 1-5` — Weekdays at 9 AM
- `*/15 * * * *` — Every 15 minutes
- `0 0 1 * *` — First of month

### Adding New Jobs
1. Define in `lib/jobs/registry.ts`
2. Create handler in `lib/jobs/handlers/`
3. Register in `lib/jobs/executor.ts`
4. Dashboard syncs automatically from DB

---

## 📊 Logging Configuration

### Logging Stack
- **Agent:** Winston (structured logging)
- **Format:** JSON (cloudflare-compatible)
- **Retention:** 30 days (auto-cleanup)

### Log Levels
```
error   → System errors, job failures
warn    → Warnings, retries
info    → Job events, user actions
debug   → Execution flow (dev only)
trace   → Full details (dev only)
```

### Log Directory
```
logs/
├── jobs/job_001_2026-03-19.log
├── auth/auth_2026-03-19.log
├── api/api_2026-03-19.log
└── system/system_2026-03-19.log
```

### Logger Configuration
```typescript
const logger = winston.createLogger({
  level: process.env.LOG_LEVEL || 'info',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.errors({ stack: true }),
    winston.format.json()
  ),
  transports: [
    new winston.transports.File({
      filename: `logs/error_${date}.log`,
      level: 'error'
    }),
    new winston.transports.File({
      filename: `logs/combined_${date}.log`
    }),
    process.env.NODE_ENV === 'development'
      ? new winston.transports.Console()
      : null
  ].filter(Boolean)
});
```

---

## 🎨 Minimalist Design System

### Design Philosophy
- **Intentional Restraint:** Every pixel must earn its place
- **Clean Hierarchy:** Content > UI > chrome
- **Accessible by Default:** WCAG AA compliant

### Color Palette (Deep Ocean)
```css
--color-bg: #0A0F1A;           /* Primary background */
--color-surface: #141B2B;       /* Card background */
--color-accent: #4ECDC4;        /* Primary accent (teal) */
--color-accent-muted: #2B7D74;  /* Secondary accent */
--color-text-primary: #E8E9ED;  /* Main text */
--color-text-secondary: #9CA3AF;/* Secondary text */
--color-error: #EF4444;         /* Errors */
--color-success: #10B981;       /* Success */
--color-warning: #F59E0B;       /* Warnings */
```

### Typography
```
Display: Space Grotesk, semibold (28px)
H1:      Space Grotesk, semibold (22px)
Body:    Inter, regular (16px)
Small:   Inter, regular (14px)
Mono:    Fira Code (14px)
```

### Spacing System (8px grid)
```
xs:  4px    sm:  8px    md:  16px
lg:  24px   xl:  32px   2xl: 48px
```

### Component Rules
- **Buttons:** Solid color, no shadows, 44px height, scale(0.98) on click
- **Cards:** Borderless, 12px radius, 16px padding, subtle border
- **Inputs:** 44px height, clear focus indicator, 8px radius
- **Loading:** Skeleton + spinner, "Loading..." text
- **Empty:** Icon + message + CTA

### Layout Patterns
- **Sidebar:** Left fixed (240px), main area flex-grow
- **Header:** Fixed top (60px), shadow on scroll
- **Grid:** 12 columns, 16px gaps

### Motion
- **Duration:** 200ms micro, 400ms major
- **Easing:** `cubic-bezier(0.16, 1, 0.3, 1)`
- **Animates:** Hover, click, transitions, tooltips
- **No animation:** Navigation, inputs, scrolls

---

## 📁 Directory Structure

```
cron.dotsai.cloud/
├── CLAUDE.md                    # This file
├── package.json
├── next.config.js
├── tsconfig.json
├── tailwind.config.js
├── .env.local (git-ignored)
├── .env.example
│
├── app/
│   ├── layout.tsx              # Root layout
│   ├── page.tsx                # Home → /dashboard
│   ├── globals.css
│   ├── auth/
│   │   ├── login/page.tsx
│   │   ├── logout/route.ts
│   │   └── error/page.tsx
│   ├── dashboard/
│   │   ├── page.tsx             # Main dashboard
│   │   ├── layout.tsx           # Sidebar layout
│   │   ├── jobs/page.tsx
│   │   ├── jobs/[id]/page.tsx
│   │   ├── logs/page.tsx
│   │   ├── alerts/page.tsx
│   │   └── settings/page.tsx
│   └── api/
│       ├── auth/[...nextauth].ts
│       ├── jobs/route.ts
│       ├── jobs/[id]/route.ts
│       ├── jobs/[id]/execute/route.ts
│       ├── logs/route.ts
│       ├── health/route.ts
│       └── webhooks/
│
├── components/
│   ├── Layout/
│   │   ├── Header.tsx
│   │   ├── Sidebar.tsx
│   │   └── Footer.tsx
│   ├── Dashboard/
│   │   ├── JobsTable.tsx
│   │   ├── JobCard.tsx
│   │   ├── JobForm.tsx
│   │   ├── ExecutionChart.tsx
│   │   ├── HealthStatus.tsx
│   │   └── RecentLogs.tsx
│   ├── Common/
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   ├── Badge.tsx
│   │   ├── Spinner.tsx
│   │   ├── Modal.tsx
│   │   ├── Toast.tsx
│   │   └── EmptyState.tsx
│   └── Tables/
│       └── DataTable.tsx
│
├── lib/
│   ├── logger.ts
│   ├── db.ts
│   ├── auth.ts
│   ├── errors.ts
│   ├── jobs/
│   │   ├── registry.ts
│   │   ├── executor.ts
│   │   ├── scheduler.ts
│   │   ├── queue.ts
│   │   └── handlers/
│   ├── notifications/
│   │   ├── email.ts
│   │   ├── slack.ts
│   │   └── alert.ts
│   ├── api/
│   │   ├── jobs.ts
│   │   ├── logs.ts
│   │   └── health.ts
│   └── utils/
│       ├── constants.ts
│       ├── formatters.ts
│       └── validation.ts
│
├── styles/
│   ├── globals.css
│   ├── variables.css
│   ├── animations.css
│   └── components.css
│
├── public/
│   ├── favicon.ico
│   ├── logo.svg
│   └── images/
│
├── logs/                        # (git-ignored)
├── .gitignore
├── Dockerfile
├── docker-compose.yml
└── vercel.json
```

---

## 🚀 Development Workflow

### Local Setup
```bash
git clone https://github.com/zeroone-dots-ai/cron.dotsai.cloud.git
cd cron.dotsai.cloud
npm install
cp .env.example .env.local
# Edit .env.local with your credentials
npm run dev
# Open http://localhost:3000
```

### Scripts
```bash
npm run dev         # Start dev server
npm run build       # Build for production
npm start           # Start prod server
npm run lint        # ESLint
npm run type-check  # TypeScript check
npm test            # Jest tests
npm run logs:tail   # Tail live logs
npm run jobs:list   # List jobs
```

### Code Style
- **Components:** PascalCase (`JobCard.tsx`)
- **Utils:** camelCase (`formatDate.ts`)
- **Pages:** Match routes (`app/dashboard/page.tsx`)

### Deployment Checklist
- [ ] Tests pass locally
- [ ] No TypeScript errors
- [ ] Env vars set in Vercel
- [ ] DB migrations applied
- [ ] SSL valid
- [ ] Backup current state
- [ ] Staging passes
- [ ] Monitoring configured

---

## 📋 Rules & Guidelines

### DO
- ✅ Use TypeScript everywhere
- ✅ Log all job executions
- ✅ Implement error handling + retries
- ✅ Validate user inputs
- ✅ Use environment variables for secrets
- ✅ Test before pushing
- ✅ Write meaningful commits
- ✅ Document new jobs
- ✅ Monitor logs regularly
- ✅ Backup before major changes

### DON'T
- ❌ Hardcode secrets/API keys
- ❌ Skip authentication
- ❌ Run long jobs synchronously
- ❌ Log sensitive data
- ❌ Deploy untested code
- ❌ Modify handlers without versioning
- ❌ Ignore error alerts
- ❌ Commit .env.local or logs/
- ❌ Run duplicate jobs (use Redis lock)
- ❌ Change schedules without notification

### Commit Message Convention
```
type(scope): description

Examples:
feat(jobs): add inventory sync
fix(auth): fix login redirect
refactor(logging): use Winston
docs: add deployment guide
```

### Code Review
- [ ] Readable & self-documenting
- [ ] Tests included
- [ ] No hardcoded secrets
- [ ] User-friendly errors
- [ ] Optimized queries
- [ ] No N+1 queries
- [ ] Lighthouse >= 90
- [ ] WCAG AA compliant

---

## 🔧 Troubleshooting

| Issue | Solution |
|-------|----------|
| Jobs not running | Check scheduler logs; verify cron syntax |
| Auth redirect loop | Clear cookies; verify NEXTAUTH_SECRET; check DB |
| Slow dashboard | Paginate logs; add DB indexes |
| SSL error | Check DNS; verify Vercel; wait 24h |
| Missing logs | Check LOG_LEVEL; verify write permissions |
| Email not sending | Verify SendGrid key; check format; check spam |
| DB connection error | Verify Supabase URL/keys; check firewall |

---

## 📞 Support & Contacts

| Role | Name | Email |
|------|------|-------|
| Owner | Meet Deshani | meet.deshani@dotsai.cloud |
| Ops | TBD | ops@dotsai.cloud |
| Support | TBD | support@dotsai.cloud |

**Escalation:** Check logs → Review alerts → Contact Ops via Slack

---

## 📚 Resources

- Next.js: https://nextjs.org/docs
- NextAuth.js: https://next-auth.js.org
- Tailwind: https://tailwindcss.com
- Supabase: https://supabase.com/docs
- node-cron: https://github.com/kelektiv/node-cron
- Winston: https://github.com/winstonjs/winston

---

**Status:** Active ✅
**Last Reviewed:** 2026-03-19
**Next Review:** 2026-04-19