import Link from "next/link"
import { Gift, ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function GiftPiPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">

        <Link href="/">
          <Button variant="outline" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <div className="bg-white rounded-xl shadow-lg p-8 max-w-2xl mx-auto">

          <div className="flex items-center justify-center mb-6">
            <Gift className="w-12 h-12 text-purple-600" />
          </div>

          <h1 className="text-3xl font-bold text-center mb-2">
            Gift Pi to Someone You Love
          </h1>

          <p className="text-center text-gray-600 mb-8">
            Send Pi as a gift to family, friends or colleagues securely through
            Tororo PiMall Obzolende.
          </p>

          <form className="space-y-4">

            <input
              type="text"
              placeholder="Recipient Pi Username"
              className="w-full border rounded-lg p-3"
            />

            <input
              type="number"
              placeholder="Amount of Pi"
              className="w-full border rounded-lg p-3"
            />

            <input
  type="text"
  placeholder="Occasion (Birthday, Wedding, etc.)"
  className="w-full border rounded-lg p-3"
/>

            <textarea
              placeholder="Write your personal message..."
              className="w-full border rounded-lg p-3"
              rows={4}
            />

            <Button className="w-full bg-purple-600 hover:bg-purple-700">
              Send Gift
            </Button>

          </form>

        </div>
      </div>
    </div>
  )
}