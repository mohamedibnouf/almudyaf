import { getSession, getProfile } from '@/lib/auth/session';
import { Navbar } from '@/components/layout/navbar';

export async function SiteHeader() {
  const session = await getSession();
  const profile = await getProfile();
  return (
    <Navbar
      isLoggedIn={Boolean(session)}
      isAdminUser={profile?.role === 'admin' || profile?.role === 'super_admin' || profile?.role === 'manager'}
    />
  );
}
