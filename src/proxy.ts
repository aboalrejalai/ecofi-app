import { NextResponse, type NextRequest } from "next/server";
import { sites } from "@/data/sites";

const known = new Set(sites.map((s) => s.id));

// With Cache Components the page shell streams with a 200 before notFound() runs,
// so unknown site ids are rewritten here, before rendering starts, to a path that matches
// no route. Next.js then serves the app's not-found page with a real 404 status.
export function proxy(request: NextRequest) {
  const raw = request.nextUrl.pathname.split("/")[2] ?? "";
  let id = raw;
  try {
    id = decodeURIComponent(raw);
  } catch {
    // malformed escape: treat as unknown
  }
  if (!known.has(id)) {
    return NextResponse.rewrite(new URL("/_ecofi/unknown-site", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/sites/:id", "/sites/:id/brief"],
};
