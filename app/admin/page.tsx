
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Users,
  Store,
  Package,
  Coins,
  Wallet,
  ShieldAlert,
  BarChart3,
  Lock,
} from "lucide-react";
import { getAdminUser } from "@/lib/admin-auth";

const adminSections = [
 {
  title: "User Management",
  description: "View and manage marketplace users and their accounts.",
  icon: Users,
  href: "/admin/users",
},
  {
    title: "Seller Management",
    description: "Manage sellers, businesses and seller accounts.",
    icon: Store,
    href: "/admin/sellers",
  },
  {
    title: "Product Management",
    description: "Review and manage marketplace product listings.",
    icon: Package,
    href: "/admin/products",
  },
  {
    title: "Admin Commission",
    description: "Manage platform commissions and commission records.",
    icon: Coins,
    href: null,
  },
  {
    title: "Pi SACCO",
    description: "Manage Pi SACCO administration and related records.",
    icon: Wallet,
    href: null,
  },
  {
    title: "Fraud & Security",
    description: "Review marketplace security and suspicious activity.",
    icon: ShieldAlert,
    href: null,
  },
  {
    title: "Reports",
    description: "Review marketplace activity and performance reports.",
    icon: BarChart3,
    href: null,
  },
];

export default async function AdminDashboardPage() {
  const admin = await getAdminUser();

  if (!admin) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-slate-100 px-4 py-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 rounded-2xl bg-white p-6 shadow-sm">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-blue-600">
                ObzolendePi Administration
              </p>

              <h1 className="text-3xl font-bold text-slate-900">
                Admin Dashboard
              </h1>

              <p className="mt-2 text-slate-600">
                Manage and monitor the Tororo PiMall Obzolende marketplace.
              </p>
            </div>

            <div className="rounded-lg bg-green-50 px-4 py-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-green-700">
                <Lock className="h-4 w-4" />
                Authorized Administrator
              </div>
              <p className="mt-1 text-xs text-green-700">
                Role: {admin.role}
              </p>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-900">
            Administration Modules
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Select a section to manage the marketplace.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {adminSections.map((section) => {
            const Icon = section.icon;

            const content = (
              <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:shadow-md">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50">
                  <Icon className="h-6 w-6 text-blue-700" />
                </div>

                <h3 className="text-lg font-bold text-slate-900">
                  {section.title}
                </h3>

                <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">
                  {section.description}
                </p>

                <div className="mt-5 text-sm font-semibold text-blue-700">
                  {section.href ? "Open section →" : "Coming soon"}
                </div>
              </div>
            );

            return section.href ? (
              <Link
                key={section.title}
                href={section.href}
                className="block rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {content}
              </Link>
            ) : (
              <div key={section.title}>{content}</div>
            );
          })}
        </div>

        <div className="mt-8 rounded-xl border border-blue-200 bg-blue-50 p-5">
          <h2 className="font-bold text-blue-900">
            Payment Reconciliation
          </h2>

          <p className="mt-1 text-sm text-blue-800">
            Review Pi payments that require marketplace recovery or
            administrator investigation.
          </p>

          <Link
            href="/admin/reconciliation"
            className="mt-3 inline-block font-semibold text-blue-700 hover:underline"
          >
            Open Payment Reconciliation →
          </Link>
        </div>

        <footer className="mt-10 border-t border-slate-200 pt-5 text-center text-sm text-slate-500">
          Obzolende Digital Technology · Tororo PiMall Obzolende
        </footer>
      </div>
    </main>
  );
}
