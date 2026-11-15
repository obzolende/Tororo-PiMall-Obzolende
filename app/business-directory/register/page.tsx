"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import {
  Building2,
  Phone,
  Mail,
  Globe,
  MapPin,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function RegisterBusinessPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    name: "",
    category: "",
    description: "",
    registrationNo: "",
    taxId: "",
    phone: "",
    email: "",
    website: "",
    district: "",
    city: "",
    parish: "",
    village: "",
    street: "",
  });

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setLoading(true);

    const response = await fetch("/api/business", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(form),
    });

    setLoading(false);

    if (!response.ok) {
      alert("Business registration failed.");
      return;
    }

    alert("Business registered successfully.");

   router.push("/seller-center/my-businesses");
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-100">

      <div className="container mx-auto px-6 py-10">

        <Card className="mx-auto max-w-4xl shadow-xl">

          <CardContent className="p-8">

            <div className="mb-8 text-center">

              <Building2 className="mx-auto mb-4 h-16 w-16 text-blue-600" />

              <h1 className="text-3xl font-bold">
                Register Business
              </h1>

              <p className="mt-2 text-gray-600">
                Register your business on Tororo PiMall Obzolende
              </p>

            </div>
                       <form
              onSubmit={handleSubmit}
              className="space-y-6"
            >

              <div className="grid gap-6 md:grid-cols-2">

                <div>
                  <Label>Business Name</Label>

                  <Input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Business Name"
                    required
                  />
                </div>

                <div>
                  <Label>Business Category</Label>

                  <Input
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    placeholder="e.g. Retail, Agriculture"
                    required
                  />
                </div>

              </div>

              <div>
                <Label>Description</Label>

                <Input
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe your business"
                />
              </div>

              <div className="grid gap-6 md:grid-cols-2">

                <div>
                  <Label>Registration Number</Label>

                  <Input
                    name="registrationNo"
                    value={form.registrationNo}
                    onChange={handleChange}
                    placeholder="Optional"
                  />
                </div>

                <div>
                  <Label>Tax ID</Label>

                  <Input
                    name="taxId"
                    value={form.taxId}
                    onChange={handleChange}
                    placeholder="Optional"
                  />
                </div>

              </div>

              <div className="grid gap-6 md:grid-cols-2">

                <div>
                  <Label>
                    <Phone className="mr-2 inline h-4 w-4" />
                    Phone
                  </Label>

                  <Input
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Business Phone"
                    required
                  />
                </div>

                <div>
                  <Label>
                    <Mail className="mr-2 inline h-4 w-4" />
                    Email
                  </Label>

                  <Input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Business Email"
                  />
                </div>

              </div>

              <div>
                <Label>
                  <Globe className="mr-2 inline h-4 w-4" />
                  Website
                </Label>

                <Input
                  name="website"
                  value={form.website}
                  onChange={handleChange}
                  placeholder="https://example.com"
                />
              </div>
                             <div className="grid gap-6 md:grid-cols-2">

                <div>
                  <Label>
                    <MapPin className="mr-2 inline h-4 w-4" />
                    District
                  </Label>

                  <Input
                    name="district"
                    value={form.district}
                    onChange={handleChange}
                    placeholder="District"
                    required
                  />
                </div>

                <div>
                  <Label>City / Town</Label>

                  <Input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="City or Town"
                    required
                  />
                </div>

              </div>

              <div className="grid gap-6 md:grid-cols-3">

                <div>
                  <Label>Parish</Label>

                  <Input
                    name="parish"
                    value={form.parish}
                    onChange={handleChange}
                    placeholder="Parish"
                  />
                </div>

                <div>
                  <Label>Village</Label>

                  <Input
                    name="village"
                    value={form.village}
                    onChange={handleChange}
                    placeholder="Village"
                  />
                </div>

                <div>
                  <Label>Street</Label>

                  <Input
                    name="street"
                    value={form.street}
                    onChange={handleChange}
                    placeholder="Street"
                  />
                </div>

              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full"
              >
                {loading
                  ? "Registering Business..."
                  : "Register Business"}
              </Button>

            </form>

          </CardContent>

        </Card>

      </div>

    </div>
  );
}