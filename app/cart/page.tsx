"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Minus,
  Plus,
  Trash2,
  ShoppingBag,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

import Image from "next/image";
import Link from "next/link";

export default function CartPage() {
  const [cart, setCart] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCart();
  }, []);

  async function loadCart() {
    try {
      const response = await fetch("/api/cart");
      const data = await response.json();

      setCart(data);
      console.log("Cart API:", data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  const cartItems = cart?.items || [];

  const subtotal = cartItems.reduce(
    (sum: number, item: any) =>
      sum + Number(item.product.piPrice ?? item.product.price) * item.quantity,
    0
  );

  const shipping = cartItems.length > 0 ? 5 : 0;

  const total = subtotal + shipping;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading cart...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">

      <header className="bg-white shadow-sm border-b sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">

          <div className="flex items-center justify-between">

            <Link
              href="/shop"
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-medium">
                Continue Shopping
              </span>
            </Link>

            <h1 className="text-xl font-bold">
              Shopping Cart
            </h1>

          </div>

        </div>
      </header>

      <div className="container mx-auto px-4 py-6">

        {cartItems.length === 0 ? (

          <div className="text-center py-12">

            <ShoppingBag className="w-16 h-16 text-gray-400 mx-auto mb-4" />

            <h2 className="text-2xl font-semibold mb-2">
              Your cart is empty
            </h2>

            <p className="text-gray-600 mb-6">
              Add some products to get started.
            </p>

            <Link href="/shop">
              <Button>
                Start Shopping
              </Button>
            </Link>

          </div>

        ) : (

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            <div className="lg:col-span-2 space-y-4">

              <h2 className="text-xl font-semibold">

                Cart Items ({cartItems.length})

              </h2>

              {cartItems.map((item: any) => (

                <Card key={item.id}>

                  <CardContent className="p-4">

                    <div className="flex items-center space-x-4">

                      <div className="w-20 h-20 relative rounded-lg overflow-hidden">

                        <Image
                          src={item.product.image || "/placeholder.svg"}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                        />

                      </div>

                      <div className="flex-1">

                        <h3 className="font-semibold text-lg">

                          {item.product.name}

                        </h3>

                        <div className="flex items-center space-x-1">

                          <span className="text-purple-600 text-lg">
                            π
                          </span>

                          <span className="font-bold">

                            {item.product.piPrice ?? item.product.price}

                          </span>

                        </div>
                                              </div>

                      <div className="flex items-center space-x-3">

                        <Button variant="outline" size="sm">
                          <Minus className="w-4 h-4" />
                        </Button>

                        <span className="font-semibold px-2">
                          {item.quantity}
                        </span>

                        <Button variant="outline" size="sm">
                          <Plus className="w-4 h-4" />
                        </Button>

                      </div>

                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>

                    </div>

                  </CardContent>

                </Card>

              ))}

            </div>

            <div>

              <Card className="sticky top-24">

                <CardContent className="p-6 space-y-4">

                  <h2 className="text-xl font-semibold">
                    Order Summary
                  </h2>

                  <div className="space-y-3">

                    <div className="flex justify-between">

                      <span>Subtotal</span>

                      <div className="flex items-center space-x-1">

                        <span className="text-purple-600">
                          π
                        </span>

                        <span>{subtotal.toFixed(2)}</span>

                      </div>

                    </div>

                    <div className="flex justify-between">

                      <span>Shipping</span>

                      <div className="flex items-center space-x-1">

                        <span className="text-purple-600">
                          π
                        </span>

                        <span>{shipping.toFixed(2)}</span>

                      </div>

                    </div>

                    <Separator />

                    <div className="flex justify-between text-lg font-bold">

                      <span>Total</span>

                      <div className="flex items-center space-x-1">

                        <span className="text-purple-600 text-xl">
                          π
                        </span>

                        <span>{total.toFixed(2)}</span>

                      </div>

                    </div>

                  </div>

                  <Link href="/checkout">

                    <Button className="w-full">

                      Proceed to Checkout

                    </Button>

                  </Link>

                  <p className="text-sm text-gray-600 text-center">

                    Secure payment with Pi Network

                  </p>

                </CardContent>

              </Card>

            </div>

          </div>

        )}

      </div>

    </div>
  );
}