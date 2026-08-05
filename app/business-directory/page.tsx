import Link from "next/link"
import {
  ArrowLeft,
  Building2,
  Search,
  MapPin,
  Phone,
  Globe,
  Star,
} from "lucide-react"
import { Button } from "@/components/ui/button"

export default function BusinessDirectoryPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-cyan-50 to-blue-100">
      <div className="container mx-auto px-4 py-8">
        <Link href="/">
          <Button variant="outline" className="mb-6">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </Link>

        <div className="bg-white rounded-xl shadow-xl p-8">
          <div className="flex justify-center mb-4">
            <Building2 className="w-16 h-16 text-cyan-600" />
          </div>

          <h1 className="text-4xl font-bold text-center mb-2">
            Business Directory
          </h1>

          <p className="text-center text-gray-600 mb-8">
            Discover verified businesses, services and organizations across Uganda.
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

            <div className="bg-cyan-50 rounded-xl p-6 border">
              <Search className="w-10 h-10 text-cyan-600 mb-3" />
              <h2 className="text-xl font-bold mb-2">Find Businesses</h2>
              <p>Search by category, location or business name.</p>
              <Button className="mt-4 w-full">
                Search
              </Button>
            </div>

            <div className="bg-green-50 rounded-xl p-6 border">
              <MapPin className="w-10 h-10 text-green-600 mb-3" />
              <h2 className="text-xl font-bold mb-2">Locations</h2>
              <p>Browse businesses by district and town.</p>
              <Button className="mt-4 w-full">
                View Map
              </Button>
            </div>

            <div className="bg-yellow-50 rounded-xl p-6 border">
              <Phone className="w-10 h-10 text-yellow-600 mb-3" />
              <h2 className="text-xl font-bold mb-2">Contact</h2>
              <p>Call or message registered businesses.</p>
              <Button className="mt-4 w-full">
                Contact
              </Button>
            </div>

            <div className="bg-blue-50 rounded-xl p-6 border">
              <Globe className="w-10 h-10 text-blue-600 mb-3" />
              <h2 className="text-xl font-bold mb-2">Web Presence</h2>
              <p>Visit official websites and online profiles.</p>
              <Button className="mt-4 w-full">
                Visit
              </Button>
            </div>

            <div className="bg-orange-50 rounded-xl p-6 border">
              <Star className="w-10 h-10 text-orange-600 mb-3" />
              <h2 className="text-xl font-bold mb-2">Reviews</h2>
              <p>See customer ratings and feedback.</p>
              <Button className="mt-4 w-full">
                View Reviews
              </Button>
            </div>

            <div className="bg-purple-50 rounded-xl p-6 border">
              <Building2 className="w-10 h-10 text-purple-600 mb-3" />
              <h2 className="text-xl font-bold mb-2">Register Business</h2>
              <p>Add your business to the directory.</p>
              <Button className="mt-4 w-full">
                Register
              </Button>
            </div>

          </div>
        </div>
      </div>
    </div>
  )
}