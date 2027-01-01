import type { NextConfig } from "next";

/** Class standard rule 2.4. HSTS is Vercel's default on the custom domain and is not redeclared. */
export const SECURITY_HEADERS = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

export const NEW_HOST = "https://rootsandromance.travelschooling.com";

/**
 * The old address. Hostinger still auto-deploys `master` to scottmacscott.com, so this
 * same build runs there and turns that instance into a redirector (work order criterion
 * 22). Config redirects run before `src/proxy.ts`, which stays byte-identical to Word
 * Power's, and need no database or environment.
 */
export const OLD_HOSTS = ["scottmacscott.com", "www.scottmacscott.com"];

/**
 * The class's address until January 2027. It stays on the same Vercel project and forwards
 * pages for good, so old links and home-screen icons keep working. Three differences from
 * OLD_HOSTS:
 * - `/api/` and `/_next/` are not forwarded, so a lesson that was already open at the old
 *   address when this shipped can still save (its calls are same-origin, and a forward to
 *   another origin would be blocked by the browser).
 * - The quiz pages (`/lesson/…`, `/review/session`) still open at the old address too. Answers
 *   kept across a portal sign-in sit in that origin's sessionStorage, and only the same page
 *   there can send them (`src/components/pending-recovery.tsx`). Leaving the quiz goes to
 *   `/learn`, which forwards.
 * - The forward is temporary (307). Browsers remember a permanent one, which would make
 *   going back hard. Once the new address has settled, set `permanent` to true and forward
 *   the quiz pages as well.
 */
export const PREVIOUS_CLASS_HOST = "wordwave.travelschooling.com";

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/(.*)", headers: SECURITY_HEADERS }];
  },
  async redirects() {
    return [
      ...OLD_HOSTS.map((host) => ({
        source: "/:path*",
        has: [{ type: "host" as const, value: host }],
        destination: `${NEW_HOST}/:path*`,
        permanent: true,
      })),
      {
        source: "/:path((?!api/|_next/|lesson/|review/session).*)",
        has: [{ type: "host" as const, value: PREVIOUS_CLASS_HOST }],
        destination: `${NEW_HOST}/:path`,
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
