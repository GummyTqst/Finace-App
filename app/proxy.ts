// app : /proxy.ts

import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  const cookies = request.cookies;
  const token = cookies.has("token");

  if (cookies.get("demo")?.value === "true") return NextResponse.next();

  if (!token) {
    if (request.nextUrl.pathname === "/") {
      return NextResponse.redirect(new URL("/welcome", request.url));
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }
}

export const config = {
  matcher: ["/((?!demo(?:/|$)|welcome(?:/|$)|proceed(?:/|$)|signup(?:/|$)|login(?:/|$)|_next(?:/|$)|avatars(?:/|$)|.*\\.(?:css|js)$).*)"],
};
