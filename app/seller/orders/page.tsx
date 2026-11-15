"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ShoppingCart,
  Clock,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export default function SellerOrdersPage() {

  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOrders() {
      try {
        const res = await fetch("/api/seller/orders");
        const data = await res.json();

       setOrders(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, []);

  return (   
     <div className="min-h-screen bg-gray-50">

      <div className="container mx-auto px-4 py-8">

        <div className="flex justify-between items-center mb-8">

          <div>
            <h1 className="text-4xl font-bold">
              Seller Orders
            </h1>

            <p className="text-gray-600 mt-2">
              Manage customer orders.
            </p>
          </div>

          <Link href="/seller-center">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Dashboard
            </Button>
          </Link>

        </div>

        <div className="grid md:grid-cols-4 gap-4 mb-8">

  <div className="bg-yellow-100 rounded-xl p-6">
    <Clock className="w-8 h-8 mb-3 text-yellow-700" />
    <h2 className="text-xl font-bold">Pending</h2>
    <p className="text-3xl font-bold mt-2">
      {(Array.isArray(orders) ? orders : []).filter(
  order => order.status === "PENDING"
).length}
    </p>
  </div>

  <div className="bg-blue-100 rounded-xl p-6">
    <ShoppingCart className="w-8 h-8 mb-3 text-blue-700" />
    <h2 className="text-xl font-bold">Processing</h2>
    <p className="text-3xl font-bold mt-2">
     {(Array.isArray(orders) ? orders : []).filter(
  order => order.status === "PROCESSING"
).length}
    </p>
  </div>

  <div className="bg-green-100 rounded-xl p-6">
    <CheckCircle className="w-8 h-8 mb-3 text-green-700" />
    <h2 className="text-xl font-bold">Completed</h2>
    <p className="text-3xl font-bold mt-2">
      {(Array.isArray(orders) ? orders : []).filter(
  order => order.status === "DELIVERED"
).length}
    </p>
  </div>

  <div className="bg-red-100 rounded-xl p-6">
    <XCircle className="w-8 h-8 mb-3 text-red-700" />
    <h2 className="text-xl font-bold">Cancelled</h2>
    <p className="text-3xl font-bold mt-2">
      {(Array.isArray(orders) ? orders : []).filter(
  order => order.status === "CANCELLED"
).length}
    </p>
  </div>

</div>

        <div className="bg-white rounded-xl shadow border">

          <table className="w-full">

            <thead className="bg-gray-100">

              <tr>
                <th className="text-left p-4">Order</th>
                <th className="text-left p-4">Customer</th>
                <th className="text-left p-4">Amount</th>
                <th className="text-left p-4">Status</th>
                <th className="text-left p-4">Action</th>
              </tr>

            </thead>

           <tbody>

  {loading ? (

    <tr>
      <td colSpan={5} className="p-6 text-center">
        Loading orders...
      </td>
    </tr>

  ) : orders.length === 0 ? (

    <tr>
      <td colSpan={5} className="p-6 text-center text-gray-500">
        No Orders Yet
      </td>
    </tr>

  ) : (

    orders.map((order) => (

      <tr key={order.id} className="border-t">

        <td className="p-4">
          {order.orderNumber}
        </td>

        <td className="p-4">
          {order.user.firstName} {order.user.lastName}
        </td>

        <td className="p-4">
          {order.totalPi ?? order.totalAmount} π
        </td>

        <td className="p-4">
          <span className="px-3 py-1 rounded bg-gray-100">
            {order.status}
          </span>
        </td>

        <td className="p-4">
  <Link href={`/seller/orders/${order.id}`}>
    <Button variant="outline" size="sm">
      View
    </Button>
  </Link>
</td>
      </tr>

    ))

  )}

</tbody>
        </table>

        </div>

      </div>

    </div>
  );
} 