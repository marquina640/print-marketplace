'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { emailCertificationMoreInfo, emailCertificationRejected } from '@/lib/email'

export async function reviewCertificationRequest(
  requestId: string,
  decision: 'approved' | 'rejected' | 'more_info',
  adminNotes: string,
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('Not authenticated')

  const { data: profile } = await supabase
    .from('profiles').select('role').eq('user_id', user.id).single()
  if (profile?.role !== 'admin') throw new Error('Not authorized')

  const { data: request } = await supabase
    .from('certification_requests')
    .select('maker_id, requested_level, status')
    .eq('id', requestId).single()

  if (!request) throw new Error('Request not found')
  if (request.status !== 'pending') throw new Error('Request already reviewed')

  if (decision === 'more_info' && !adminNotes.trim()) {
    throw new Error('Please write what information you need before sending.')
  }

  // Update request status
  const { error: updateError } = await supabase
    .from('certification_requests')
    .update({ status: decision, admin_notes: adminNotes.trim() || null })
    .eq('id', requestId)

  if (updateError) throw new Error(updateError.message)

  const admin = createAdminClient()
  const { data: makerProfile } = await admin
    .from('profiles').select('email, display_name').eq('user_id', request.maker_id).single()

  // If approved, bump certification level
  if (decision === 'approved') {
    const { error: certError } = await supabase
      .from('printer_profiles')
      .update({ certification_level: request.requested_level })
      .eq('user_id', request.maker_id)

    if (certError) throw new Error(certError.message)
  }

  // Send email notifications for more_info and rejected
  if (makerProfile?.email) {
    if (decision === 'more_info') {
      emailCertificationMoreInfo({
        to:             makerProfile.email,
        name:           makerProfile.display_name ?? null,
        requestedLevel: request.requested_level,
        adminNotes:     adminNotes.trim(),
      }).catch(() => {})
    } else if (decision === 'rejected') {
      emailCertificationRejected({
        to:             makerProfile.email,
        name:           makerProfile.display_name ?? null,
        requestedLevel: request.requested_level,
        adminNotes:     adminNotes.trim() || null,
      }).catch(() => {})
    }
  }

  revalidatePath('/dashboard/admin/certifications')
  revalidatePath('/dashboard/admin')
}
