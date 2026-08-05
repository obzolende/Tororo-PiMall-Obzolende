import Link from "next/link"
import {
  ArrowLeft,
  Users,
  UserPlus,
  ShieldCheck,
  Briefcase,
  KeyRound,
  Activity,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export default function EmployeeManagementPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-100">
      <div className="container mx-auto px-4 py-8">

        <Link href="/">
          <Button variant="outline" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <div className="text-center mb-10">
          <Users className="w-16 h-16 mx-auto text-blue-700 mb-4" />
          <h1 className="text-4xl font-bold">
            Employee Management
          </h1>
          <p className="text-gray-600 mt-2">
            Manage administrators, staff, permissions and employee activity.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

          <Card>
            <CardContent className="p-6 text-center">
              <UserPlus className="w-10 h-10 mx-auto text-green-600 mb-3" />
              <h2 className="text-xl font-semibold mb-2">
                Add Employee
              </h2>
              <p>Create new staff accounts.</p>
              <Button className="mt-4 w-full">
                Add Employee
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Briefcase className="w-10 h-10 mx-auto text-blue-600 mb-3" />
              <h2 className="text-xl font-semibold mb-2">
                Employee Roles
              </h2>
              <p>Assign staff responsibilities.</p>
              <Button className="mt-4 w-full">
                Manage Roles
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <ShieldCheck className="w-10 h-10 mx-auto text-purple-600 mb-3" />
              <h2 className="text-xl font-semibold mb-2">
                Permissions
              </h2>
              <p>Control employee access rights.</p>
              <Button className="mt-4 w-full">
                Permissions
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <KeyRound className="w-10 h-10 mx-auto text-orange-600 mb-3" />
              <h2 className="text-xl font-semibold mb-2">
                Account Security
              </h2>
              <p>Reset passwords and secure accounts.</p>
              <Button className="mt-4 w-full">
                Security
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Activity className="w-10 h-10 mx-auto text-red-600 mb-3" />
              <h2 className="text-xl font-semibold mb-2">
                Activity Logs
              </h2>
              <p>Monitor employee actions.</p>
              <Button className="mt-4 w-full">
                View Logs
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <Users className="w-10 h-10 mx-auto text-cyan-600 mb-3" />
              <h2 className="text-xl font-semibold mb-2">
                Employee Directory
              </h2>
              <p>View all active employees.</p>
              <Button className="mt-4 w-full">
                Open Directory
              </Button>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  )
}