"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  UserPlus,
  User,
  Mail,
  Phone,
  Lock,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function RegisterPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    username: "",
    email: "",
    phone: "",
    piUsername: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      alert("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          username: form.username,
          email: form.email,
          phone: form.phone,
          piUsername: form.piUsername,
          password: form.password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.message);
        setLoading(false);
        return;
      }

      alert("Account created successfully.");

      router.push("/login");
    } catch (error) {
      console.error(error);

      alert("Something went wrong.");
    }

    setLoading(false);
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-100">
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

        <div className="mx-auto max-w-lg">
          <Card className="shadow-xl">
            <CardContent className="p-8">

              <div className="mb-8 text-center">

                <UserPlus className="mx-auto mb-4 h-16 w-16 text-green-600" />

                <h1 className="text-3xl font-bold">
                  Create Account
                </h1>

                <p className="mt-2 text-gray-600">
                  Join Tororo PiMall Obzolende
                </p>

              </div>

              <form
  onSubmit={handleSubmit}
  className="space-y-5"
>
                    <div>
                  <Label>First Name</Label>
                  <Input
                    name="firstName"
                    value={form.firstName}
                    onChange={handleChange}
                    placeholder="Enter your first name"
                    required
                  />
                </div>

                <div>
                  <Label>Last Name</Label>
                  <Input
                    name="lastName"
                    value={form.lastName}
                    onChange={handleChange}
                    placeholder="Enter your last name"
                    required
                  />
                </div>

                <div>
                  <Label>Username</Label>

                  <div className="relative mt-2">
                    <User className="absolute left-3 top-3 h-5 w-5 text-gray-400" />

                    <Input
                      name="username"
                      value={form.username}
                      onChange={handleChange}
                      className="pl-10"
                      placeholder="Choose a username"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label>Email</Label>

                  <div className="relative mt-2">
                    <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />

                    <Input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      className="pl-10"
                      placeholder="Enter your email"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label>Phone Number</Label>

                  <div className="relative mt-2">
                    <Phone className="absolute left-3 top-3 h-5 w-5 text-gray-400" />

                    <Input
                      name="phone"
                      value={form.phone}
                      onChange={handleChange}
                      className="pl-10"
                      placeholder="+256700000000"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label>Pi Username</Label>

                  <Input
                    name="piUsername"
                    value={form.piUsername}
                    onChange={handleChange}
                    placeholder="Enter your Pi Network username"
                  />
                </div>

                <div>
                  <Label>Password</Label>

                  <div className="relative mt-2">
                    <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />

                    <Input
                      type="password"
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      className="pl-10"
                      placeholder="Create a password"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label>Confirm Password</Label>

                  <Input
                    type="password"
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirm your password"
                    required
                  />
                </div>
                                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  {loading ? "Creating Account..." : "Create Account"}
                </Button>

                <div className="text-center">
                  <span className="text-gray-600">
                    Already have an account?
                  </span>{" "}
                  <Link
                    href="/login"
                    className="text-blue-600 hover:underline"
                  >
                    Login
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