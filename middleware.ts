export { default } from "next-auth/middleware";

export const config = {
  matcher: [
    "/admin/:path*",
    "/dashboard/:path*",
    "/employee/:path*",
    "/profile/:path*",
    "/wallet/:path*",
    "/checkout/:path*",
    "/seller-center/:path*",
  ],
};