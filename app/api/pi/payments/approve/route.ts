
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { BACKEND_URLS } from "@/lib/system-config";
import { prisma } from "@/lib/prisma";

const PI_AMOUNT_TOLERANCE = 0.00000001;

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user?.email) {
      return NextResponse.json(
        { success: false, message: "Authentication required." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const paymentId = body?.paymentId;

    if (
      typeof paymentId !== "string" ||
      !paymentId.trim()
    ) {
      return NextResponse.json(
        { success: false, message: "Valid payment ID is required." },
        { status: 400 }
      );
    }

    const apiKey = process.env.PI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { success: false, message: "Pi payment server configuration is missing." },
        { status: 500 }
      );
    }

    const buyer = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: {
        id: true,
        piUid: true,
      },
    });

    if (!buyer || !buyer.piUid) {
      return NextResponse.json(
        {
          success: false,
          message: "Link your verified Pi account before making a payment.",
        },
        { status: 403 }
      );
    }

    // Retrieve authoritative payment information from Pi.
    const paymentResponse = await fetch(
      BACKEND_URLS.GET_PAYMENT(paymentId),
      {
        method: "GET",
        headers: {
          Authorization: `Key ${apiKey}`,
          Accept: "application/json",
        },
        cache: "no-store",
      }
    );

    const paymentData = await paymentResponse.json().catch(() => null);
    const payment = paymentData?.payment ?? paymentData;

    if (!paymentResponse.ok || !payment) {
      return NextResponse.json(
        {
          success: false,
          message: "Unable to verify this payment with Pi.",
        },
        { status: 502 }
      );
    }

    // Verify the payment identifier.
    if (payment.identifier !== paymentId) {
      return NextResponse.json(
        { success: false, message: "Pi payment identifier mismatch." },
        { status: 409 }
      );
    }

   // Verify payment direction.
if (payment.direction !== "user_to_app") {
  return NextResponse.json(
    {
      success: false,
      message: "Invalid Pi payment direction.",
    },
    { status: 409 }
  );
}

// Verify the sandbox network.
if (payment.network !== "Pi Testnet") {
  return NextResponse.json(
    {
      success: false,
      message: "Payment is not on the Pi Testnet network.",
    },
    { status: 409 }
  );
}

// Reject cancelled payments.
if (
  payment.status?.cancelled === true ||
  payment.status?.user_cancelled === true
) {
  return NextResponse.json(
    {
      success: false,
      message: "This Pi payment has been cancelled.",
    },
    { status: 409 }
  );
}

    // Obtain the order ID from Pi's payment metadata.
    const orderId = payment.metadata?.orderId;

    if (typeof orderId !== "string" || !orderId) {
      return NextResponse.json(
        {
          success: false,
          message: "Payment is missing valid order information.",
        },
        { status: 400 }
      );
    }



    const order = await prisma.order.findFirst({
      where: {
        id: orderId,
        userId: buyer.id,
      },
      select: {
        id: true,
        status: true,
        totalPi: true,
        orderNumber: true,
      },
    });

    if (!order) {
  return NextResponse.json(
    {
      success: false,
      message: "Order not found for this buyer.",
    },
    { status: 404 }
  );
}

    if (!order) {
      return NextResponse.json(
        {
          success: false,
          message: "Order not found for this buyer.",
        },
        { status: 404 }
      );
    }

    if (order.status !== "PENDING") {
      return NextResponse.json(
        {
          success: false,
          message: "This order is no longer awaiting payment.",
        },
        { status: 409 }
      );
    }

    // Compare the Pi payment amount with the server-side order.
    const expectedPi = Number(order.totalPi);
    const receivedPi = Number(payment.amount);

    if (
      !Number.isFinite(receivedPi) ||
      Math.abs(receivedPi - expectedPi) > PI_AMOUNT_TOLERANCE
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Pi payment amount does not match the order total.",
        },
        { status: 409 }
      );
    }

    // Do not allow a payment ID to be reused for another order or buyer.
    const existingPayment = await prisma.payment.findUnique({
      where: { paymentId },
    });

    if (
      existingPayment &&
      (
        existingPayment.orderId !== order.id ||
        existingPayment.buyerId !== buyer.id
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "This payment is already linked to another order.",
        },
        { status: 409 }
      );
    }

    if (existingPayment?.status === "COMPLETED") {
      return NextResponse.json(
        {
          success: false,
          message: "This payment has already been completed.",
        },
        { status: 409 }
      );
    }

    if (
  existingPayment &&
  !["PENDING", "APPROVED"].includes(existingPayment.status)
) {
  return NextResponse.json(
    {
      success: false,
      message: "This payment cannot be approved in its current status.",
    },
    { status: 409 }
  );
}

    // Save the payment before requesting approval.
    await prisma.payment.upsert({
      where: { paymentId },
      create: {
        paymentId,
        orderId: order.id,
        buyerId: buyer.id,
        amountPi: order.totalPi,
        status: "PENDING",
      },
      update: {},
    });

    // Pi may retry this callback. Avoid unnecessary repeated approval.
    if (payment.status?.developer_approved === true) {
      await prisma.payment.update({
        where: { paymentId },
        data: { status: "APPROVED" },
      });

      return NextResponse.json({
        success: true,
        message: "Pi payment is already approved.",
        paymentId,
        orderId: order.id,
      });
    }

    const approvalResponse = await fetch(
      BACKEND_URLS.APPROVE_PAYMENT(paymentId),
      {
        method: "POST",
        headers: {
          Authorization: `Key ${apiKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    const approvalData = await approvalResponse.json().catch(() => null);
    const approvedPayment =
      approvalData?.payment ?? approvalData;

    if (!approvalResponse.ok) {
      console.error(
        "Pi approval failed:",
        approvalResponse.status,
        approvalData
      );

      return NextResponse.json(
        {
          success: false,
          message:
            approvalData?.message ||
            "Pi payment approval failed.",
        },
        { status: approvalResponse.status }
      );
    }

   if (
  approvedPayment?.identifier !== paymentId ||
  approvedPayment?.user_uid !== buyer.piUid ||
  approvedPayment?.status?.developer_approved !== true ||
  approvedPayment?.direction !== "user_to_app" ||
  approvedPayment?.network !== "Pi Testnet" ||
  approvedPayment?.metadata?.orderId !== order.id ||
  approvedPayment?.metadata?.orderNumber !== order.orderNumber ||
  approvedPayment?.metadata?.platform !== "Tororo PiMall Obzolende"
) {
      return NextResponse.json(
        {
          success: false,
          message: "Pi did not confirm payment approval.",
        },
        { status: 409 }
      );
    }

    await prisma.payment.update({
      where: { paymentId },
      data: { status: "APPROVED" },
    });

    return NextResponse.json({
      success: true,
      message: "Pi payment approved successfully.",
      paymentId,
      orderId: order.id,
    });
     } catch (error) {
    console.error("Pi Approval Route Error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "An unexpected error occurred while approving your Pi payment. Please try again.",
      },
      { status: 500 }
    );
  }
}