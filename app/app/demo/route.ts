import { NextResponse, type NextRequest } from "next/server";

export function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/", request.url));
  response.cookies.set("demo", "true", { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/" });
  return response;
}

export function POST(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/proceed", request.url), 303);
  response.cookies.delete("demo");
  return response;
}
