import createMiddleware from 'next-intl/middleware';
import { type NextRequest, NextResponse } from 'next/server';
import { routing } from '@/i18n/routing';
import { createClient } from '@/lib/supabase/middleware';
import { isDemoMode, isSupabaseConfigured } from '@/lib/supabase/env';
import { DEMO_SESSION_COOKIE, parseDemoRole } from '@/lib/demo/constants';
import { OPS_ROLES } from '@/types/database';

const intlMiddleware = createMiddleware(routing);

const protectedRoutes = ['/account', '/dashboard'];
const adminRoutes = ['/admin'];
const agentRoutes = ['/agent'];
const authRoutes = ['/login', '/register', '/forgot-password', '/reset-password'];

function getPathInfo(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const locale = pathname.split('/')[1] || 'ar';
  const pathWithoutLocale = pathname.replace(`/${locale}`, '') || '/';
  return { locale, pathWithoutLocale };
}

function isOpsRole(role: string | null | undefined) {
  if (!role) return false;
  const resolved = role === 'super_admin' ? 'admin' : role === 'user' ? 'customer' : role;
  return (OPS_ROLES as string[]).includes(resolved) || role === 'super_admin';
}

export async function proxy(request: NextRequest) {
  const { locale, pathWithoutLocale } = getPathInfo(request);
  const isProtected = protectedRoutes.some((r) => pathWithoutLocale.startsWith(r));
  const isAdmin = adminRoutes.some((r) => pathWithoutLocale.startsWith(r));
  const isAgent = agentRoutes.some((r) => pathWithoutLocale.startsWith(r));
  const isAuth = authRoutes.some((r) => pathWithoutLocale.startsWith(r));

  if (isDemoMode()) {
    const cookie = request.cookies.get(DEMO_SESSION_COOKIE)?.value;
    const demoRole = parseDemoRole(cookie);
    const demoUser = demoRole !== null;
    const demoOps = demoRole === 'admin' || demoRole === 'staff' || demoRole === 'warehouse';
    const demoAgent = demoRole === 'agent';

    if ((isProtected || isAdmin || isAgent) && !demoUser) {
      return NextResponse.redirect(new URL(`/${locale}/login`, request.url));
    }
    if (isAdmin && !demoOps) {
      return NextResponse.redirect(new URL(demoAgent ? `/${locale}/agent` : `/${locale}/account`, request.url));
    }
    if (isAgent && !demoAgent) {
      return NextResponse.redirect(new URL(demoOps ? `/${locale}/admin` : `/${locale}/account`, request.url));
    }
    if (isAuth && demoUser) {
      const dest = demoOps ? `/${locale}/admin` : demoAgent ? `/${locale}/agent` : `/${locale}/account`;
      return NextResponse.redirect(new URL(dest, request.url));
    }
    return intlMiddleware(request);
  }

  if (!isSupabaseConfigured()) {
    if (isProtected || isAdmin || isAgent) {
      return NextResponse.redirect(new URL(`/${locale}/login`, request.url));
    }
    return intlMiddleware(request);
  }

  const { supabase, supabaseResponse } = createClient(request);
  const { data: { user } } = await supabase.auth.getUser();

  if ((isProtected || isAdmin || isAgent) && !user) {
    return NextResponse.redirect(new URL(`/${locale}/login`, request.url));
  }

  if ((isAdmin || isAgent) && user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role, status')
      .eq('user_id', user.id)
      .single();
    const role = profile?.role ?? null;
    const active = profile?.status === 'active';
    if (isAdmin && (!active || !isOpsRole(role))) {
      return NextResponse.redirect(new URL(`/${locale}/account`, request.url));
    }
    if (isAgent && (!active || role !== 'delivery_agent')) {
      return NextResponse.redirect(new URL(`/${locale}/account`, request.url));
    }
  }

  if (isAuth && user && !pathWithoutLocale.startsWith('/reset-password')) {
    return NextResponse.redirect(new URL(`/${locale}/account`, request.url));
  }

  const intlResponse = intlMiddleware(request);
  supabaseResponse.cookies.getAll().forEach((cookie) => {
    intlResponse.cookies.set(cookie.name, cookie.value);
  });
  return intlResponse;
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
