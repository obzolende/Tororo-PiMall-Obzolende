import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";

import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function getAuthenticatedSeller() {
  const session = await getServerSession(authOptions);

  if (!session?.user?.email) {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: {
      email: session.user.email,
    },
    include: {
      businesses: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  return user;
}

/* --------------------------------
   GET PRODUCT
-------------------------------- */

export async function GET(
  request: Request,
  { params }: RouteContext
) {
  try {
    const { id } = await params;

    const user = await getAuthenticatedSeller();

    if (!user) {
      return NextResponse.json(
        {
          message: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    const businessIds = user.businesses.map(
      (business) => business.id
    );

    const product = await prisma.product.findFirst({
      where: {
        id,
        businessId: {
          in: businessIds,
        },
      },
      include: {
        business: {
          select: {
            id: true,
            name: true,
          },
        },
        category: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!product) {
      return NextResponse.json(
        {
          message:
            "Product not found or does not belong to you.",
        },
        {
          status: 404,
        }
      );
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error(
      "Seller Product GET Error:",
      error
    );

    return NextResponse.json(
      {
        message: "Unable to load product.",
      },
      {
        status: 500,
      }
    );
  }
}

/* --------------------------------
   UPDATE PRODUCT
-------------------------------- */

export async function PUT(
  request: Request,
  { params }: RouteContext
) {
  try {
    const { id } = await params;

    const user = await getAuthenticatedSeller();

    if (!user) {
      return NextResponse.json(
        {
          message: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    const businessIds = user.businesses.map(
      (business) => business.id
    );

    const existingProduct =
      await prisma.product.findFirst({
        where: {
          id,
          businessId: {
            in: businessIds,
          },
        },
      });

    if (!existingProduct) {
      return NextResponse.json(
        {
          message:
            "Product not found or does not belong to you.",
        },
        {
          status: 404,
        }
      );
    }

    const body = await request.json();

    if (
      !body.name ||
      !body.description ||
      !body.categoryId
    ) {
      return NextResponse.json(
        {
          message:
            "Product name, description and category are required.",
        },
        {
          status: 400,
        }
      );
    }

    const category =
      await prisma.category.findUnique({
        where: {
          id: body.categoryId,
        },
      });

    if (!category) {
      return NextResponse.json(
        {
          message: "Category not found.",
        },
        {
          status: 400,
        }
      );
    }

    const product =
      await prisma.product.update({
        where: {
          id: existingProduct.id,
        },
        data: {
          name: body.name,
          description: body.description,
          categoryId: body.categoryId,

          sku:
            body.sku === ""
              ? null
              : body.sku ?? existingProduct.sku,

          price:
            body.price !== undefined
              ? body.price
              : existingProduct.price,

          piPrice:
            body.piPrice === ""
              ? null
              : body.piPrice ??
                existingProduct.piPrice,

          quantity:
            body.quantity !== undefined
              ? Number(body.quantity)
              : existingProduct.quantity,

          image:
            body.image === ""
              ? null
              : body.image ??
                existingProduct.image,

          featured:
            body.featured !== undefined
              ? Boolean(body.featured)
              : existingProduct.featured,

          active:
            body.active !== undefined
              ? Boolean(body.active)
              : existingProduct.active,
        },

        include: {
          business: {
            select: {
              id: true,
              name: true,
            },
          },

          category: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

    return NextResponse.json(product);
  } catch (error) {
    console.error(
      "Seller Product PUT Error:",
      error
    );

    return NextResponse.json(
      {
        message: "Unable to update product.",
      },
      {
        status: 500,
      }
    );
  }
}

/* --------------------------------
   RESTORE PRODUCT
-------------------------------- */

export async function PATCH(
  request: Request,
  { params }: RouteContext
) {
  try {
    const { id } = await params;

    const user = await getAuthenticatedSeller();

    if (!user) {
      return NextResponse.json(
        {
          message: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    const businessIds = user.businesses.map(
      (business) => business.id
    );

    const existingProduct =
      await prisma.product.findFirst({
        where: {
          id,
          businessId: {
            in: businessIds,
          },
        },
      });

    if (!existingProduct) {
      return NextResponse.json(
        {
          message:
            "Product not found or does not belong to you.",
        },
        {
          status: 404,
        }
      );
    }

    if (existingProduct.active) {
      return NextResponse.json(
        {
          message: "Product is already active.",
          product: existingProduct,
        },
        {
          status: 200,
        }
      );
    }

    const product =
      await prisma.product.update({
        where: {
          id: existingProduct.id,
        },
        data: {
          active: true,
        },
        include: {
          business: {
            select: {
              id: true,
              name: true,
            },
          },

          category: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

    return NextResponse.json({
      message: "Product restored successfully.",
      product,
    });
  } catch (error) {
    console.error(
      "Seller Product PATCH Error:",
      error
    );

    return NextResponse.json(
      {
        message: "Unable to restore product.",
      },
      {
        status: 500,
      }
    );
  }
}

/* --------------------------------
   SOFT DELETE PRODUCT
-------------------------------- */

export async function DELETE(
  request: Request,
  { params }: RouteContext
) {
  try {
    const { id } = await params;

    const user = await getAuthenticatedSeller();

    if (!user) {
      return NextResponse.json(
        {
          message: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    } 

    const businessIds = user.businesses.map(
      (business) => business.id
    );

    const existingProduct =
      await prisma.product.findFirst({
        where: {
          id,
          businessId: {
            in: businessIds,
          },
        },
      });

    if (!existingProduct) {
      return NextResponse.json(
        {
          message:
            "Product not found or does not belong to you.",
        },
        {
          status: 404,
        }
      );
    }

    const product =
      await prisma.product.update({
        where: {
          id: existingProduct.id,
        },
        data: {
          active: false,
        },
      });

    return NextResponse.json({
      message: "Product deleted successfully.",
      product,
    });
  } catch (error) {
    console.error(
      "Seller Product DELETE Error:",
      error
    );

    return NextResponse.json(
      {
        message: "Unable to delete product.",
      },
      {
        status: 500,
      }
    );
  }
}
