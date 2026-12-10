import { NextResponse, type NextRequest } from "next/server";

import { isInternalPath, resolvePublicPath } from "@/lib/routes";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const internalPath = resolvePublicPath(pathname);
  if (internalPath) {
    const url = request.nextUrl.clone();
    url.pathname = internalPath;
    return NextResponse.rewrite(url);
  }

  if (isInternalPath(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/404";
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/post-:slug", "/posts/:path*"],
};
