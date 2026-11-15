import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        {
          message: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    const user = await prisma.user.findUnique({
      where: {
        email: session.user.email,
      },
      include: {
        businesses: true,
      },
    });

    if (!user) {
      return NextResponse.json(
        {
          message: "User not found.",
        },
        {
          status: 404,
        }
      );
    }

    const businessIds = user.businesses.map(
      (business) => business.id
    );

    const businesses = user.businesses;

    /* --------------------------------
       ACTIVE PRODUCTS
    -------------------------------- */

    const totalProducts =
      await prisma.product.count({
        where: {
          businessId: {
            in: businessIds,
          },

          active: true,
        },
      });

    /* --------------------------------
       SELLER ORDER ITEMS
    -------------------------------- */

    const sellerOrderItems =
      await prisma.orderItem.findMany({
        where: {
          product: {
            businessId: {
              in: businessIds,
            },
          },

          order: {
            status: {
              in: [
                "CONFIRMED",
                "PROCESSING",
                "SHIPPED",
                "DELIVERED",
              ],
            },
          },
        },

        include: {
          order: {
            select: {
              id: true,
              status: true,
            },
          },

          product: {
            select: {
              id: true,
              name: true,
              businessId: true,
            },
          },
        },
      });

    /* --------------------------------
       TOTAL SELLER ORDERS
    -------------------------------- */

    const orderIds = new Set(
      sellerOrderItems.map(
        (item) => item.order.id
      )
    );

    const totalSellerOrders =
      orderIds.size;

    /* --------------------------------
       PENDING ORDERS
    -------------------------------- */

    const pendingOrders =
      await prisma.order.count({
        where: {
          status: "CONFIRMED",

          items: {
            some: {
              product: {
                businessId: {
                  in: businessIds,
                },
              },
            },
          },
        },
      });

    /* --------------------------------
       PROCESSING ORDERS
    -------------------------------- */

    const processingOrders =
      await prisma.order.count({
        where: {
          status: "PROCESSING",

          items: {
            some: {
              product: {
                businessId: {
                  in: businessIds,
                },
              },
            },
          },
        },
      });

    /* --------------------------------
       SHIPPED ORDERS
    -------------------------------- */

    const shippedOrders =
      await prisma.order.count({
        where: {
          status: "SHIPPED",

          items: {
            some: {
              product: {
                businessId: {
                  in: businessIds,
                },
              },
            },
          },
        },
      });

    /* --------------------------------
       DELIVERED ORDERS
    -------------------------------- */

    const deliveredOrders =
      await prisma.order.count({
        where: {
          status: "DELIVERED",

          items: {
            some: {
              product: {
                businessId: {
                  in: businessIds,
                },
              },
            },
          },
        },
      });

    /* --------------------------------
       SELLER EARNINGS
    -------------------------------- */

    let earnings = 0;

    for (const item of sellerOrderItems) {
      if (item.unitPiPrice != null) {
        earnings +=
          Number(item.unitPiPrice) *
          item.quantity;
      }
    }

    /* --------------------------------
       SELLER REVIEWS
    -------------------------------- */

    const reviewStats =
      await prisma.review.aggregate({
        where: {
          product: {
            businessId: {
              in: businessIds,
            },
          },
        },

        _avg: {
          rating: true,
        },

        _count: {
          rating: true,
        },
      });

    const rating =
      reviewStats._avg.rating != null
        ? Number(
            reviewStats._avg.rating.toFixed(1)
          )
        : 0;

    const totalReviews =
      reviewStats._count.rating;

    /* --------------------------------
       PRIMARY BUSINESS
    -------------------------------- */

    const primaryBusiness =
      businesses.length > 0
        ? businesses[0]
        : null;

    /* --------------------------------
       RESPONSE
    -------------------------------- */

    return NextResponse.json({
      business: primaryBusiness,

      businessesCount:
        businesses.length,

      totalProducts,

      totalOrders:
        totalSellerOrders,

      pendingOrders,

      processingOrders,

      shippedOrders,

      deliveredOrders,

      earnings,

      rating,

      totalReviews,
    });
  } catch (error) {
    console.error(
      "Seller Dashboard API Error:",
      error
    );

    return NextResponse.json(
      {
        message:
          "Unable to load seller dashboard.",
      },
      {
        status: 500,
      }
    );
  }
}