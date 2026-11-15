"use client";

import { useState } from "react";
import Link from "next/link";

import { signIn } from "next-auth/react";

import {
  ArrowLeft,
  LogIn,
  User,
  Lock,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (loading) {
      return;
    }

    setLoading(true);

    try {
     const result = await signIn("credentials", {
        redirect: false,
        username: form.username.trim(),
        password: form.password,
      });

      if (result?.error) {
        setLoading(false);
        alert("Invalid username/email or password.");
        return;
      } 

     
/*
 * Login succeeded. Use the role returned by the
 * authenticated session to choose the destination.
 */

let session: any = null;

for (let attempt = 0; attempt < 5; attempt++) {
  const response = await fetch("/api/auth/session", {
    credentials: "include",
    cache: "no-store",
  });

  session = await response.json();

  if (session?.user?.role) {
    break;
  }

  await new Promise((resolve) => setTimeout(resolve, 500));
}

const role = session?.user?.role;

if (role === "SELLER") {
  window.location.href = "/seller-center";
} else if (role === "ADMIN" || role === "SUPER_ADMIN") {
  window.location.href = "/admin";
} else if (role === "EMPLOYEE") {
  window.location.href = "/employee";
} else if (role === "BUYER") {
  window.location.href = "/dashboard";
} else {
  setLoading(false);
  alert("Your login succeeded, but your account role could not be identified. Please try again.");
}
    } catch (error) {
      console.error("Login error:", error);

      setLoading(false);

      alert(
        "Unable to complete login. Please try again."
      );
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-10">

        <Link href="/">
          <Button
            variant="outline"
            className="mb-6"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Home
          </Button>
        </Link>

        <div className="mx-auto max-w-md">
          <Card className="shadow-xl">
            <CardContent className="p-8">

              <div className="mb-8 text-center">
                <LogIn className="mx-auto mb-4 h-16 w-16 text-blue-600" />

                <h1 className="text-3xl font-bold">
                  Login
                </h1>

                <p className="mt-2 text-gray-600">
                  Welcome to Tororo PiMall Obzolende
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                className="space-y-5"
              >

                <div>
                  <Label htmlFor="username">
                    Username or Email
                  </Label>

                  <div className="relative mt-2">
                    <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />

                    <Input
                      id="username"
                      name="username"
                      value={form.username}
                      onChange={handleChange}
                      className="pl-10"
                      placeholder="Enter your username or email"
                      autoComplete="username"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="password">
                    Password
                  </Label>

                  <div className="relative mt-2">
                    <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />

                    <Input
                      id="password"
                      type="password"
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      className="pl-10"
                      placeholder="Enter your password"
                      autoComplete="current-password"
                      required
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full"
                >
                  {loading
                    ? "Signing In..."
                    : "Login"}
                </Button>

                <div className="text-center">
                  <Link
                    href="/forgot-password"
                    className="text-blue-600 hover:underline"
                  >
                    Forgot Password?
                  </Link>
                </div>

                <div className="text-center">
                  <span className="text-gray-600">
                    Don't have an account?
                  </span>{" "}

                  <Link
                    href="/register"
                    className="text-blue-600 hover:underline"
                  >
                    Register
                  </Link>
                </div>

              </form>
            </CardContent>
          </Card>
        </div>  
      </div>
    </div>
  );
}