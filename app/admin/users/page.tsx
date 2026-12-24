
import { redirect } from "next/navigation";
import { UserRole } from "@prisma/client";
import { getAdminUser } from "@/lib/admin-auth";
import { prisma } from "@/lib/prisma";
import UserManagementControls from "./user-management-controls";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const admin = await getAdminUser();

  if (!admin) {
    redirect("/login");
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      username: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      status: true,
      createdAt: true,
    },
  });

  const totalUsers = users.length;

  const adminUsers = users.filter(
    (user) =>
      user.role === UserRole.ADMIN ||
      user.role === UserRole.SUPER_ADMIN
  ).length;

  const sellers = users.filter(
    (user) => user.role === UserRole.SELLER
  ).length;

  const buyers = users.filter(
    (user) => user.role === UserRole.BUYER
  ).length;

  return (
    <main className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="mx-auto max-w-7xl space-y-8">
        <div>
          <a
            href="/admin"
            className="text-sm font-medium text-blue-600 hover:underline"
          >
            ← Back to Admin Dashboard
          </a>

          <h1 className="mt-4 text-3xl font-bold text-slate-900">
            User Management
          </h1>

          <p className="mt-2 text-slate-600">
            Manage registered users and monitor platform accounts.
          </p>

          <p className="mt-2 text-sm text-slate-500">
            Signed in as: {admin.role}
          </p>
        </div>

        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard title="Total Users" value={totalUsers} />
          <StatCard title="Administrators" value={adminUsers} />
          <StatCard title="Sellers" value={sellers} />
          <StatCard title="Buyers" value={buyers} />
        </section>

        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <h2 className="text-xl font-semibold text-slate-900">
              Registered Users
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Showing {totalUsers} registered accounts.
            </p>
          </div>

          {users.length === 0 ? (
            <div className="p-10 text-center text-slate-500">
              No registered users found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-100 text-slate-600">
                  <tr>
                    <th className="p-4">User</th>
                    <th className="p-4">Username</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Registered</th>
                    <th className="p-4">Management</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {users.map((user) => (
                    <tr key={user.id} className="hover:bg-slate-50">
                      <td className="whitespace-nowrap p-4 font-medium text-slate-900">
                        {user.firstName} {user.lastName}
                      </td>

                      <td className="p-4 text-slate-600">
                        {user.username}
                      </td>

                      <td className="p-4 text-slate-600">
                        {user.email}
                      </td>

                      <td className="p-4">
                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                          {user.role}
                        </span>
                      </td>

                      <td className="p-4">
                        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                          {user.status}
                        </span>
                      </td>

                      <td className="whitespace-nowrap p-4 text-slate-500">
                        {user.createdAt.toLocaleDateString()}
                      </td>

                      <td className="p-4">
                        <UserManagementControls
                          userId={user.id}
                          username={user.username}
                          role={user.role}
                          status={user.status}
                          adminRole={admin.role}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

function StatCard({
  title,
  value,
}: {
  title: string;
  value: number;
}) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className="mt-2 text-3xl font-bold text-slate-900">
        {value.toLocaleString()}
      </p>
    </div>
  );
}
