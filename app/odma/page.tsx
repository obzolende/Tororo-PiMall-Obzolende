import Link from "next/link"
import { Bot, ArrowLeft, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

export default function ODMAPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <div className="container mx-auto px-4 py-8">

        <Link href="/">
          <Button variant="outline" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <div className="bg-white rounded-xl shadow-lg p-8 max-w-3xl mx-auto">

          <div className="flex justify-center mb-6">
            <Bot className="w-16 h-16 text-blue-600" />
          </div>

          <h1 className="text-4xl font-bold text-center mb-4">
            Obzolende Digital Master Assistant
          </h1>

          <p className="text-center text-gray-600 mb-8">
            Welcome! I am ODMA, your intelligent marketplace assistant.
            I can help you buy, sell, save Pi, use Pi SACCO,
            send Gift Pi, understand escrow, and answer your marketplace questions.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <Button className="h-16">
              🛒 Shopping Help
            </Button>

            <Button className="h-16">
              🏦 Pi SACCO Support
            </Button>

            <Button className="h-16">
              🎁 Gift Pi Assistance
            </Button>

            <Button className="h-16">
              🔒 Escrow Help
            </Button>

            <Button className="h-16">
              📈 Pi Live Converter
            </Button>

            <Button className="h-16">
              📞 Contact Human Support
            </Button>

          </div>

          <div className="mt-8">

            <textarea
              placeholder="Ask ODMA anything..."
              rows={5}
              className="w-full border rounded-lg p-4"
            />

            <Button className="w-full mt-4 bg-blue-600 hover:bg-blue-700">
              <MessageCircle className="w-5 h-5 mr-2" />
              Ask ODMA
            </Button>

          </div>

        </div>

      </div>
    </div>
  )
}