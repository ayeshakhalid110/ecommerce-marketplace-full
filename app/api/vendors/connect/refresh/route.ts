import { redirect } from 'next/navigation'

// Stripe redirects here if an onboarding link expires before the vendor finishes.
// We just send them back to the dashboard, where they can click "Connect" again.
export async function GET() {
  redirect('/dashboard/vendor?stripe=refresh')
}
