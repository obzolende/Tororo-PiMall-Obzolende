import Link from "next/link"
import {
  ArrowLeft,
  Shield,
  Users,
  UserCog,
  KeyRound,
  Lock,
  Settings,
  CheckCircle,
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export default function RoleManagementPage() {
  const roles = [
    {
      role: "Super Admin",
      description: "Complete control over the entire platform.",
      color: "text-red-600",
    },
    {
      role: "Platform Administrator",
      description: "Manages users, marketplace and platform settings.",
      color: "text-blue-600",
    },
    {
      role: "Finance Officer",
      description: "Manages SACCO, Escrow, commissions and reports.",
      color: "text-green-600",
    },
    {
      role: "Trust & Safety",
      description: "Handles fraud investigations and account security.",
      color: "text-orange-600",
    },
    {
      role: "Customer Support",
      description: "Assists users and resolves support tickets.",
      color: "text-cyan-600",
    },
    {
      role: "Seller",
      description: "Manages products, orders and inventory.",
      color: "text-purple-600",
    },
    {
      role: "Buyer",
      description: "Purchases products and manages personal account.",
      color: "text-pink-600",
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">

        <Link href="/">
          <Button variant="outline" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <div className="text-center mb-10">
          <Shield className="w-16 h-16 mx-auto text-indigo-700 mb-4" />
          <h1 className="text-4xl font-bold">
            Role & Permission Management
          </h1>

          <p className="text-gray-600 mt-2">
            Secure access control for every employee, seller and customer.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

          {roles.map((item) => (
            <Card key={item.role}>
              <CardContent className="p-6">

                <Users className={`w-10 h-10 mb-4 ${item.color}`} />

                <h2 className="text-xl font-bold mb-2">
                  {item.role}
                </h2>

                <p className="text-gray-600 mb-5">
                  {item.description}
                </p>

                <Button className="w-full">
                  View Permissions
                </Button>

              </CardContent>
            </Card>
          ))}

        </div>

        <div className="grid md:grid-cols-4 gap-6 mt-10">

          <Card>
            <CardContent className="p-6 text-center">
              <UserCog className="w-10 h-10 mx-auto text-blue-600 mb-3" />
              <h3 className="font-semibold">Assign Roles</h3>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <KeyRound className="w-10 h-10 mx-auto text-green-600 mb-3" />
              <h3 className="font-semibold">Manage Permissions</h3>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Lock className="w-10 h-10 mx-auto text-red-600 mb-3" />
              <h3 className="font-semibold">Security Rules</h3>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Settings className="w-10 h-10 mx-auto text-purple-600 mb-3" />
              <h3 className="font-semibold">System Settings</h3>
            </CardContent>
          </Card>

        </div>

        <Card className="mt-10">
          <CardContent className="p-8">
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle className="text-green-600 w-8 h-8" />
              <h2 className="text-2xl font-bold">
                Security Recommendation
              </h2>
            </div>

            <p className="text-gray-700">
              Every user should receive only the permissions required for
              their responsibilities. This reduces security risks, protects
              financial operations, and creates a complete audit trail of
              employee actions across Tororo PiMall Obzolende.
            </p>
          </CardContent>
        </Card>

      </div>
    </div>
  )
}