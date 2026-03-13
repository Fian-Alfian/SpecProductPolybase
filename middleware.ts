// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  // Ambil nilai langsung dari request cookies
  const roleCookie = request.cookies.get('user_role');
  const loggedInCookie = request.cookies.get('is_logged_in');
  
  const role = roleCookie?.value;
  const isLoggedIn = loggedInCookie?.value;
  
  const { pathname } = request.nextUrl;

  // DEBUG: Hapus baris ini setelah berhasil
  // console.log({ pathname, role, isLoggedIn });

  if (pathname.startsWith('/admin')) {
    // Jika bukan admin atau tidak login, redirect ke landing page
    if (isLoggedIn !== 'true' || role !== 'admin') {
      return NextResponse.redirect(new URL('/', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*'],
};