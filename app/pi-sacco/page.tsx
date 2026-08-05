import Link from "next/link"
import { Building2, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function PiSaccoPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">

        <Link href="/">
          <Button variant="outline" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <div className="bg-white rounded-xl shadow-lg p-8 max-w-3xl mx-auto">

          <div className="flex justify-center mb-6">
            <Building2 className="w-14 h-14 text-green-600" />
          </div>

          <h1 className="text-3xl font-bold text-center mb-2">
            Pi SACCO
          </h1>

          <p className="text-center text-gray-600 mb-8">
            Save Pi together. Borrow responsibly. Grow together.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <div className="border rounded-lg p-4">
              <h2 className="font-semibold">Savings Balance</h2>
              <p className="text-2xl font-bold text-green-600">0 Pi</p>
            </div>

            <div className="border rounded-lg p-4">
              <h2 className="font-semibold">Loan Balance</h2>
              <p className="text-2xl font-bold text-red-600">0 Pi</p>
            </div>

            <div className="border rounded-lg p-4">
              <h2 className="font-semibold">Monthly Contribution</h2>
              <p>Not Set</p>
            </div>

            <div className="border rounded-lg p-4">
              <h2 className="font-semibold">Next Repayment</h2>
              <p>No Active Loan</p>
            </div>

          </div>

          <div className="mt-8 flex flex-col md:flex-row gap-4">

            <Button className="flex-1 bg-green-600 hover:bg-green-700">
              Deposit Pi
            </Button>

            <Button className="flex-1 bg-blue-600 hover:bg-blue-700">
              Apply for Loan
            </Button>

          </div>

        </div>
      </div>
    </div>
  )
}