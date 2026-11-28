import { Resend } from 'resend'

const FROM = 'PrintMarketHub <hello@printmarkethub.com>'
const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? 'https://printmarkethub.com'

/** Wraps content HTML in a clean branded email shell */
function emailTemplate(content: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background:#f5f4f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f4f0;padding:32px 16px;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">

        <tr>
          <td style="padding-bottom:20px;text-align:center;">
            <span style="font-size:20px;font-weight:900;letter-spacing:-0.5px;color:#1a1625;">
              PrintMarket<span style="color:#D4A017;">Hub</span>
            </span>
          </td>
        </tr>

        <tr>
          <td style="background:#ffffff;border-radius:16px;border:1px solid #e5e1d8;padding:36px 40px;">
            ${content}
          </td>
        </tr>

        <tr>
          <td style="padding-top:20px;text-align:center;font-size:11px;color:#9e9b94;line-height:1.6;">
            &copy; ${new Date().getFullYear()} PrintMarketHub &middot; Switzerland<br/>
            <a href="${APP_URL}/terms" style="color:#9e9b94;text-decoration:underline;">Terms</a>
            &nbsp;&middot;&nbsp;
            <a href="${APP_URL}/legal/privacy" style="color:#9e9b94;text-decoration:underline;">Privacy</a>
            &nbsp;&middot;&nbsp;
            <a href="${APP_URL}/dashboard" style="color:#9e9b94;text-decoration:underline;">Unsubscribe</a>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`
}

function ctaButton(label: string, url: string): string {
  return `<p style="margin:24px 0 0;">
    <a href="${url}" style="display:inline-block;background:#D4A017;color:#1a1625;font-weight:700;font-size:14px;padding:12px 28px;border-radius:10px;text-decoration:none;">
      ${label}
    </a>
  </p>`
}

export async function sendEmail({
  to,
  subject,
  html,
}: {
  to: string
  subject: string
  html: string
}): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY
  if (!apiKey || apiKey === 'your-resend-key-here') {
    console.log(`[email dev] To: ${to} | Subject: ${subject}`)
    return
  }

  try {
    const resend = new Resend(apiKey)
    await resend.emails.send({
      from: FROM,
      to,
      subject,
      html: emailTemplate(html),
      headers: {
        'List-Unsubscribe': `<${APP_URL}/dashboard>`,
        'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
      },
    })
  } catch (err) {
    console.error('[email] send failed:', err)
  }
}

// ─── Typed email helpers ────────────────────────────────────────────────────

export function emailPaypalMigration({ to, paypalEmail }: { to: string; paypalEmail: string }) {
  return sendEmail({
    to,
    subject: 'Action required: connect Stripe to receive payments',
    html: `
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">Switch to Stripe for payouts</h2>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;line-height:1.6;">
        We&apos;ve updated our payment system and <strong style="color:#1a1625;">no longer support PayPal payouts</strong>.
        Your PayPal address (<strong style="color:#1a1625;">${paypalEmail}</strong>) is on file but we can&apos;t send payments there.
      </p>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;line-height:1.6;">
        To continue receiving payments when jobs are delivered, please connect a Stripe account.
        It only takes a few minutes and payments go directly to your bank account.
      </p>
      <p style="margin:0;color:#6b6760;font-size:14px;">
        If you have any questions, just reply to this email.
      </p>
      ${ctaButton('Connect Stripe now →', `${APP_URL}/profile/setup`)}
    `,
  })
}

export function emailNewQuote({
  to, jobTitle, makerName, price, jobUrl,
}: { to: string; jobTitle: string; makerName: string; price: number; jobUrl: string }) {
  return sendEmail({
    to,
    subject: `New quote for "${jobTitle}"`,
    html: `
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">You have a new quote</h2>
      <p style="margin:0 0 20px;color:#6b6760;font-size:14px;line-height:1.6;">
        <strong style="color:#1a1625;">${makerName}</strong> submitted a quote of
        <strong style="color:#1a1625;">CHF ${price.toFixed(2)}</strong> for
        <em>${jobTitle}</em>.
      </p>
      <p style="margin:0;color:#6b6760;font-size:14px;">
        Review the quote, compare with others, and accept when you&apos;re ready.
      </p>
      ${ctaButton('View Quote &rarr;', `${APP_URL}${jobUrl}`)}
    `,
  })
}

export function emailQuoteAccepted({
  to, jobTitle, price, jobUrl,
}: { to: string; jobTitle: string; price: number; jobUrl: string }) {
  return sendEmail({
    to,
    subject: `Your quote for "${jobTitle}" was accepted!`,
    html: `
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">Your quote was accepted</h2>
      <p style="margin:0 0 20px;color:#6b6760;font-size:14px;line-height:1.6;">
        Your quote of <strong style="color:#1a1625;">CHF ${price.toFixed(2)}</strong> for
        <em>${jobTitle}</em> has been accepted. The client will proceed to payment shortly.
      </p>
      <p style="margin:0;color:#6b6760;font-size:14px;">
        Keep an eye on your messages &mdash; the client may want to discuss details before paying.
      </p>
      ${ctaButton('Open Job &rarr;', `${APP_URL}${jobUrl}`)}
    `,
  })
}

export function emailJobPaid({
  to, jobTitle, price, jobUrl,
}: { to: string; jobTitle: string; price: number; jobUrl: string }) {
  return sendEmail({
    to,
    subject: `Payment received - "${jobTitle}" is ready to print`,
    html: `
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">Payment confirmed</h2>
      <p style="margin:0 0 20px;color:#6b6760;font-size:14px;line-height:1.6;">
        <strong style="color:#1a1625;">CHF ${price.toFixed(2)}</strong> has been received
        for <em>${jobTitle}</em>. You can start printing now.
      </p>
      ${ctaButton('View Job &rarr;', `${APP_URL}${jobUrl}`)}
    `,
  })
}

export function emailJobShipped({
  to, jobTitle, inPerson, carrier, trackingNumber, jobUrl,
}: { to: string; jobTitle: string; inPerson: boolean; carrier?: string; trackingNumber?: string; jobUrl: string }) {
  const trackingBlock = trackingNumber
    ? `<p style="margin:0 0 20px;background:#f5f4f0;border-radius:8px;padding:12px 16px;font-family:monospace;font-size:14px;color:#1a1625;">
         Tracking: <strong>${trackingNumber}</strong>
       </p>`
    : `<p style="margin:0 0 20px;color:#9e9b94;font-size:14px;font-style:italic;">No tracking number was provided.</p>`

  const body = inPerson
    ? `<p style="margin:0 0 20px;color:#6b6760;font-size:14px;line-height:1.6;">
         Your order <em>${jobTitle}</em> has been <strong style="color:#1a1625;">handed over in person</strong>.
         Please confirm receipt on the platform so the maker gets paid.
       </p>`
    : `<p style="margin:0 0 8px;color:#6b6760;font-size:14px;line-height:1.6;">
         Your order <em>${jobTitle}</em> is on its way${carrier ? ` via <strong style="color:#1a1625;">${carrier}</strong>` : ''}.
       </p>${trackingBlock}`

  return sendEmail({
    to,
    subject: inPerson ? `Order handed over &mdash; "${jobTitle}"` : `Your order has shipped &mdash; "${jobTitle}"`,
    html: `
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">
        ${inPerson ? 'Order handed over' : 'Your order is on its way'}
      </h2>
      ${body}
      <p style="margin:0;color:#6b6760;font-size:14px;">
        Once it arrives, confirm receipt on PrintMarketHub so the maker gets paid.
      </p>
      ${ctaButton('Confirm Receipt &rarr;', `${APP_URL}${jobUrl}`)}
    `,
  })
}

export function emailDeliveryConfirmed({
  to, jobTitle, jobUrl,
}: { to: string; jobTitle: string; jobUrl: string }) {
  return sendEmail({
    to,
    subject: `Delivery confirmed - payment for "${jobTitle}" is being processed`,
    html: `
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">Delivery confirmed</h2>
      <p style="margin:0 0 20px;color:#6b6760;font-size:14px;line-height:1.6;">
        The client confirmed receipt of <em>${jobTitle}</em>. Your payment is on its way to your PayPal account.
      </p>
      <p style="margin:0;color:#6b6760;font-size:14px;">
        Don&apos;t forget to leave a review &mdash; it helps build your reputation on the platform.
      </p>
      ${ctaButton('Leave a Review &rarr;', `${APP_URL}${jobUrl}`)}
    `,
  })
}

export function emailNewMessage({
  to, senderName, jobTitle, preview, jobUrl,
}: { to: string; senderName: string; jobTitle: string; preview: string; jobUrl: string }) {
  const safePreview = preview.length > 200 ? preview.slice(0, 200) + '&hellip;' : preview
  return sendEmail({
    to,
    subject: `New message from ${senderName} - "${jobTitle}"`,
    html: `
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">New message</h2>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;">
        <strong style="color:#1a1625;">${senderName}</strong> sent you a message about <em>${jobTitle}</em>:
      </p>
      <blockquote style="margin:0 0 20px;padding:12px 16px;background:#f5f4f0;border-left:3px solid #D4A017;border-radius:0 8px 8px 0;color:#1a1625;font-size:14px;line-height:1.6;">
        ${safePreview}
      </blockquote>
      ${ctaButton('Reply &rarr;', `${APP_URL}${jobUrl}`)}
    `,
  })
}

export function emailDisputeWarning({
  to, name, jobTitle, jobUrl, disputeReason,
}: { to: string; name: string | null; jobTitle: string; jobUrl: string; disputeReason: string }) {
  const greeting = name ? `Hi ${name},` : 'Hi there,'
  return sendEmail({
    to,
    subject: `Action required: complaint opened for "${jobTitle}"`,
    html: emailTemplate(`
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#dc2626;">Complaint opened — your response needed</h2>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;line-height:1.6;">
        ${greeting} A complaint has been filed for the order <strong>${jobTitle}</strong>.
      </p>
      <div style="margin:0 0 20px;padding:12px 16px;background:#fef2f2;border-left:3px solid #dc2626;border-radius:0 8px 8px 0;color:#1a1625;font-size:14px;line-height:1.6;">
        <strong>Complaint:</strong> ${disputeReason}
      </div>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;line-height:1.6;">
        You have <strong>2 days</strong> to respond. If we do not hear from you, the payment will be refunded to the customer automatically.
      </p>
      <p style="margin:0 0 20px;color:#6b6760;font-size:14px;line-height:1.6;">
        Please open the job, review the complaint, and reply to the customer or contact support with any evidence.
      </p>
      ${ctaButton('View job and respond', `${APP_URL}${jobUrl}`)}
    `),
  })
}

export function emailReviewsPublished({
  to, reviewerName, jobTitle, rating, comment, jobUrl,
}: { to: string; reviewerName: string; jobTitle: string; rating: number; comment: string | null; jobUrl: string }) {
  const stars = '&#x2605;'.repeat(rating) + '&#x2606;'.repeat(5 - rating)
  const commentBlock = comment
    ? `<p style="margin:0;color:#1a1625;font-size:14px;line-height:1.6;">&ldquo;${comment}&rdquo;</p>`
    : `<p style="margin:0;color:#9e9b94;font-size:14px;font-style:italic;">No comment left.</p>`

  return sendEmail({
    to,
    subject: `Your review for "${jobTitle}" is now public`,
    html: `
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">Reviews are live &#x2B50;</h2>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;line-height:1.6;">
        Both parties have reviewed <em>${jobTitle}</em>. Here&apos;s what
        <strong style="color:#1a1625;">${reviewerName}</strong> said about you:
      </p>
      <div style="background:#f5f4f0;border-radius:12px;padding:16px 20px;margin-bottom:20px;">
        <p style="margin:0 0 8px;font-size:20px;color:#D4A017;letter-spacing:2px;">${stars}</p>
        ${commentBlock}
      </div>
      ${ctaButton('View Job &rarr;', `${APP_URL}${jobUrl}`)}
    `,
  })
}

// ─── Maker onboarding sequence ─────────────────────────────────────────────

export function emailMakerAddMachine({ to, name }: { to: string; name: string | null }) {
  const greeting = name ? `Hi ${name},` : 'Hi there,'
  return sendEmail({
    to,
    subject: 'Add your printer: customers can\'t find you yet',
    html: `
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">You&apos;re not on the map yet</h2>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;line-height:1.6;">
        ${greeting} You signed up as a maker on PrintMarketHub &mdash; great!
        The last step to appear on the map and receive quote requests is to add your printer(s) to your profile.
      </p>
      <p style="margin:0 0 20px;color:#6b6760;font-size:14px;line-height:1.6;">
        It takes about 2 minutes. Just add your brand, model, build volume, and a photo.
      </p>
      ${ctaButton('Add my printer &rarr;', `${APP_URL}/profile/machines`)}
      <p style="margin:24px 0 0;color:#9e9b94;font-size:12px;line-height:1.6;">
        Customers are already posting print requests near you. Don&apos;t miss out.
      </p>
    `,
  })
}

export function emailMakerMissingRequests({ to, name }: { to: string; name: string | null }) {
  const greeting = name ? `Hi ${name},` : 'Hi there,'
  return sendEmail({
    to,
    subject: 'Print requests near you are going to other makers',
    html: `
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">Requests are going unanswered</h2>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;line-height:1.6;">
        ${greeting} Clients are posting 3D print requests on PrintMarketHub, but you still
        haven&apos;t added a printer to your profile &mdash; so you&apos;re invisible to them.
      </p>
      <p style="margin:0 0 20px;color:#6b6760;font-size:14px;line-height:1.6;">
        Adding your machine takes 2 minutes and puts you on the map immediately.
        Makers with complete profiles are already quoting and winning jobs.
      </p>
      ${ctaButton('Add my printer now &rarr;', `${APP_URL}/profile/machines`)}
    `,
  })
}

export function emailMakerSetupPayouts({ to, name }: { to: string; name: string | null }) {
  const greeting = name ? `Hi ${name},` : 'Hi there,'
  return sendEmail({
    to,
    subject: 'One last step before you can get paid',
    html: `
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">Connect your bank account</h2>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;line-height:1.6;">
        ${greeting} Your printer is on the map and clients can find you &mdash; nice work!
        To receive payment when you complete a job, you need to connect your bank account via Stripe.
      </p>
      <p style="margin:0 0 20px;color:#6b6760;font-size:14px;line-height:1.6;">
        It takes about 5 minutes. Once connected, payouts happen automatically after the client confirms delivery.
      </p>
      ${ctaButton('Set up payouts &rarr;', `${APP_URL}/profile/setup`)}
      <p style="margin:24px 0 0;color:#9e9b94;font-size:12px;line-height:1.6;">
        You can still receive and submit quotes without this, but you won&apos;t be able to get paid until it&apos;s set up.
      </p>
    `,
  })
}

export function emailStripeIncomplete({ to, name }: { to: string; name: string | null }) {
  const greeting = name ? `Hi ${name},` : 'Hi there,'
  return sendEmail({
    to,
    subject: 'You started connecting Stripe but did not finish',
    html: emailTemplate(`
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">Your Stripe setup is not complete</h2>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;line-height:1.6;">
        ${greeting} You started connecting your bank account via Stripe but did not finish the process.
        Until it is complete, you will not be able to receive payments for jobs you win on PrintMarketHub.
      </p>
      <p style="margin:0 0 20px;color:#6b6760;font-size:14px;line-height:1.6;">
        Go to your profile settings and click "Continue Stripe setup" to pick up where you left off.
        It usually takes less than 5 minutes to complete.
      </p>
      ${ctaButton('Finish Stripe setup &rarr;', `${APP_URL}/profile/setup`)}
    `),
  })
}

export function emailPayoutsReminder({ to, name, reminderNumber }: { to: string; name: string | null; reminderNumber: number }) {
  const greeting = name ? `Hi ${name},` : 'Hi there,'
  const urgency = reminderNumber >= 3
    ? 'You have been on PrintMarketHub for a while now without a payout method. If a client accepts your quote today, there is no way to send you the money.'
    : 'Clients are actively looking for makers like you, but without a payout method connected you cannot receive payment when you win a job.'
  return sendEmail({
    to,
    subject: 'You still cannot receive payments on PrintMarketHub',
    html: emailTemplate(`
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">Connect your bank account to get paid</h2>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;line-height:1.6;">
        ${greeting} ${urgency}
      </p>
      <p style="margin:0 0 20px;color:#6b6760;font-size:14px;line-height:1.6;">
        Connect via Stripe (5 minutes) or add your PayPal email in your profile settings.
        Payouts happen automatically after the client confirms delivery.
      </p>
      ${ctaButton('Set up payouts now &rarr;', `${APP_URL}/profile/setup`)}
    `),
  })
}

export function emailPayoutPending({
  to, name, jobTitle, amount, currency,
}: { to: string; name: string | null; jobTitle: string; amount: string; currency: string }) {
  const greeting = name ? `Hi ${name},` : 'Hi there,'
  return sendEmail({
    to,
    subject: `You have ${currency} ${amount} waiting — connect Stripe to receive it`,
    html: emailTemplate(`
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">You have money waiting</h2>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;line-height:1.6;">
        ${greeting} Your customer just confirmed delivery for <strong>"${jobTitle}"</strong>.
        Your payment of <strong>${currency} ${amount}</strong> is ready to be sent to you.
      </p>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;line-height:1.6;">
        To receive it, finish connecting your Stripe account. It takes about 5 minutes.
        Once your account is active, the payment will be sent automatically.
      </p>
      ${ctaButton('Finish Stripe setup &rarr;', `${APP_URL}/profile/setup`)}
    `),
  })
}

export function emailQuoteSubmitted({
  to, jobTitle, price, currency, jobUrl,
}: { to: string; jobTitle: string; price: number; currency: string; jobUrl: string }) {
  return sendEmail({
    to,
    subject: `Your quote for "${jobTitle}" was submitted`,
    html: `
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">Quote submitted &#x2705;</h2>
      <p style="margin:0 0 20px;color:#6b6760;font-size:14px;line-height:1.6;">
        Your quote of <strong style="color:#1a1625;">${currency} ${price.toFixed(2)}</strong> for
        <em>${jobTitle}</em> has been sent to the client. You&apos;ll be notified if it&apos;s accepted.
      </p>
      <p style="margin:0;color:#6b6760;font-size:14px;">
        Keep an eye on your messages &mdash; the client may have questions before accepting.
      </p>
      ${ctaButton('View Job &rarr;', `${APP_URL}${jobUrl}`)}
    `,
  })
}

export function emailMakerNewJobNearby({
  to, name, jobTitle, jobMaterial, jobType, distanceKm, jobUrl,
}: {
  to: string
  name: string | null
  jobTitle: string
  jobMaterial: string
  jobType: string
  distanceKm: number
  jobUrl: string
}) {
  const greeting = name ? `Hi ${name},` : 'Hi there,'
  const distance = distanceKm < 5 ? 'less than 5 km' : `${Math.round(distanceKm)} km`
  return sendEmail({
    to,
    subject: `New print request near you: "${jobTitle}"`,
    html: `
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">New job near you</h2>
      <p style="margin:0 0 20px;color:#6b6760;font-size:14px;line-height:1.6;">
        ${greeting} A new print request was just posted <strong style="color:#1a1625;">${distance} from you</strong>.
      </p>
      <div style="background:#f5f4f0;border-radius:12px;padding:16px 20px;margin-bottom:20px;">
        <p style="margin:0 0 6px;font-size:16px;font-weight:700;color:#1a1625;">${jobTitle}</p>
        <p style="margin:0 0 4px;font-size:13px;color:#6b6760;">Material: <strong style="color:#1a1625;">${jobMaterial}</strong></p>
        <p style="margin:0;font-size:13px;color:#6b6760;">Type: <strong style="color:#1a1625;">${jobType}</strong></p>
      </div>
      <p style="margin:0 0 20px;color:#6b6760;font-size:14px;line-height:1.6;">
        Be the first to quote &mdash; clients often accept the first competitive offer they receive.
      </p>
      ${ctaButton('View Request &rarr;', `${APP_URL}${jobUrl}`)}
      <p style="margin:24px 0 0;color:#9e9b94;font-size:12px;line-height:1.6;">
        You&apos;re receiving this because job alerts are enabled on your maker profile.
        <a href="${APP_URL}/profile/setup" style="color:#9e9b94;text-decoration:underline;">Adjust your notification distance</a>.
      </p>
    `,
  })
}

export function emailProfileIncomplete({
  to, name, missingItems,
}: { to: string; name: string | null; missingItems: string[] }) {
  const greeting = name ? `Hi ${name},` : 'Hi there,'
  const list = missingItems
    .map((item) => `<li style="margin:0 0 6px;color:#1a1625;">${item}</li>`)
    .join('')
  return sendEmail({
    to,
    subject: 'Your maker profile is incomplete',
    html: `
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">Your profile is almost ready</h2>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;line-height:1.6;">
        ${greeting} A few things are still missing from your PrintMarketHub maker profile.
        Complete them to appear in search results and start receiving job requests.
      </p>
      <ul style="margin:0 0 20px;padding-left:20px;font-size:14px;line-height:1.8;">
        ${list}
      </ul>
      <p style="margin:0;color:#6b6760;font-size:14px;line-height:1.6;">
        It only takes a few minutes. Makers with complete profiles are already quoting jobs near you.
      </p>
      ${ctaButton('Complete my profile &rarr;', `${APP_URL}/profile/setup`)}
    `,
  })
}

export function emailOnboardingReminder({ to, name }: { to: string; name: string | null }) {
  const greeting = name ? `Hi ${name},` : 'Hi there,'
  return sendEmail({
    to,
    subject: 'Complete your PrintMarketHub profile',
    html: `
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">You&apos;re almost there!</h2>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;line-height:1.6;">
        ${greeting} You signed up for PrintMarketHub but haven&apos;t finished setting up your profile yet.
        Complete it now to start posting jobs or receiving quote requests from clients.
      </p>
      ${ctaButton('Complete my profile &rarr;', `${APP_URL}/onboarding`)}
    `,
  })
}

export function emailDeliveryReminder({
  to, name, jobTitle, jobUrl, isSecondReminder, autoReleaseDate,
}: {
  to: string
  name: string | null
  jobTitle: string
  jobUrl: string
  isSecondReminder: boolean
  autoReleaseDate: string
}) {
  const greeting = name ? `Hi ${name},` : 'Hi there,'
  const subject = isSecondReminder
    ? `Final reminder: confirm receipt of "${jobTitle}"`
    : `Did you receive your order for "${jobTitle}"?`
  return sendEmail({
    to,
    subject,
    html: `
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">
        ${isSecondReminder ? 'Last chance to confirm or dispute' : 'Did you receive your order?'}
      </h2>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;line-height:1.6;">
        ${greeting} Your order for <strong>${jobTitle}</strong> was shipped a while ago.
        ${isSecondReminder
          ? `This is your final reminder. If we don&apos;t hear from you by <strong>${autoReleaseDate}</strong>, payment will be automatically released to the maker.`
          : 'Please confirm you received it so the maker can be paid, or raise a dispute if there is a problem.'}
      </p>
      ${ctaButton('View order', `${APP_URL}${jobUrl}`)}
    `,
  })
}

export function emailDeadlinePassed({
  to, name, jobTitle, jobUrl,
}: { to: string; name: string | null; jobTitle: string; jobUrl: string }) {
  const greeting = name ? `Hi ${name},` : 'Hi there,'
  return sendEmail({
    to,
    subject: `Your print request "${jobTitle}" has expired`,
    html: emailTemplate(`
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">Your request has expired</h2>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;line-height:1.6;">
        ${greeting} Your request <strong>${jobTitle}</strong> reached its deadline without receiving any quotes.
      </p>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;line-height:1.6;">
        You can extend the deadline to give makers more time, or close the request if you no longer need it.
        The request stays visible to you but won&apos;t appear on the public feed until you update the deadline.
      </p>
      ${ctaButton('Extend or close my request', `${APP_URL}${jobUrl}`)}
    `),
  })
}

export function emailShipReminder({
  to, name, jobTitle, jobUrl, daysLeft,
}: { to: string; name: string | null; jobTitle: string; jobUrl: string; daysLeft: number }) {
  const greeting = name ? `Hi ${name},` : 'Hi there,'
  const isOverdue = daysLeft <= 0
  const subject = isOverdue
    ? `Shipping overdue: "${jobTitle}"`
    : `${daysLeft} day${daysLeft === 1 ? '' : 's'} left to ship "${jobTitle}"`
  const headline = isOverdue ? 'Your shipping deadline has passed' : `${daysLeft} day${daysLeft === 1 ? '' : 's'} left to ship`
  const body = isOverdue
    ? `${greeting} The shipping deadline for <strong>${jobTitle}</strong> has passed. Please ship the item as soon as possible and mark it as shipped so the customer knows it&apos;s on its way.`
    : `${greeting} You have <strong>${daysLeft} day${daysLeft === 1 ? '' : 's'}</strong> left to ship <strong>${jobTitle}</strong>. Please ship the item and mark it as shipped before the deadline.`
  return sendEmail({
    to,
    subject,
    html: emailTemplate(`
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:${isOverdue ? '#dc2626' : '#1a1625'};">${headline}</h2>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;line-height:1.6;">${body}</p>
      ${ctaButton('Mark as shipped', `${APP_URL}${jobUrl}`)}
    `),
  })
}

export function emailAutoReleased({
  to, name, jobTitle, jobUrl,
}: { to: string; name: string | null; jobTitle: string; jobUrl: string }) {
  const greeting = name ? `Hi ${name},` : 'Hi there,'
  return sendEmail({
    to,
    subject: `Payment released for "${jobTitle}"`,
    html: `
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">Payment released to maker</h2>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;line-height:1.6;">
        ${greeting} Because we didn&apos;t receive confirmation for <strong>${jobTitle}</strong> within 14 days of shipping, payment has been automatically released to the maker.
      </p>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;line-height:1.6;">
        If you have an issue with your order, please contact us at <a href="mailto:hello@printmarkethub.com" style="color:#D4A017;">hello@printmarkethub.com</a>.
      </p>
      ${ctaButton('View order', `${APP_URL}${jobUrl}`)}
    `,
  })
}

export function emailCertificationMoreInfo({
  to, name, requestedLevel, adminNotes,
}: { to: string; name: string | null; requestedLevel: number; adminNotes: string }) {
  const greeting = name ? `Hi ${name},` : 'Hi there,'
  return sendEmail({
    to,
    subject: 'Your certification application: additional information needed',
    html: `
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">Additional information needed</h2>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;line-height:1.6;">
        ${greeting} We reviewed your application for <strong style="color:#1a1625;">Level ${requestedLevel} certification</strong> and need a bit more information before we can proceed.
      </p>
      <div style="background:#f5f4f0;border-radius:10px;padding:16px 20px;margin:0 0 20px;">
        <p style="margin:0;color:#1a1625;font-size:14px;line-height:1.6;">${adminNotes}</p>
      </div>
      <p style="margin:0;color:#6b6760;font-size:14px;line-height:1.6;">
        Please reply to this email or resubmit your application from your profile once you have the additional information ready.
      </p>
      ${ctaButton('Go to my profile', `${APP_URL}/profile/setup`)}
    `,
  })
}

export function emailCertificationRejected({
  to, name, requestedLevel, adminNotes,
}: { to: string; name: string | null; requestedLevel: number; adminNotes: string | null }) {
  const greeting = name ? `Hi ${name},` : 'Hi there,'
  return sendEmail({
    to,
    subject: 'Your certification application was not approved',
    html: `
      <h2 style="margin:0 0 8px;font-size:20px;font-weight:800;color:#1a1625;">Application not approved</h2>
      <p style="margin:0 0 16px;color:#6b6760;font-size:14px;line-height:1.6;">
        ${greeting} After reviewing your application for <strong style="color:#1a1625;">Level ${requestedLevel} certification</strong>, we were not able to approve it at this time.
      </p>
      ${adminNotes ? `
      <div style="background:#f5f4f0;border-radius:10px;padding:16px 20px;margin:0 0 20px;">
        <p style="margin:0;color:#1a1625;font-size:14px;line-height:1.6;">${adminNotes}</p>
      </div>` : ''}
      <p style="margin:0;color:#6b6760;font-size:14px;line-height:1.6;">
        You are welcome to apply again once you have addressed the feedback above. If you have any questions, reply to this email.
      </p>
      ${ctaButton('Go to my profile', `${APP_URL}/profile/setup`)}
    `,
  })
}
