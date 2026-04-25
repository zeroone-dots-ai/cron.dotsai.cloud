'use client'

import { useState, useEffect } from 'react'

// ─── Types ──────────────────────────────────────────────
interface CronJob {
  id: string
  name: string
  schedule: string
  description: string
  status: 'active' | 'paused' | 'error'
  lastRun: string | null
  nextRun: string
  duration: string
  successRate: number
  owner: string
  alertsEnabled: boolean
}

// ─── Cron Jobs Registry ──────────────────────────────────
const CRON_JOBS: CronJob[] = [
  {
    id: 'job_001',
    name: 'Prawn Inventory Sync',
    schedule: '0 6 * * *',
    description: 'Sync inventory from cold storage warehouse',
    status: 'active',
    lastRun: new Date(Date.now() - 3600000).toISOString(),
    nextRun: new Date(Date.now() + 18000000).toISOString(),
    duration: '12s',
    successRate: 99.2,
    owner: 'System',
    alertsEnabled: true
  },
  {
    id: 'job_002',
    name: 'Temperature Monitor',
    schedule: '*/15 * * * *',
    description: 'Check cold chain temperatures across all units',
    status: 'active',
    lastRun: new Date(Date.now() - 300000).toISOString(),
    nextRun: new Date(Date.now() + 600000).toISOString(),
    duration: '3s',
    successRate: 100,
    owner: 'System',
    alertsEnabled: true
  },
  {
    id: 'job_003',
    name: 'Order Processing',
    schedule: '0 8,14,20 * * *',
    description: 'Batch process incoming orders from all channels',
    status: 'active',
    lastRun: new Date(Date.now() - 7200000).toISOString(),
    nextRun: new Date(Date.now() + 14400000).toISOString(),
    duration: '45s',
    successRate: 97.8,
    owner: 'System',
    alertsEnabled: true
  },
  {
    id: 'job_004',
    name: 'Daily Report Generation',
    schedule: '0 23 * * *',
    description: 'Generate end-of-day operations report',
    status: 'active',
    lastRun: new Date(Date.now() - 86400000).toISOString(),
    nextRun: new Date(Date.now() + 25200000).toISOString(),
    duration: '28s',
    successRate: 100,
    owner: 'System',
    alertsEnabled: true
  },
  {
    id: 'job_005',
    name: 'Database Backup',
    schedule: '0 2 * * *',
    description: 'Automated PostgreSQL database backup',
    status: 'active',
    lastRun: new Date(Date.now() - 50400000).toISOString(),
    nextRun: new Date(Date.now() + 36000000).toISOString(),
    duration: '8s',
    successRate: 100,
    owner: 'System',
    alertsEnabled: true
  },
  {
    id: 'job_006',
    name: 'Health Check',
    schedule: '*/5 * * * *',
    description: 'API uptime and service health monitoring',
    status: 'active',
    lastRun: new Date(Date.now() - 60000).toISOString(),
    nextRun: new Date(Date.now() + 240000).toISOString(),
    duration: '1s',
    successRate: 100,
    owner: 'System',
    alertsEnabled: true
  },
  {
    id: 'job_007',
    name: 'Clean Temp Files',
    schedule: '0 3 * * 0',
    description: 'Weekly cleanup of temporary processing files',
    status: 'active',
    lastRun: new Date(Date.now() - 259200000).toISOString(),
    nextRun: new Date(Date.now() + 345600000).toISOString(),
    duration: '5s',
    successRate: 100,
    owner: 'System',
    alertsEnabled: false
  },
  {
    id: 'job_008',
    name: 'Compliance Report',
    schedule: '0 0 1 * *',
    description: 'Monthly regulatory compliance audit report',
    status: 'active',
    lastRun: new Date(Date.now() - 1728000000).toISOString(),
    nextRun: new Date(Date.now() + 1036800000).toISOString(),
    duration: '120s',
    successRate: 100,
    owner: 'System',
    alertsEnabled: true
  }
]

// ─── Utility Functions ───────────────────────────────────
function timeAgo(dateStr: string | null): string {
  if (!dateStr) return 'Never'
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'Just now'
  if (mins < 60) return `${mins}m ago`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}

function timeUntil(dateStr: string): string {
  const diff = new Date(dateStr).getTime() - Date.now()
  if (diff < 0) return 'Overdue'
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `in ${mins}m`
  const hours = Math.floor(mins / 60)
  if (hours < 24) return `in ${hours}h`
  const days = Math.floor(hours / 24)
  return `in ${days}d`
}

function statusColor(status: string): string {
  switch (status) {
    case 'active': return '#10B981'
    case 'paused': return '#F59E0B'
    case 'error': return '#EF4444'
    default: return '#9CA3AF'
  }
}

