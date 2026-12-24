
"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Lock, Mail, ShieldCheck, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function AccountSettingsPage() {
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [showEmailInfo, setShowEmailInfo] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="max-w-3xl mx-auto space-y-6">

        <div className="flex items-center gap-3">
          <Link href="/profile">
            <Button variant="outline" size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Account Settings</h1>
            <p className="text-sm text-gray-600">
              Manage your PiMall account.
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-600 text-sm">
              Update your name and phone number from your Profile page.
            </p>
            <Link href="/profile">
              <Button className="mt-4">
                Edit Profile
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mail className="w-5 h-5" />
              Email Address
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-gray-600">
              Your email address is used to identify your PiMall account.
            </p>
            <Button
              variant="outline"
              onClick={() => setShowEmailInfo(!showEmailInfo)}
            >
              {showEmailInfo ? "Hide information" : "Email settings"}
            </Button>

            {showEmailInfo && (
              <p className="text-sm text-gray-600">
                Email changes are currently protected. Email verification
                must be implemented before an address can be changed.
              </p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5" />
              Password and Security
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-gray-600">
              Manage the security of your marketplace account.
            </p>

            <Button
              variant="outline"
              onClick={() => setShowPasswordForm(!showPasswordForm)}
            >
              {showPasswordForm ? "Close" : "Password settings"}
            </Button>

            {showPasswordForm && (
              <div className="rounded-lg bg-gray-100 p-4 space-y-2">
                <p className="font-medium text-sm">
                  Password management
                </p>
                <p className="text-sm text-gray-600">
                  Secure password changing is not connected yet.
                  We will implement it with current-password verification.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5" />
              Account Security
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600">
              Keep your login credentials private. Never share your
              password or Pi authentication details with anyone.
            </p>
          </CardContent>
        </Card>

      </div>
    </div>
  );
}
