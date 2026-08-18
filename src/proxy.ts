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

function isAppLocale(value: string): value is (typeof routing.locales)[number] {
  return (routing.locales as readonly string[]).includes(value);
}

function getPathInfo(request: NextRequest) {
  const pathname = request.nextUrl.pathname || '/';
  const firstSegment = pathname.split('/').filter(Boolean)[0] ?? '';
  const hasLocalePrefix = isAppLocale(firstSegment);
  const locale = hasLocalePrefix ? firstSegment : routing.defaultLocale;
  const stripped = hasLocalePrefix ? pathname.slice(firstSegment.length + 1) || '/' : pathname;
  const pathWithoutLocale = stripped.startsWith('/') ? stripped : `/${stripped}`;
  return { locale, pathWithoutLocale };
}

function redirectTo(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return NextResponse.redirect(url);
}

function isOpsRole(role: string | null | undefined) {
  if (!role) return false;
  const resolved = role === 'super_admin' ? 'admin' : role === 'user' ? 'customer' : role;
  return (OPS_ROLES as string[]).includes(resolved) || role === 'super_admin';
}

function applyCookies(from: NextResponse, to: NextResponse) {
  from.cookies.getAll().forEach((cookie) => {
    to.cookies.set(cookie);
  });
  return to;
}

export async function proxy(request: NextRequest) {
  const intlResponse = intlMiddleware(request);
  if (intlResponse.status >= 300 && intlResponse.status < 400) {
    return intlResponse;
  }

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
      return redirectTo(request, `/${locale}/login`);
    }
    if (isAdmin && !demoOps) {
      return redirectTo(request, demoAgent ? `/${locale}/agent` : `/${locale}/account`);
    }
    if (isAgent && !demoAgent) {
      return redirectTo(request, demoOps ? `/${locale}/admin` : `/${locale}/account`);
    }
    if (isAuth && demoUser && !pathWithoutLocale.startsWith('/reset-password')) {
      const dest = demoOps ? `/${locale}/admin` : demoAgent ? `/${locale}/agent` : `/${locale}/account`;
      return redirectTo(request, dest);
    }
    return intlResponse;
  }

  if (!isSupabaseConfigured()) {
    if (isProtected || isAdmin || isAgent) {
      return redirectTo(request, `/${locale}/login`);
    }
    return intlResponse;
  }

  const { supabase, supabaseResponse } = createClient(request);
  const { data: { user } } = await supabase.auth.getUser();

  if ((isProtected || isAdmin || isAgent) && !user) {
    return applyCookies(supabaseResponse, redirectTo(request, `/${locale}/login`));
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
      return applyCookies(supabaseResponse, redirectTo(request, `/${locale}/account`));
    }
    if (isAgent && (!active || role !== 'delivery_agent')) {
      return applyCookies(supabaseResponse, redirectTo(request, `/${locale}/account`));
    }
  }

  if (isAuth && user && !pathWithoutLocale.startsWith('/reset-password')) {
    return applyCookies(supabaseResponse, redirectTo(request, `/${locale}/account`));
  }

  return applyCookies(supabaseResponse, intlResponse);
}

export const config = {
  matcher: ['/', '/((?!api|_next|_vercel|.*\\..*).*)'],
};
