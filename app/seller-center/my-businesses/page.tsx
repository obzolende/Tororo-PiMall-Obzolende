"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import {
  Building2,
  MapPin,
  Phone,
  Mail,
  Globe,
  CheckCircle,
  XCircle,
  Pencil,
  Package,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface Business {
  id: string;
  name: string;
  category: string;
  description: string | null;
  phone: string;
  email: string | null;
  website: string | null;
  verified: boolean;
  active: boolean;
  createdAt: string;

  address: {
    district: string;
    city: string;
    parish: string | null;
    village: string | null;
    street: string | null;
  } | null;
}

export default function MyBusinessesPage() {
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadBusinesses() {
      try {
        const response = await fetch(
          "/api/seller-center/my-businesses"
        );

        if (!response.ok) {
          throw new Error("Unable to load businesses.");
        }

        const data = await response.json();

        setBusinesses(data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    loadBusinesses();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-xl font-semibold">
        Loading Businesses...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-100">

      <div className="container mx-auto px-6 py-10">

        <div className="mb-8">

          <h1 className="text-4xl font-bold">
            My Businesses
          </h1>

          <p className="text-gray-600">
            Manage all businesses registered under your account.
          </p>

        </div>
               <div className="space-y-6">

          {businesses.length === 0 ? (

            <Card>

              <CardContent className="p-10 text-center">

                <Building2 className="mx-auto mb-4 h-16 w-16 text-gray-400" />

                <h2 className="text-2xl font-bold">
                  No Businesses Found
                </h2>

                <p className="mt-3 text-gray-600">
                  You have not registered any business yet.
                </p>

                <Link href="/business-directory/register">

                  <Button className="mt-6">
                    Register Your First Business
                  </Button>

                </Link>

              </CardContent>

            </Card>

          ) : (

            businesses.map((business) => (

              <Card
                key={business.id}
                className="shadow-lg"
              >

                <CardContent className="p-6">

                  <div className="flex items-center justify-between">

                    <div>

                      <h2 className="text-2xl font-bold">
                        {business.name}
                      </h2>

                      <p className="text-blue-600">
                        {business.category}
                      </p>

                    </div>

                    <div>

                      {business.verified ? (

                        <span className="flex items-center text-green-600">

                          <CheckCircle className="mr-2 h-5 w-5" />

                          Verified

                        </span>

                      ) : (

                        <span className="flex items-center text-red-600">

                          <XCircle className="mr-2 h-5 w-5" />

                          Pending Verification

                        </span>

                      )}

                    </div>

                  </div>

                  <p className="mt-4 text-gray-600">
                    {business.description}
                  </p>

                 <div className="mt-6 grid gap-4 md:grid-cols-2"> 
                                      <div className="flex items-center">
                      <Phone className="mr-2 h-4 w-4 text-blue-600" />
                      {business.phone}
                    </div>

                    <div className="flex items-center">
                      <Mail className="mr-2 h-4 w-4 text-green-600" />
                      {business.email || "No email"}
                    </div>

                    <div className="flex items-center">
                      <Globe className="mr-2 h-4 w-4 text-purple-600" />
                      {business.website || "No website"}
                    </div>

                    <div className="flex items-center">
                      <MapPin className="mr-2 h-4 w-4 text-red-600" />
                      {business.address
                        ? `${business.address.city}, ${business.address.district}`
                        : "No address"}
                    </div>

                  </div>

                  <div className="mt-6 flex flex-wrap gap-3">

                    <Button>
                      <Pencil className="mr-2 h-4 w-4" />
                      Edit
                    </Button>

                    <Button variant="outline">
                      <Package className="mr-2 h-4 w-4" />
                      Products
                    </Button>

                  </div>

                </CardContent>

              </Card>

            ))

          )}

        </div>

      </div>

    </div>
  );
}