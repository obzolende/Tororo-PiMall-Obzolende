import Link from "next/link"
import { ShieldCheck, ArrowLeft, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function EscrowPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">

        <Link href="/">
          <Button variant="outline" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <div className="bg-white rounded-xl shadow-lg p-8 max-w-4xl mx-auto">

          <div className="flex justify-center mb-6">
            <ShieldCheck className="w-16 h-16 text-green-600" />
          </div>

          <h1 className="text-4xl font-bold text-center mb-3">
            Pi Escrow Services
          </h1>

          <p className="text-center text-gray-600 mb-8">
            Secure Pi transactions that protect both buyers and sellers until
            every agreement has been fulfilled.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <div className="border rounded-lg p-5">
              <h2 className="font-bold text-lg">Buyer Protection</h2>
              <p>Your Pi remains protected until you confirm delivery.</p>
            </div>

            <div className="border rounded-lg p-5">
              <h2 className="font-bold text-lg">Seller Protection</h2>
              <p>Payment is reserved safely while you fulfill the order.</p>
            </div>

            <div className="border rounded-lg p-5">
              <h2 className="font-bold text-lg">Dispute Resolution</h2>
              <p>ODMA and human support help resolve disputes fairly.</p>
            </div>

            <div className="border rounded-lg p-5">
              <h2 className="font-bold text-lg">Transaction History</h2>
              <p>Track all escrow transactions in one place.</p>
            </div>

          </div>

          <div className="mt-8 flex flex-col md:flex-row gap-4">

            <Button className="flex-1 bg-green-600 hover:bg-green-700">
              Create Escrow
            </Button>

            <Button className="flex-1 bg-blue-600 hover:bg-blue-700">
              Release Payment
            </Button>

            <Button
              variant="destructive"
              className="flex-1"
            >
              <AlertTriangle className="w-5 h-5 mr-2" />
              Report Dispute
            </Button>

          </div>

        </div>

      </div>
    </div>
  )
}