// ─── Dashboard Component ─────────────────────────────────
export default function Dashboard() {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [filter, setFilter] = useState<'all' | 'active' | 'paused' | 'error'>('all')

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000)
    return () => clearInterval(interval)
  }, [])

  const filteredJobs = filter === 'all' ? CRON_JOBS : CRON_JOBS.filter(j => j.status === filter)
  const activeCount = CRON_JOBS.filter(j => j.status === 'active').length
  const avgSuccessRate = CRON_JOBS.reduce((sum, j) => sum + j.successRate, 0) / CRON_JOBS.length

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0A0F1A',
      color: '#E8E9ED',
      fontFamily: "'Inter', system-ui, -apple-system, sans-serif"
    }}>
      {/* Header */}
      <header style={{
        borderBottom: '1px solid #1E2847',
        padding: '16px 32px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: '#0D1321'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{
            width: '32px',
            height: '32px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, #4ECDC4, #2B7D74)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '14px',
            color: '#0A0F1A'
          }}>C</div>
          <div>
            <h1 style={{ fontSize: '18px', fontWeight: 600, margin: 0, letterSpacing: '-0.02em' }}>
              cron.dotsai.cloud
            </h1>
            <p style={{ fontSize: '12px', color: '#9CA3AF', margin: 0 }}>
              Prawn Operations Dashboard
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
          <span style={{ fontSize: '13px', color: '#9CA3AF', fontFamily: "'Fira Code', monospace" }}>
            {currentTime.toLocaleTimeString('en-IN', { hour12: false })}
          </span>
          <div style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: '#10B981',
            boxShadow: '0 0 8px #10B981'
          }} />
        </div>
      </header>

      {/* Stats Row */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '16px',
        padding: '24px 32px'
      }}>
        {[
          { label: 'Total Jobs', value: CRON_JOBS.length.toString(), accent: '#4ECDC4' },
          { label: 'Active', value: activeCount.toString(), accent: '#10B981' },
          { label: 'Success Rate', value: `${avgSuccessRate.toFixed(1)}%`, accent: '#4ECDC4' },
          { label: 'Uptime', value: '99.9%', accent: '#10B981' }
        ].map((stat) => (
          <div key={stat.label} style={{
            background: '#141B2B',
            border: '1px solid #1E2847',
            borderRadius: '12px',
            padding: '20px',
            transition: 'border-color 0.2s'
          }}>
            <p style={{ fontSize: '12px', color: '#9CA3AF', margin: '0 0 8px 0', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {stat.label}
            </p>
            <p style={{ fontSize: '28px', fontWeight: 600, margin: 0, color: stat.accent, letterSpacing: '-0.02em' }}>
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div style={{ padding: '0 32px 16px', display: 'flex', gap: '8px' }}>
        {(['all', 'active', 'paused', 'error'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: '6px 16px',
              borderRadius: '6px',
              border: filter === f ? '1px solid #4ECDC4' : '1px solid #1E2847',
              background: filter === f ? 'rgba(78,205,196,0.1)' : 'transparent',
              color: filter === f ? '#4ECDC4' : '#9CA3AF',
              fontSize: '13px',
              cursor: 'pointer',
              textTransform: 'capitalize',
              transition: 'all 0.2s'
            }}
          >
            {f === 'all' ? `All (${CRON_JOBS.length})` : f}
          </button>
        ))}
      </div>

      {/* Jobs Table */}
      <div style={{ padding: '0 32px 32px' }}>
        <div style={{
          background: '#141B2B',
          border: '1px solid #1E2847',
          borderRadius: '12px',
          overflow: 'hidden'
        }}>
          {/* Table Header */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1.2fr 1fr 1fr 1fr 0.8fr',
            padding: '12px 20px',
            borderBottom: '1px solid #1E2847',
            fontSize: '11px',
            color: '#9CA3AF',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            <span>Job</span>
            <span>Schedule</span>
            <span>Last Run</span>
            <span>Next Run</span>
            <span>Success</span>
            <span>Status</span>
          </div>

          {/* Table Rows */}
          {filteredJobs.map((job, i) => (
            <div
              key={job.id}
              style={{
                display: 'grid',
                gridTemplateColumns: '2fr 1.2fr 1fr 1fr 1fr 0.8fr',
                padding: '16px 20px',
                borderBottom: i < filteredJobs.length - 1 ? '1px solid rgba(30,40,71,0.5)' : 'none',
                alignItems: 'center',
                transition: 'background 0.15s',
                cursor: 'pointer'
              }}
              onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(78,205,196,0.03)'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
            >
              {/* Job Name */}
              <div>
                <p style={{ margin: 0, fontSize: '14px', fontWeight: 500 }}>{job.name}</p>
                <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#9CA3AF' }}>{job.description}</p>
              </div>

              {/* Schedule */}
              <span style={{
                fontSize: '13px',
                fontFamily: "'Fira Code', monospace",
                color: '#4ECDC4',
                background: 'rgba(78,205,196,0.08)',
                padding: '4px 8px',
                borderRadius: '4px',
                display: 'inline-block',
                width: 'fit-content'
              }}>
                {job.schedule}
              </span>

              {/* Last Run */}
              <span style={{ fontSize: '13px', color: '#9CA3AF' }}>
                {timeAgo(job.lastRun)}
              </span>

              {/* Next Run */}
              <span style={{ fontSize: '13px', color: '#E8E9ED' }}>
                {timeUntil(job.nextRun)}
              </span>

              {/* Success Rate */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '48px',
                  height: '4px',
                  background: '#1E2847',
                  borderRadius: '2px',
                  overflow: 'hidden'
                }}>
                  <div style={{
                    width: `${job.successRate}%`,
                    height: '100%',
                    background: job.successRate >= 99 ? '#10B981' : job.successRate >= 95 ? '#F59E0B' : '#EF4444',
                    borderRadius: '2px'
                  }} />
                </div>
                <span style={{ fontSize: '12px', color: '#9CA3AF' }}>
                  {job.successRate}%
                </span>
              </div>

              {/* Status */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <div style={{
                  width: '6px',
                  height: '6px',
                  borderRadius: '50%',
                  background: statusColor(job.status)
                }} />
                <span style={{
                  fontSize: '12px',
                  color: statusColor(job.status),
                  textTransform: 'capitalize'
                }}>
                  {job.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <footer style={{
        borderTop: '1px solid #1E2847',
        padding: '16px 32px',
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '12px',
        color: '#9CA3AF'
      }}>
        <span>ZeroOne D.O.T.S AI</span>
        <span>SSL/TLS Secured | v1.0.0</span>
      </footer>
    </div>
  )
}
