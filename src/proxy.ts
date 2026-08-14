import createMiddleware from 'next-intl/middleware';
import { type NextRequest, NextResponse } from 'next/server';
import { routing } from '@/i18n/routing';
import { createClient } from '@/lib/supabase/middleware';
import { appConfig } from '@/lib/config/app-config';

const intlMiddleware = createMiddleware(routing);

const protectedRoutes = ['/dashboard', '/account'];
const adminRoutes = ['/admin'];
const authRoutes = ['/login', '/register', '/forgot-password', '/reset-password'];

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const locale = pathname.split('/')[1] || 'ar';
  const pathWithoutLocale = pathname.replace(`/${locale}`, '') || '/';

  if (appConfig.isDemoMode) {
    return intlMiddleware(request);
  }

  const { supabase, supabaseResponse } = createClient(request);
  if (!supabase) {
    return intlMiddleware(request);
  }

  const { data: { user } } = await supabase.auth.getUser();

  const isProtected = protectedRoutes.some((r) => pathWithoutLocale.startsWith(r));
  const isAdmin = adminRoutes.some((r) => pathWithoutLocale.startsWith(r));
  const isAuth = authRoutes.some((r) => pathWithoutLocale.startsWith(r));

  if ((isProtected || isAdmin) && !user) {
    return NextResponse.redirect(new URL(`/${locale}/login`, request.url));
  }

  if (isAdmin && user) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('user_id', user.id)
      .single();

    if (!profile || !['admin', 'super_admin'].includes(profile.role)) {
      return NextResponse.redirect(new URL(`/${locale}/account`, request.url));
    }
  }

  if (isAuth && user) {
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
