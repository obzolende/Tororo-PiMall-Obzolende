
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Eye,
  ShieldCheck,
  Bell,
  Database,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function PrivacySettingsPage() {
  const [settings, setSettings] = useState({
    showProfile: true,
    showActivity: false,
    emailNotifications: true,
    marketingMessages: false,
  });

  const updateSetting = (key: keyof typeof settings) => {
    setSettings((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  const privacyOptions = [
    {
      key: "showProfile" as const,
      title: "Profile Visibility",
      description: "Allow other PiMall members to view your public profile.",
      icon: Eye,
    },
    {
      key: "showActivity" as const,
      title: "Activity Visibility",
      description: "Allow other members to see your marketplace activity.",
      icon: ShieldCheck,
    },
    {
      key: "emailNotifications" as const,
      title: "Email Notifications",
      description: "Receive important account and order updates by email.",
      icon: Bell,
    },
    {
      key: "marketingMessages" as const,
      title: "Marketing Messages",
      description: "Receive marketplace promotions and announcements.",
      icon: Bell,
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6">
      <div className="max-w-3xl mx-auto space-y-6">

        <div className="flex items-center gap-3">
          <Link href="/profile/settings">
            <Button variant="outline" size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>

          <div>
            <h1 className="text-2xl font-bold">Privacy Settings</h1>
            <p className="text-sm text-gray-600">
              Manage your privacy and communication preferences.
            </p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5" />
              Privacy Preferences
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-5">
            {privacyOptions.map((option) => {
              const Icon = option.icon;

              return (
                <div
                  key={option.key}
                  className="flex items-center justify-between gap-4 border-b pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex items-start gap-3">
                    <Icon className="w-5 h-5 text-gray-600 mt-1" />

                    <div>
                      <p className="font-medium">{option.title}</p>
                      <p className="text-sm text-gray-500">
                        {option.description}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings[option.key]}
                    onClick={() => updateSetting(option.key)}
                    className={`relative w-12 h-6 rounded-full transition-colors ${
                      settings[option.key]
                        ? "bg-purple-600"
                        : "bg-gray-300"
                    }`}
                  >
                    <span
                      className={`absolute top-1 w-4 h-4 rounded-full bg-white transition-transform ${
                        settings[option.key]
                          ? "translate-x-7"
                          : "translate-x-1"
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Database className="w-5 h-5" />
              Personal Data
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-3">
            <p className="text-sm text-gray-600">
              Your personal information is used to operate your PiMall
              account, process orders and provide marketplace services.
            </p>

            <p className="text-sm text-gray-600">
              Your Pi authentication credentials and private account
              information should never be shared with other members.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5" />
              Account Protection
            </CardTitle>
          </CardHeader>

          <CardContent>
            <p className="text-sm text-gray-600">
              Protect your account by using a strong password and
              keeping your login information confidential.
            </p>
          </CardContent>
        </Card>

        <p className="text-xs text-gray-500 text-center">
          Privacy controls are currently session-only. Permanent
          storage and enforcement will be connected in the next stage.
        </p>

        <Link href="/profile">
          <Button variant="outline" className="w-full">
            Return to Profile
          </Button>
        </Link>

      </div>
    </div>
  );
}
