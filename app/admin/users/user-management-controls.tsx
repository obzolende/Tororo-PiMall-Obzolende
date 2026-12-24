
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Props = {
  userId: string;
  username: string;
  role: string;
  status: string;
  adminRole: string;
};

const roles = ["BUYER", "SELLER", "EMPLOYEE", "ADMIN"];

const statuses = ["ACTIVE", "PENDING", "SUSPENDED", "BANNED"];

export default function UserManagementControls({
  userId,
  username,
  role,
  status,
  adminRole,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const isSuperAdmin = adminRole === "SUPER_ADMIN";
  const isProtected = role === "SUPER_ADMIN";

  async function updateUser(field: "role" | "status", value: string) {
    const label = field === "role" ? "role" : "account status";

    if (
      !window.confirm(
        `Are you sure you want to change ${username}'s ${label} to ${value}?`
      )
    ) {
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userId,
          [field]: value,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Unable to update user.");
      }

      setMessage("Update successful.");
      router.refresh();
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-w-48 space-y-2">
      {isProtected ? (
        <p className="text-xs font-semibold text-purple-700">
          Protected SUPER_ADMIN
        </p>
      ) : (
        <>
          {isSuperAdmin && (
            <select
              aria-label={`Change role for ${username}`}
              disabled={loading}
              value={role}
              onChange={(event) => updateUser("role", event.target.value)}
              className="w-full rounded-md border border-slate-300 bg-white p-2 text-xs"
            >
              {roles.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          )}

          <select
            aria-label={`Change status for ${username}`}
            disabled={loading}
            value={status}
            onChange={(event) => updateUser("status", event.target.value)}
            className="w-full rounded-md border border-slate-300 bg-white p-2 text-xs"
          >
            {statuses.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </>
      )}

      {loading && (
        <p className="text-xs text-blue-600">Updating...</p>
      )}

      {message && (
        <p
          role="status"
          className={`text-xs ${
            message === "Update successful."
              ? "text-green-700"
              : "text-red-600"
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );
}
