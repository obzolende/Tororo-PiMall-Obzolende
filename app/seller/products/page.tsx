"use client";

import Link from "next/link";
import { ArrowLeft, Package, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SellerProductsPage() {
  return (
    <div className="min-h-screen bg-gray-50">

      <div className="container mx-auto px-4 py-8">

        <div className="flex justify-between items-center mb-8">

          <div>
            <h1 className="text-4xl font-bold">
              My Products
            </h1>

            <p className="text-gray-600 mt-2">
              Manage all your products.
            </p>
          </div>

          <Link href="/seller-center">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Dashboard
            </Button>
          </Link>

        </div>

        <div className="flex justify-end mb-6">

         <Link href="/seller/products/create">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add Product
            </Button>
          </Link>

        </div>

        <div className="bg-white rounded-xl shadow border">

          <table className="w-full">

            <thead className="bg-gray-100">

              <tr>

                <th className="text-left p-4">Product</th>

                <th className="text-left p-4">Price</th>

                <th className="text-left p-4">Stock</th>

                <th className="text-left p-4">Status</th>

              </tr>

            </thead>

            <tbody>

              <tr>

                <td className="p-4 flex items-center gap-3">
                  <Package className="w-5 h-5 text-orange-600" />
                  No products yet
                </td>

                <td className="p-4">-</td>

                <td className="p-4">-</td>

                <td className="p-4">-</td>

              </tr>

            </tbody>

          </table>

        </div>

      </div>

    </div>
  );
}