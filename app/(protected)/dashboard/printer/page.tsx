import { CreditCard, AlertTriangle, Printer } from 'lucide-react'
import { MarkShippedButton } from '@/app/(protected)/jobs/[id]/mark-shipped-button'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { JobFeedCard } from '@/components/jobs/job-feed-card'
import { StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { EmptyState } from '@/components/ui/empty-state'
import { formatCurrency, formatDate, getCertificationLevel, CERTIFICATION_LEVELS } from '@/lib/utils'
import { CertificationBadge } from '@/components/ui/badge'
import { ProfileCompletenessBanner } from '@/components/dashboard/profile-completeness-banner'
import { STRIPE_CONNECT_COUNTRIES, getConnectedAccountStatus } from '@/lib/stripe'

export const metadata = { title: 'Printer Dashboard' }

interface PageProps {
  searchParams: Promise<{ stripe?: string; paypal?: string }>
}

export default async function PrinterDashboardPage({ searchParams }: PageProps) {
  const { stripe: stripeParam, paypal: paypalParam } = await searchParams
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles').select('role, display_name, avatar_url').eq('user_id', user.id).single()

  const cookieStore = await cookies()
  const viewMode = cookieStore.get('view_mode')?.value
  if (profile?.role !== 'printer_owner' && profile?.role !== 'admin' && viewMode !== 'maker') redirect('/dashboard')
  const previewUserId = profile?.role === 'admin'
    ? cookieStore.get('admin_preview_user_id')?.value
    : undefined
  const effectiveUserId = previewUserId ?? user.id

  // When previewing as another user, fetch their profile for avatar check
  const effectiveProfile = previewUserId
    ? (await supabase.from('profiles').select('avatar_url').eq('user_id', effectiveUserId).single()).data
    : profile

  const { data: testUsers } = await supabase.from('profiles').select('user_id').eq('is_test', true)
  const testUserIds = testUsers?.map((u) => u.user_id) ?? []

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()

  const recentJobsQuery = supabase
    .from('jobs')
    .select('*')
    .eq('status', 'open')
    .gte('created_at', sevenDaysAgo)
    .order('created_at', { ascending: false })
    .limit(6)

  const [
    { data: allMyQuotes },
    { data: recentJobs },
    { data: makerProfile },
    { count: machineCount },
    { count: activePortfolioCount },
    { count: listingCount },
  ] = await Promise.all([
    supabase
      .from('quotes')
      .select('*')
      .eq('printer_id', effectiveUserId)
      .order('created_at', { ascending: false }),
    testUserIds.length > 0
      ? recentJobsQuery.not('client_id', 'in', `(${testUserIds.join(',')})`)
      : recentJobsQuery,
    supabase
      .from('printer_profiles')
      .select('certification_level, display_name, stripe_account_id, stripe_onboarding_complete, paypal_email, country, city, materials, colors, design_services, shipping, local_delivery, pickup, hourly_rate, description, service_radius_km, job_alert_radius_km')
      .eq('user_id', effectiveUserId)
      .single(),
    supabase
      .from('machines')
      .select('*', { count: 'exact', head: true })
      .eq('maker_id', effectiveUserId)
      .eq('is_active', true),
    supabase
      .from('portfolio_items')
      .select('*', { count: 'exact', head: true })
      .eq('maker_id', effectiveUserId),
    supabase
      .from('listings')
      .select('*', { count: 'exact', head: true })
      .eq('maker_id', effectiveUserId),
  ])

  const hasMachines = (machineCount ?? 0) > 0

  const mp = makerProfile as any

  // Sync Stripe onboarding status live so the banner reflects reality
  if (mp?.stripe_account_id && !mp?.stripe_onboarding_complete) {
    try {
      const status = await getConnectedAccountStatus(mp.stripe_account_id)
      if (status.chargesEnabled || status.payoutsEnabled || status.detailsSubmitted) {
        await createAdminClient()
          .from('printer_profiles')
          .update({ stripe_onboarding_complete: true } as any)
          .eq('stripe_account_id', mp.stripe_account_id)
        mp.stripe_onboarding_complete = true
      }
    } catch { /* non-fatal */ }
  }

  const makerCountry       = mp?.country as string | null
  const usesPayPalByDesign = !!makerCountry && !STRIPE_CONNECT_COUNTRIES.has(makerCountry)
  const hasService = !!(mp?.shipping || mp?.pickup || mp?.local_delivery || mp?.design_services)
  const needsHourlyRate = !!mp?.design_services

  const completenessItems = [
    { label: 'Display name', done: !!mp?.display_name, href: '/profile/setup', group: 'core' as const },
    { label: 'Country', done: !!mp?.country, href: '/profile/setup', group: 'core' as const },
    { label: 'City', done: !!mp?.city, href: '/profile/setup', group: 'core' as const },
    { label: 'At least one material', done: (mp?.materials?.length ?? 0) > 0, href: '/profile/setup', group: 'core' as const },
    { label: 'At least one color', done: (mp?.colors?.length ?? 0) > 0, href: '/profile/setup', group: 'core' as const },
    { label: 'Printer added', done: hasMachines, href: '/profile/machines', group: 'core' as const },
    { label: usesPayPalByDesign ? 'PayPal email set' : 'Stripe connected', done: usesPayPalByDesign ? !!mp?.paypal_email : (!!mp?.stripe_account_id && !!mp?.stripe_onboarding_complete), href: '/profile/setup', group: 'core' as const },
    { label: 'Profile photo', done: !!(effectiveProfile as any)?.avatar_url, href: '/profile/setup', group: 'visibility' as const },
    { label: 'About / description', done: !!mp?.description, href: '/profile/setup', group: 'visibility' as const },
    { label: 'At least one service enabled', done: hasService, href: '/profile/setup', group: 'visibility' as const },
    { label: 'Portfolio photo', done: (activePortfolioCount ?? 0) > 0, href: '/profile/portfolio', group: 'visibility' as const },
    { label: 'Job alert radius set', done: (mp?.job_alert_radius_km ?? 0) > 0, href: '/profile/setup', group: 'trust' as const },
    ...(needsHourlyRate ? [{ label: 'Hourly rate (design services)', done: !!mp?.hourly_rate, href: '/profile/setup', group: 'trust' as const }] : []),
  ]

  // Fetch job details separately (avoid inner-join RLS issue where accepted jobs are filtered out)
  const quotedJobIds = [...new Set(allMyQuotes?.map((q) => q.job_id) ?? [])]
  const { data: quotedJobsList } = quotedJobIds.length > 0
    ? await supabase.from('jobs').select('id, title, deadline, material').in('id', quotedJobIds)
    : { data: [] }
  const quotedJobsById: Record<string, { id: string; title: string; deadline: string | null; material: string }> =
    Object.fromEntries((quotedJobsList ?? []).map((j) => [j.id, j]))

  // Split quotes by status
  const acceptedQuotes = allMyQuotes?.filter((q) => q.status === 'accepted') ?? []
  const threeDaysMs    = 3 * 24 * 60 * 60 * 1000
  const pendingQuotes  = allMyQuotes?.filter((q) => q.status === 'pending')  ?? []
  const activePendingQuotes  = pendingQuotes.filter(q => Date.now() - new Date(q.created_at).getTime() < threeDaysMs)
  const expiredPendingQuotes = pendingQuotes.filter(q => Date.now() - new Date(q.created_at).getTime() >= threeDaysMs)

  // Check review state for delivered active jobs
  const activeJobIds = acceptedQuotes.map(q => q.job_id)
  const { data: activeJobStatuses } = activeJobIds.length > 0
    ? await supabase.from('jobs').select('id, status').in('id', activeJobIds).in('status', ['delivered', 'completed'])
    : { data: [] }
  const deliveredJobIds = new Set(activeJobStatuses?.map(j => j.id) ?? [])
  const { data: allJobReviews } = deliveredJobIds.size > 0
    ? await supabase.from('reviews').select('job_id, reviewer_id').in('job_id', [...deliveredJobIds])
    : { data: [] }

  const reviewStateByJob = new Map<string, { makerReviewed: boolean; otherReviewed: boolean }>()
  for (const jobId of deliveredJobIds) {
    const jobReviews = allJobReviews?.filter(r => r.job_id === jobId) ?? []
    const makerReviewed = jobReviews.some(r => r.reviewer_id === effectiveUserId)
    const otherReviewed = jobReviews.some(r => r.reviewer_id !== effectiveUserId)
    reviewStateByJob.set(jobId, { makerReviewed, otherReviewed })
  }

  const certLevel        = makerProfile?.certification_level ?? 0
  const cert             = getCertificationLevel(certLevel)
  const nextCert         = certLevel < 3 ? CERTIFICATION_LEVELS[certLevel + 1] : null
  const stripeAccountId          = mp?.stripe_account_id as string | null
  const stripeOnboardingComplete = !!mp?.stripe_onboarding_complete
  const paypalEmail              = mp?.paypal_email as string | null
  const needsPaypalMigration = !!paypalEmail && !stripeAccountId && !usesPayPalByDesign
  const isAdminPreview   = !!previewUserId

  // Earnings: net maker share (88%) per currency for delivered/completed jobs
  const earnedByCurrency = acceptedQuotes
    .filter((q) => deliveredJobIds.has(q.job_id))
    .reduce<Record<string, number>>((acc, q) => {
      const cur = (q as any).currency ?? 'CHF'
      acc[cur] = (acc[cur] ?? 0) + (q.price ?? 0) * 0.88
      return acc
    }, {})
  const totalEarnedDisplay = Object.entries(earnedByCurrency)
    .map(([cur, amt]) => formatCurrency(Math.round(amt * 100) / 100, cur))
    .join(' + ') || formatCurrency(0, 'CHF')

  // Acceptance rate: % of all quotes that were accepted
  const totalQuotes = allMyQuotes?.length ?? 0
  const acceptanceRate = totalQuotes > 0
    ? Math.round((acceptedQuotes.length / totalQuotes) * 100)
    : 0

  // Jobs by pipeline status
  const allAcceptedJobIds = acceptedQuotes.map((q) => q.job_id)
  const { data: pipelineJobs } = allAcceptedJobIds.length > 0
    ? await supabase.from('jobs').select('id, status, paid_at').in('id', allAcceptedJobIds)
    : { data: [] as { id: string; status: string; paid_at: string | null }[] }
  const pipelineCounts = (pipelineJobs ?? []).reduce<Record<string, number>>((acc, j) => {
    acc[j.status] = (acc[j.status] ?? 0) + 1
    return acc
  }, {})

  const completedStatuses = new Set(['completed', 'delivered'])
  const activeJobStatusById = Object.fromEntries((pipelineJobs ?? []).map(j => [j.id, j.status]))
  const paidAtById = Object.fromEntries((pipelineJobs ?? []).map(j => [j.id, (j as any).paid_at as string | null]))
  const activeJobsCount = acceptedQuotes.filter(q => !completedStatuses.has(activeJobStatusById[q.job_id])).length

  // Fetch open disputes for the maker's active jobs
  const { data: openDisputes } = allAcceptedJobIds.length > 0
    ? await supabase.from('disputes').select('job_id').eq('status', 'open').in('job_id', allAcceptedJobIds)
    : { data: [] as { job_id: string }[] }
  const jobsWithDispute = new Set((openDisputes ?? []).map(d => d.job_id))

  const stats = [
    { label: 'Active Jobs',      value: activeJobsCount,                          color: 'text-emerald-600' },
    { label: 'Pending Quotes',   value: activePendingQuotes.length,               color: 'text-amber-600'   },
    { label: 'Total Earned',     value: totalEarnedDisplay,                       color: 'text-ink-900', isText: true },
    { label: 'Acceptance Rate',  value: `${acceptanceRate}%`,                     color: acceptanceRate >= 50 ? 'text-emerald-600' : 'text-warm-500', isText: true },
  ]

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="section-heading">
            {(makerProfile?.display_name ?? profile?.display_name) ? `Hey, ${makerProfile?.display_name ?? profile?.display_name}` : 'Printer Dashboard'}
          </h1>
          <p className="text-warm-500 text-sm mt-0.5">Your jobs, quotes, and activity</p>
        </div>
        <Link href="/jobs"><Button variant="gold">Browse Requests</Button></Link>
      </div>

      {/* Profile completeness */}
      <ProfileCompletenessBanner items={completenessItems} />

      {/* Payout panel */}
      {stripeAccountId && stripeOnboardingComplete ? (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            <div>
              <p className="font-semibold text-emerald-900 text-sm">Payouts configured</p>
              <p className="text-xs text-emerald-700">Payments sent directly to your bank account after delivery confirmation.</p>
            </div>
          </div>
          <Link href="/profile/setup">
            <Button variant="outline" size="sm">Update</Button>
          </Link>
        </div>
      ) : stripeAccountId && !stripeOnboardingComplete ? (
        <div className="rounded-xl bg-amber-50 border border-amber-300 px-5 py-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <div>
              <p className="font-semibold text-amber-900 text-sm">Stripe account under review</p>
              <p className="text-xs text-amber-700">Payouts will activate once Stripe approves your account, usually within 1–2 business days. No further action needed.</p>
            </div>
          </div>
          <Link href="/profile/setup">
            <Button variant="outline" size="sm">Add missing info or check status on Stripe →</Button>
          </Link>
        </div>
      ) : (
        <div className="rounded-xl bg-amber-50 border border-amber-300 px-5 py-4 flex items-start gap-3">
          <CreditCard className="h-5 w-5 text-amber-700" />
          <div className="flex-1">
            <p className="font-semibold text-amber-900">Connect your bank account to get paid</p>
            <p className="text-sm text-amber-700 mt-0.5 mb-3">
              Connect via Stripe to receive payments directly to your bank after delivery confirmation.
            </p>
            <Link href="/profile/setup">
              <Button variant="gold" size="sm">Set up payouts →</Button>
            </Link>
          </div>
        </div>
      )}

      {/* PayPal → Stripe migration banner */}
      {needsPaypalMigration && (
        <div className="rounded-xl bg-orange-50 border border-orange-300 px-5 py-4 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-orange-700 flex-shrink-0" />
          <div className="flex-1">
            <p className="font-semibold text-orange-900">Action required: switch to Stripe for payouts</p>
            <p className="text-sm text-orange-700 mt-0.5 mb-3">
              We no longer support PayPal payouts. Your PayPal address ({paypalEmail}) is on file but we can't send payments there.
              Please connect a Stripe account to continue receiving payments.
            </p>
            <Link href="/profile/setup">
              <Button variant="gold" size="sm">Connect Stripe →</Button>
            </Link>
          </div>
        </div>
      )}

      {/* No machines banner */}
      {!hasMachines && (
        <div className="rounded-xl bg-red-50 border border-red-300 px-5 py-4 flex items-start gap-3">
          <Printer className="h-5 w-5 text-red-700 flex-shrink-0" />
          <div className="flex-1">
            <p className="font-semibold text-red-900">Add a machine. You won't be visible to customers without one.</p>
            <p className="text-sm text-red-700 mt-0.5 mb-3">
              Customers can't find you on the map and you can't submit quotes until you add at least one printer to your profile.
            </p>
            <Link href="/profile/machines">
              <Button variant="gold" size="sm">Add a machine →</Button>
            </Link>
          </div>
        </div>
      )}

      {/* Listings upsell — only shown when maker has no listings yet */}
      {(listingCount ?? 0) === 0 && (
        <div className="rounded-xl border border-gold-300 bg-gold-50 px-5 py-4 flex items-start gap-4">
          <div className="text-2xl flex-shrink-0">🏷️</div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-ink-900">Sell ready-made prints — no custom requests needed</p>
            <p className="text-sm text-warm-700 mt-1 leading-relaxed">
              Add a listing with a photo, title, and price. Customers near you can browse, pay instantly, and pick up or receive the item locally.
              It's passive income on top of your custom jobs.
            </p>
            <Link href="/profile/listings" className="inline-block mt-3">
              <Button variant="gold" size="sm">Create your first listing →</Button>
            </Link>
          </div>
        </div>
      )}

      {/* Certification panel */}
      <div className="rounded-2xl border border-warm-200 bg-white overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-warm-100">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-warm-400 mb-1">Certification Level</p>
            <CertificationBadge level={certLevel} size="lg" />
          </div>
          <div className="text-right">
            <p className="text-xs text-warm-400">Can quote on</p>
            <p className="text-sm font-semibold text-ink-800 mt-0.5">
              {certLevel === 0 ? 'Decorative · Functional'
              : certLevel === 1 ? 'Decorative · Functional · Engineering'
              : 'All job types'}
            </p>
          </div>
        </div>
        {nextCert && (
          <div className="px-6 py-3 bg-warm-50 flex items-center justify-between">
            <p className="text-xs text-warm-500">
              Next: <span className="font-semibold text-ink-800">{nextCert.name}</span> - {nextCert.description}
            </p>
            <Link href="/profile/certification">
              <Button variant="gold" size="sm">Apply for Level {certLevel + 1}</Button>
            </Link>
          </div>
        )}
        {certLevel === 3 && (
          <div className="px-6 py-3 bg-violet-50 text-xs text-violet-700 font-medium">
            ★ Maximum certification level reached
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <div key={s.label} className="stat-card">
            <p className="text-xs text-warm-500 font-medium uppercase tracking-wide">{s.label}</p>
            <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Order pipeline */}
      {totalQuotes > 0 && (
        <section>
          <h2 className="text-sm font-bold text-warm-500 uppercase tracking-widest mb-3">Order Pipeline</h2>
          <div className="card p-5 grid grid-cols-3 sm:grid-cols-6 gap-4">
            {[
              { label: 'Pending', key: 'open',      color: 'bg-warm-200 text-warm-700' },
              { label: 'Accepted', key: 'accepted',  color: 'bg-amber-100 text-amber-700' },
              { label: 'Paid',     key: 'paid',      color: 'bg-blue-100 text-blue-700' },
              { label: 'Shipped',  key: 'shipped',   color: 'bg-indigo-100 text-indigo-700' },
              { label: 'Delivered',key: 'delivered', color: 'bg-emerald-100 text-emerald-700' },
              { label: 'Complete', key: 'completed', color: 'bg-emerald-200 text-emerald-800' },
            ].map((stage) => (
              <div key={stage.key} className="text-center">
                <div className={`inline-flex items-center justify-center h-10 w-10 rounded-full text-base font-bold mb-1 ${stage.color}`}>
                  {pipelineCounts[stage.key] ?? 0}
                </div>
                <p className="text-[11px] text-warm-500 font-medium">{stage.label}</p>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between mt-2 px-1">
            <p className="text-xs text-warm-400">{totalQuotes} total quotes submitted · {acceptedQuotes.length} accepted</p>
            <p className="text-xs font-semibold text-emerald-700">{totalEarnedDisplay} earned</p>
          </div>
        </section>
      )}

      {/* ── ACTIVE JOBS (accepted quotes) ── */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-warm-900 flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block" />
            Active Jobs
          </h2>
          {activeJobsCount > 0 && (
            <span className="text-xs text-warm-400">{activeJobsCount} job{activeJobsCount !== 1 ? 's' : ''} to complete</span>
          )}
        </div>

        {activeJobsCount === 0 ? (
          <EmptyState
            icon={<svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
            title="No active jobs yet"
            description="When a customer accepts your quote, the request will appear here."
            action={{ label: 'Browse Open Requests', href: '/jobs' }}
          />
        ) : (
          <div className="card divide-y divide-warm-100">
            {acceptedQuotes.filter(q => !completedStatuses.has(activeJobStatusById[q.job_id])).map((q) => {
              const job = quotedJobsById[q.job_id] ?? null
              const jobStatus        = activeJobStatusById[q.job_id] ?? 'accepted'
              const reviewState      = reviewStateByJob.get(q.job_id)
              const needsMyReview    = deliveredJobIds.has(q.job_id) && reviewState && !reviewState.makerReviewed
              const waitingForClient = deliveredJobIds.has(q.job_id) && reviewState && reviewState.makerReviewed && !reviewState.otherReviewed
              const needsShipment    = jobStatus === 'accepted' || jobStatus === 'paid'
              const isShipped        = jobStatus === 'shipped'

              const paidAt = paidAtById[q.job_id]
              const dueDate = (paidAt && q.lead_time_days)
                ? new Date(new Date(paidAt).getTime() + q.lead_time_days * 86400000)
                : null
              const daysLeft = dueDate ? Math.ceil((dueDate.getTime() - Date.now()) / 86400000) : null
              const shipOverdue  = needsShipment && daysLeft !== null && daysLeft <= 0
              const shipUrgent   = needsShipment && daysLeft !== null && daysLeft > 0 && daysLeft <= 2

              const hasDispute = jobsWithDispute.has(q.job_id)

              return (
                <div key={q.id} className={`relative p-4 hover:bg-warm-50 transition-colors ${shipOverdue ? 'bg-red-50' : ''}`}>
                  {job?.id && <Link href={`/jobs/${job.id}`} className="absolute inset-0" aria-label={`View job ${job.title}`} />}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-warm-900 truncate">{job?.title}</p>
                      <p className="text-xs text-warm-400 mt-0.5">
                        {job?.material} · Due {formatDate(job?.deadline ?? null)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="font-bold text-warm-900">{formatCurrency(q.price)}</span>
                      {hasDispute && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 border border-orange-300 px-2 py-0.5 text-xs font-bold text-orange-700">
                          ⚠ Complaint raised
                        </span>
                      )}
                      {shipOverdue && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 border border-red-300 px-2 py-0.5 text-xs font-bold text-red-700">
                          ⚠ Due date passed
                        </span>
                      )}
                      {shipUrgent && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 border border-amber-300 px-2 py-0.5 text-xs font-bold text-amber-700">
                          {daysLeft}d left
                        </span>
                      )}
                      <StatusBadge status={jobStatus} />
                    </div>
                  </div>

                  {/* Next-step action row */}
                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="text-xs">
                      {needsShipment && (
                        <span className="text-amber-700 font-semibold">→ Your next step: mark this job as shipped once the item is on its way</span>
                      )}
                      {isShipped && (
                        <span className="text-indigo-700 font-medium">Waiting for the customer to confirm delivery</span>
                      )}
                      {needsMyReview && (
                        <span className="text-amber-700 font-semibold">⭐ Please leave a review for this job</span>
                      )}
                      {waitingForClient && (
                        <span className="text-warm-500">Review submitted — waiting for client</span>
                      )}
                    </div>
                    <div className="relative z-10 flex gap-2 flex-shrink-0">
                      {job?.id && (
                        <Link href={`/messages/${job.id}`}>
                          <Button variant="outline" size="sm">Message</Button>
                        </Link>
                      )}
                      {needsShipment && job?.id && (
                        <MarkShippedButton jobId={job.id} />
                      )}
                      {!needsShipment && job?.id && (
                        <Link href={`/jobs/${job.id}`}>
                          <Button variant={needsMyReview ? 'gold' : 'outline'} size="sm">
                            {needsMyReview ? 'Leave Review →' : 'View Job'}
                          </Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* ── MY QUOTES (pending only) ── */}
      {pendingQuotes.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-warm-900 flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-amber-400 inline-block" />
              Pending Quotes
              {activePendingQuotes.length > 0 && (
                <span className="text-xs text-warm-400 font-normal">({activePendingQuotes.length} active{expiredPendingQuotes.length > 0 ? `, ${expiredPendingQuotes.length} expired` : ''})</span>
              )}
              {activePendingQuotes.length === 0 && expiredPendingQuotes.length > 0 && (
                <span className="text-xs text-warm-400 font-normal">({expiredPendingQuotes.length} expired)</span>
              )}
            </h2>
          </div>
          <div className="card divide-y divide-warm-100">
            {pendingQuotes.map((q) => {
              const job = quotedJobsById[q.job_id] ?? null
              const isExpired = Date.now() - new Date(q.created_at).getTime() >= threeDaysMs
              return (
                <div key={q.id} className={`flex items-center justify-between p-4 hover:bg-warm-50 transition-colors ${isExpired ? 'opacity-60' : ''}`}>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-warm-900 truncate">{job?.title}</p>
                    <p className="text-xs text-warm-400 mt-0.5">
                      Submitted {formatDate(q.created_at)}
                      {job?.deadline ? ` · Due ${formatDate(job.deadline)}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="text-right">
                      <p className="font-bold text-warm-900">{formatCurrency(q.price)}</p>
                      <p className="text-xs text-warm-400">{q.lead_time_days}d lead</p>
                    </div>
                    <StatusBadge status={isExpired ? 'expired' : 'pending'} />
                    {job?.id && (
                      <Link href={`/jobs/${job.id}`}>
                        <Button variant="outline" size="sm">View</Button>
                      </Link>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {/* ── RECENT OPEN JOBS ── */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-warm-900">New Requests on the Feed</h2>
          <Link href="/jobs" className="text-sm text-ink-600 hover:text-ink-700 font-medium">
            See all →
          </Link>
        </div>
        {!recentJobs || recentJobs.length === 0 ? (
          <p className="text-sm text-warm-500">No open requests right now.</p>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {recentJobs.map((job) => <JobFeedCard key={job.id} job={job} />)}
          </div>
        )}
      </section>
    </div>
  )
}
