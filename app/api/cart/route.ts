import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function getAuthenticatedUser() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: {
      email: session.user.email,
    },
  });

  return user;
}

export async function GET() {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        {
          message: "Unauthorized. Please log in.",
        },
        {
          status: 401,
        }
      );
    }

    const cart = await prisma.cart.findFirst({
      where: {
        userId: user.id,
      },
      include: {
        items: {
          include: {
            product: {
              include: {
                business: true,
                category: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json(cart);
  } catch (error) {
    console.error(
      "Cart GET Error:",
      error
    );

    return NextResponse.json(
      {
        message: "Unable to load cart.",
      },
      {
        status: 500,
      }
    );
  }
}

export async function POST(
  request: Request
) {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        {
          message:
            "Unauthorized. Please log in before adding products.",
        },
        {
          status: 401,
        }
      );
    }

    const body = await request.json();

    if (!body.productId) {
      return NextResponse.json(
        {
          message: "Product ID is required.",
        },
        {
          status: 400,
        }
      );
    }

    const product =
      await prisma.product.findUnique({
        where: {
          id: body.productId,
        },
      });

    if (!product) {
      return NextResponse.json(
        {
          message: "Product not found.",
        },
        {
          status: 404,
        }
      );
    }

    if (!product.active) {
      return NextResponse.json(
        {
          message:
            "This product is no longer available.",
        },
        {
          status: 400,
        }
      );
    }

    if (product.quantity <= 0) {
      return NextResponse.json(
        {
          message:
            "This product is currently out of stock.",
        },
        {
          status: 400,
        }
      );
    }

    let cart = await prisma.cart.findFirst({
      where: {
        userId: user.id,
      },
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: {
          userId: user.id,
        },
      });
    }
const differentSellerItem =
  await prisma.cartItem.findFirst({
    where: {
      cartId: cart.id,
      product: {
        businessId: {
          not: product.businessId,
        },
      },
    },
  });

if (differentSellerItem) {
  return NextResponse.json(
    {
      success: false,
      message:
        "Your cart already contains products from another seller. Please complete your current checkout or clear your cart before shopping with a different seller.",
    },
    {
      status: 409,
    }
  );
}
    const existingItem =
      await prisma.cartItem.findFirst({
        where: {
          cartId: cart.id,
          productId: body.productId,
        },
      });

    if (existingItem) {
      if (
        existingItem.quantity >=
        product.quantity
      ) {
        return NextResponse.json(
          {
            message:
              "You cannot add more than the available stock.",
          },
          {
            status: 400,
          }
        );
      }

      await prisma.cartItem.update({
        where: {
          id: existingItem.id,
        },
        data: {
          quantity: {
            increment: 1,
          },
        },
      });
    } else {
      await prisma.cartItem.create({
        data: {
          cartId: cart.id,
          productId: body.productId,
          quantity: 1,
        },
      });
    }

    return NextResponse.json({
      message:
        "Product added to cart.",
    });
  } catch (error) {
    console.error(
      "Cart POST Error:",
      error
    );

    return NextResponse.json(
      {
        message:
          "Unable to add product.",
      },
      {
        status: 500,
      }
    );
  }
}

export async function DELETE(
  request: Request
) {
  try {
    const user =
      await getAuthenticatedUser();

    if (!user) {
      return NextResponse.json(
        {
          message:
            "Unauthorized. Please log in.",
        },
        {
          status: 401,
        }
      );
    }

    const body = await request.json();

    if (!body.cartItemId) {
      return NextResponse.json(
        {
          message:
            "Cart item ID is required.",
        },
        {
          status: 400,
        }
      );
    }

    const cartItem =
      await prisma.cartItem.findFirst({
        where: {
          id: body.cartItemId,
          cart: {
            userId: user.id,
          },
        },
      });

    if (!cartItem) {
      return NextResponse.json(
        {
          message:
            "Cart item not found.",
        },
        {
          status: 404,
        }
      );
    }

    await prisma.cartItem.delete({
      where: {
        id: cartItem.id,
      },
    });

    return NextResponse.json({
      message:
        "Product removed from cart.",
    });
  } catch (error) {
    console.error(
      "Cart DELETE Error:",
      error
    );

    return NextResponse.json(
      {
        message:
          "Unable to remove product.",
      },
      {
        status: 500,
      }
    );
  }
}