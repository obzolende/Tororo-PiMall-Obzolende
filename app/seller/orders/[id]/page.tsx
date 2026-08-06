"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@/components/ui/card";

export default function SellerOrderDetailsPage({
  params,
}: {
  params: { id: string };
}) {
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadOrder();
  }, []);

  async function loadOrder() {
    try {
      const response = await fetch(
        `/api/seller/orders/${params.id}`
      );

      const data = await response.json();

      setOrder(data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }
async function updateStatus(status: string) {
  try {
    const response = await fetch(
      `/api/seller/orders/${params.id}`,
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          status,
        }),
      }
    );

    if (!response.ok) {
      throw new Error("Failed to update order.");
    }

    await loadOrder();

  } catch (error) {
    console.error(error);
    alert("Unable to update order.");
  }
}
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        Loading order...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        Order not found.
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <div className="container mx-auto max-w-5xl px-4 py-8">

        <div className="flex justify-between items-center mb-6">

          <h1 className="text-3xl font-bold">
            Seller Order Details
          </h1>

          <Link href="/seller/orders">
            <Button variant="outline">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>

        </div>

        <Card>

          <CardHeader>

            <CardTitle>
              {order.orderNumber}
            </CardTitle>

          </CardHeader>

          <CardContent className="space-y-6">

            <div className="grid md:grid-cols-2 gap-6">

              <div>

                <h2 className="font-semibold mb-2">
                  Buyer
                </h2>

                <p>
                  {order.user.firstName}{" "}
                  {order.user.lastName}
                </p>

                <p>{order.user.email}</p>

                <p>{order.user.phone}</p>

              </div>

              <div>

                <h2 className="font-semibold mb-2">
                  Order
                </h2>

                <p>Status: {order.status}</p>

                <p>
                  Total Pi: π
                  {Number(order.totalPi).toFixed(2)}
                </p>

                <p>
                  Total UGX:
                  {" "}
                  {Number(order.totalAmount).toLocaleString()}
                </p>

              </div>

            </div>

            <div>

              <h2 className="font-semibold mb-4">
                Products
              </h2>

              <table className="w-full border">

                <thead className="bg-gray-100">

                  <tr>

                    <th className="p-3 text-left">
                      Product
                    </th>

                    <th className="p-3 text-left">
                      Qty
                    </th>

                    <th className="p-3 text-left">
                      Pi
                    </th>

                  </tr>

                </thead>

                <tbody>

                  {order.items.map((item: any) => (

                    <tr
                      key={item.id}
                      className="border-t"
                    >

                      <td className="p-3">
                        {item.product.name}
                      </td>

                      <td className="p-3">
                        {item.quantity}
                      </td>

                      <td className="p-3">
                        π{Number(item.unitPiPrice).toFixed(2)}
                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

            <div className="flex gap-3 flex-wrap">

             <Button
  onClick={() => updateStatus("CONFIRMED")}
>
  Accept Order
</Button>

<Button
  variant="secondary"
  onClick={() => updateStatus("PROCESSING")}
>
  Processing
</Button>

<Button
  variant="secondary"
  onClick={() => updateStatus("SHIPPED")}
>
  Shipped
</Button>

<Button
  variant="secondary"
  onClick={() => updateStatus("DELIVERED")}
>
  Delivered
</Button>

<Button
  variant="destructive"
  onClick={() => updateStatus("CANCELLED")}
>
  Cancel
</Button>
            </div>

          </CardContent>

        </Card>

      </div>

    </div>
  );
}