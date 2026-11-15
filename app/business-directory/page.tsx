"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  Search,
  MapPin,
  Phone,
  Globe,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface Business {
  id: string;
  name: string;
  description: string | null;
  category: string;
  phone: string;
  email: string | null;
  website: string | null;
  verified: boolean;
  active: boolean;
  address: {
    district: string;
    city: string;
    parish: string | null;
    village: string | null;
    street: string | null;
  } | null;
}

export default function BusinessDirectoryPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadBusinesses() {
      try {
        const response = await fetch("/api/business");

        if (!response.ok) {
          throw new Error("Unable to load businesses.");
        }

        const data = await response.json();
        setBusinesses(data);
      } catch (error) {
        console.error("Business directory error:", error);
      } finally {
        setLoading(false);
      }
    }

    loadBusinesses();
  }, []);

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
              <h2 className="text-xl font-bold mb-2">
                Find Businesses
              </h2>
              <p>
                Search by category, location or business name.
              </p>
              <Button className="mt-4 w-full">
                Search
              </Button>
            </div>

            <div className="bg-green-50 rounded-xl p-6 border">
              <MapPin className="w-10 h-10 text-green-600 mb-3" />
              <h2 className="text-xl font-bold mb-2">
                Locations
              </h2>
              <p>
                Browse businesses by district and town.
              </p>
              <Button className="mt-4 w-full">
                View Map
              </Button>
            </div>

            <div className="bg-yellow-50 rounded-xl p-6 border">
              <Phone className="w-10 h-10 text-yellow-600 mb-3" />
              <h2 className="text-xl font-bold mb-2">
                Contact
              </h2>
              <p>
                Call or message registered businesses.
              </p>
              <Button className="mt-4 w-full">
                Contact
              </Button>
            </div>

            <div className="bg-blue-50 rounded-xl p-6 border">
              <Globe className="w-10 h-10 text-blue-600 mb-3" />
              <h2 className="text-xl font-bold mb-2">
                Web Presence
              </h2>
              <p>
                Visit official websites and online profiles.
              </p>
              <Button className="mt-4 w-full">
                Visit
              </Button>
            </div>

            <div className="bg-orange-50 rounded-xl p-6 border">
              <Star className="w-10 h-10 text-orange-600 mb-3" />
              <h2 className="text-xl font-bold mb-2">
                Reviews
              </h2>
              <p>
                See customer ratings and feedback.
              </p>
              <Button className="mt-4 w-full">
                View Reviews
              </Button>
            </div>

            <div className="bg-purple-50 rounded-xl p-6 border">
              <Building2 className="w-10 h-10 text-purple-600 mb-3" />
              <h2 className="text-xl font-bold mb-2">
                Register Business
              </h2>
              <p>
                Add your business to the directory.
              </p>

              <Link href="/business-directory/register">
                <Button className="mt-4 w-full">
                  Register
                </Button>
              </Link>
            </div>

          </div>
          {/* Verified Businesses */}
          <div className="mt-10">

            <h2 className="text-2xl font-bold mb-4">
              Verified Businesses
            </h2>

            {loading ? (
              <p className="text-gray-500">
                Loading businesses...
              </p>
            ) : businesses.length === 0 ? (
              <div className="bg-gray-50 rounded-xl p-6 text-center">

                <Building2 className="w-10 h-10 mx-auto mb-3 text-gray-400" />

                <p className="text-gray-600">
                  No verified businesses found yet.
                </p>

              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

                {businesses.map((business) => (
                  <div
                    key={business.id}
                    className="border rounded-xl p-6 bg-white shadow-sm"
                  >

                    <Building2 className="w-10 h-10 text-cyan-600 mb-3" />

                    <h3 className="text-xl font-bold">
                      {business.name}
                    </h3>

                    <p className="text-cyan-600 font-medium">
                      {business.category}
                    </p>

                    <p className="text-gray-600 mt-2">
                      {business.description ||
                        "No description available."}
                    </p>

                    <div className="mt-4 space-y-2 text-sm text-gray-600">

                      <p>
                        📍{" "}
                        {business.address
                          ? `${business.address.city}, ${business.address.district}`
                          : "Location not available"}
                      </p>

                      <p>
                        📞 {business.phone}
                      </p>

                      {business.email && (
                        <p>
                          ✉️ {business.email}
                        </p>
                      )}

                      {business.website && (
                        <p>
                          🌐 {business.website}
                        </p>
                      )}

                    </div>

                    <div className="mt-4">

                      <span className="inline-flex items-center rounded-full bg-green-100 px-3 py-1 text-sm font-medium text-green-700">
                        ✓ Verified
                      </span>

                    </div>

                  </div>
                ))}

              </div>
            )}

          </div>

        </div>
      </div>
    </div>
  );
}