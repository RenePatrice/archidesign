import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Back-office only: refreshes the Supabase session cookies and performs an
 * optimistic redirect to the login page. Real authorisation happens in the
 * admin layout/actions (role check) and in the database (RLS).
 */
export async function proxy(request: NextRequest) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const isLogin = request.nextUrl.pathname === "/admin/login";
  if (!url || !key) {
    // local development mode: optimistic check on the signed session cookie
    // (verified for real in the admin layout via getStaffSession)
    const exp = Number(request.cookies.get("ad_local_session")?.value.split(".")[1] ?? 0);
    const localSession = process.env.NODE_ENV !== "production" && exp * 1000 > Date.now();
    if (isLogin || localSession) return NextResponse.next();
    const res = NextResponse.redirect(new URL("/admin/login", request.url));
    res.cookies.delete("ad_local_session");
    return res;
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(toSet) {
        for (const { name, value } of toSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of toSet) response.cookies.set(name, value, options);
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && !isLogin) {
    const login = new URL("/admin/login", request.url);
    return NextResponse.redirect(login);
  }
  return response;
}

export const config = {
  matcher: ["/admin/:path*"],
};
