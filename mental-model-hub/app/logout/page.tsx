import { redirect } from 'next/navigation'
import { createServerSupabase } from '@/lib/supabase/server'

// IMPORTANT: This MUST be a server component.
// Using a client component with useEffect for logout causes an infinite spinner.
export default async function LogoutPage() {
  const supabase = await createServerSupabase()
  await supabase.auth.signOut()
  redirect('/')
}
