import Link from "next/link"
import {
  ArrowLeft,
  Shield,
  Users,
  Store,
  Package,
  Coins,
  Wallet,
  BarChart3,
  AlertTriangle,
} from "lucide-react"
import { Button } from "@/components/ui/button"

export default function AdminPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 to-gray-200">
      <div className="container mx-auto px-4 py-8">

        <Link href="/">
          <Button variant="outline" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <div className="bg-white rounded-xl shadow-xl p-8">

          <div className="flex justify-center mb-4">
            <Shield className="w-16 h-16 text-red-600" />
          </div>

          <h1 className="text-4xl font-bold text-center mb-2">
            Admin Dashboard
          </h1>

          <p className="text-center text-gray-600 mb-8">
            Manage Tororo PiMall Obzolende from one secure control center.
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

            <div className="bg-blue-50 rounded-xl p-6 border">
              <Users className="w-10 h-10 text-blue-600 mb-3" />
              <h2 className="text-xl font-bold mb-2">Users</h2>
              <p>Total Users: 0</p>
              <Button className="mt-4 w-full">
                Manage Users
              </Button>
            </div>

            <div className="bg-orange-50 rounded-xl p-6 border">
              <Store className="w-10 h-10 text-orange-600 mb-3" />
              <h2 className="text-xl font-bold mb-2">Sellers</h2>
              <p>Registered Sellers: 0</p>
              <Link href="/admin/businesses">
  <Button className="mt-4 w-full">
    Manage Sellers
  </Button>
</Link>
            </div>

            <div className="bg-green-50 rounded-xl p-6 border">
              <Package className="w-10 h-10 text-green-600 mb-3" />
              <h2 className="text-xl font-bold mb-2">Products</h2>
              <p>Products Listed: 0</p>
              <Link href="/admin/products">
  <Button className="mt-4 w-full">
    Manage Products
  </Button>
</Link>
            </div>

            <div className="bg-yellow-50 rounded-xl p-6 border">
              <Coins className="w-10 h-10 text-yellow-600 mb-3" />
              <h2 className="text-xl font-bold mb-2">Admin Commission</h2>
              <p>Total Commission: 0 Pi</p>
              <Button className="mt-4 w-full">
                View Commission
              </Button>
            </div>

            <div className="bg-purple-50 rounded-xl p-6 border">
              <Wallet className="w-10 h-10 text-purple-600 mb-3" />
              <h2 className="text-xl font-bold mb-2">Pi SACCO</h2>
              <p>Total Savings: 0 Pi</p>
              <Button className="mt-4 w-full">
                View SACCO
              </Button>
            </div>

            <div className="bg-red-50 rounded-xl p-6 border">
              <AlertTriangle className="w-10 h-10 text-red-600 mb-3" />
              <h2 className="text-xl font-bold mb-2">Fraud & Security</h2>
              <p>Flagged Accounts: 0</p>
              <Button className="mt-4 w-full">
                Review Alerts
              </Button>
            </div>

            <div className="bg-indigo-50 rounded-xl p-6 border">
              <BarChart3 className="w-10 h-10 text-indigo-600 mb-3" />
              <h2 className="text-xl font-bold mb-2">Reports</h2>
              <p>Platform Analytics</p>
              <Button className="mt-4 w-full">
                View Reports
              </Button>
            </div>

          </div>

        </div>

      </div>
    </div>
  )
}