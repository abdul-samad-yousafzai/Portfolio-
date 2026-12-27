import { NextResponse, type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

export async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isLoginPage = pathname === '/admin/login';
  const { supabase, response, user } = await updateSession(request);

  const withCookies = (target: NextResponse) => {
    response.cookies.getAll().forEach((cookie) => target.cookies.set(cookie));
    return target;
  };
  const redirectTo = (path: string) =>
    withCookies(NextResponse.redirect(new URL(path, request.url)));

  if (!supabase) {
    return isLoginPage ? response : redirectTo('/admin/login');
  }
  if (!user) {
    return isLoginPage ? response : redirectTo('/admin/login');
  }

  const { data: admin, error } = await supabase.from('admin_users')
    .select('role').eq('id', user.id).maybeSingle();
  if (error) {
    return withCookies(new NextResponse('Unable to verify admin access.', { status: 500 }));
  }
  if (admin?.role !== 'admin') {
    return withCookies(new NextResponse('Forbidden', { status: 403 }));
  }
  if (isLoginPage) return redirectTo('/admin');

  return response;
}

export const config = { matcher: ['/admin/:path*'] };