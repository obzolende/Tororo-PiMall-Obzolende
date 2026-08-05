import Link from "next/link"
import {
  ArrowLeft,
  Users,
  Gift,
  Copy,
  Share2,
  CheckCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"

export default function InviteEarnPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50">
      <div className="container mx-auto px-4 py-8">

        <Link href="/">
          <Button variant="outline" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <div className="bg-white rounded-xl shadow-xl p-8 max-w-5xl mx-auto">

          <div className="flex justify-center mb-4">
            <Users className="w-16 h-16 text-green-600" />
          </div>

          <h1 className="text-4xl font-bold text-center mb-2">
            Invite & Earn
          </h1>

          <p className="text-center text-gray-600 mb-8">
            Invite verified users to Tororo PiMall Obzolende and earn a one-time reward.
          </p>

          <div className="border rounded-lg p-4 mb-6 bg-gray-50">
            <h2 className="font-semibold mb-2">Your Referral Link</h2>

            <div className="flex gap-2">
              <input
                className="flex-1 border rounded-lg p-3"
                value="https://tororopimall.com/ref/USERNAME"
                readOnly
              />

              <Button>
                <Copy className="w-4 h-4 mr-2" />
                Copy
              </Button>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-4 mb-8">

            <div className="border rounded-lg p-6 text-center">
              <Users className="mx-auto mb-2 text-blue-600" />
              <h3 className="font-bold">Total Referrals</h3>
              <p className="text-3xl font-bold">0</p>
            </div>

            <div className="border rounded-lg p-6 text-center">
              <Gift className="mx-auto mb-2 text-yellow-600" />
              <h3 className="font-bold">Rewards Earned</h3>
              <p className="text-3xl font-bold">0 Pi</p>
            </div>

            <div className="border rounded-lg p-6 text-center">
              <CheckCircle className="mx-auto mb-2 text-green-600" />
              <h3 className="font-bold">Successful Invites</h3>
              <p className="text-3xl font-bold">0</p>
            </div>

          </div>

          <Button className="w-full bg-green-600 hover:bg-green-700">
            <Share2 className="w-5 h-5 mr-2" />
            Share Referral Link
          </Button>

        </div>

      </div>
    </div>
  )
}