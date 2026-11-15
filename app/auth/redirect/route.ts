import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

import { authOptions } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
console.log("Redirect route session:", session);
    if (!session?.user) {
      return NextResponse.redirect(
        new URL(
          "/login",
          process.env.NEXTAUTH_URL ||
            "http://localhost:3000"
        )
      );
    }

    const role = (
      session.user as {
        role?: string;
      }
    ).role;

    console.log("Authentication redirect role:", role);

    switch (role) {
      case "SELLER":
        return NextResponse.redirect(
          new URL(
            "/seller-center",
            process.env.NEXTAUTH_URL ||
              "http://localhost:3000"
          )
        );

      case "SUPER_ADMIN":
      case "ADMIN":
        return NextResponse.redirect(
          new URL(
            "/admin",
            process.env.NEXTAUTH_URL ||
              "http://localhost:3000"
          )
        );

      case "EMPLOYEE":
        return NextResponse.redirect(
          new URL(
            "/employee",
            process.env.NEXTAUTH_URL ||
              "http://localhost:3000"
          )
        );

      case "BUYER":
      default:
        return NextResponse.redirect(
          new URL(
            "/dashboard",
            process.env.NEXTAUTH_URL ||
              "http://localhost:3000"
          )
        );
    }
  } catch (error) {
    console.error(
      "Authentication redirect error:",
      error
    );

    return NextResponse.redirect(
      new URL(
        "/login",
        process.env.NEXTAUTH_URL ||
          "http://localhost:3000"
      )
    );
  }
}