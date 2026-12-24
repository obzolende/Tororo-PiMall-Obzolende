BEGIN;

-- Financial architecture migration for Tororo PiMall Obzolende.
-- This migration preserves historical order totals and escrow identifiers.
-- Legacy payments are deliberately imported as PENDING and unverified.

-- Create enums first.
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'APPROVED', 'COMPLETED', 'FAILED', 'CANCELLED', 'REFUNDED');
CREATE TYPE "SellerSettlementStatus" AS ENUM ('PENDING', 'HELD', 'AVAILABLE', 'PAID', 'CANCELLED');

-- Add new columns as nullable so historical data can be backfilled safely.
ALTER TABLE "Order"
  ADD COLUMN "shippingPi" DECIMAL(18,8),
  ADD COLUMN "subtotalPi" DECIMAL(18,8);

ALTER TABLE "Escrow"
  ADD COLUMN "businessId" TEXT,
  ADD COLUMN "paymentRecordId" TEXT;

-- Fail safely if any historical order item lacks a Pi price.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM "OrderItem" WHERE "unitPiPrice" IS NULL
  ) THEN
    RAISE EXCEPTION 'Migration stopped: one or more historical OrderItem rows have no unitPiPrice.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM "Order" o
    LEFT JOIN (
      SELECT "orderId", SUM("unitPiPrice" * "quantity") AS subtotal_pi
      FROM "OrderItem"
      GROUP BY "orderId"
    ) oi ON oi."orderId" = o."id"
    WHERE o."totalPi" - COALESCE(oi.subtotal_pi, 0) < 0
  ) THEN
    RAISE EXCEPTION 'Migration stopped: a historical order has shippingPi below zero.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM "Order" o
    LEFT JOIN (
      SELECT "orderId", SUM("unitPiPrice" * "quantity") AS subtotal_pi
      FROM "OrderItem"
      GROUP BY "orderId"
    ) oi ON oi."orderId" = o."id"
    WHERE o."totalPi" - COALESCE(oi.subtotal_pi, 0) NOT IN (0, 5)
  ) THEN
    RAISE EXCEPTION 'Migration stopped: historical shipping amount is not the reviewed 0 Pi or 5 Pi.';
  END IF;
END $$;

-- Preserve each historical order's actual merchandise subtotal and shipping.
UPDATE "Order" o
SET
  "subtotalPi" = COALESCE((
    SELECT SUM(oi."unitPiPrice" * oi."quantity")
    FROM "OrderItem" oi
    WHERE oi."orderId" = o."id"
  ), 0),
  "shippingPi" = o."totalPi" - COALESCE((
    SELECT SUM(oi."unitPiPrice" * oi."quantity")
    FROM "OrderItem" oi
    WHERE oi."orderId" = o."id"
  ), 0);

ALTER TABLE "Order"
  ALTER COLUMN "subtotalPi" SET NOT NULL,
  ALTER COLUMN "shippingPi" SET NOT NULL,
  ALTER COLUMN "shippingPi" SET DEFAULT 5;


-- Validate that every existing escrow maps to exactly one business
-- through its order items and products, and that the business owner
-- matches the escrow seller.
DO $$
BEGIN
  IF EXISTS (
    SELECT e."id"
    FROM "Escrow" e
    LEFT JOIN "OrderItem" oi ON oi."orderId" = e."orderId"
    LEFT JOIN "Product" p ON p."id" = oi."productId"
    LEFT JOIN "Business" b ON b."id" = p."businessId"
    GROUP BY e."id", e."sellerId"
    HAVING COUNT(DISTINCT p."businessId") <> 1
       OR COUNT(DISTINCT b."id") <> 1
       OR BOOL_OR(b."ownerId" IS DISTINCT FROM e."sellerId")
  ) THEN
    RAISE EXCEPTION 'Migration stopped: an escrow order must map to exactly one existing business owned by its seller.';
  END IF;

  IF EXISTS (
    SELECT 1
    FROM "Escrow" e
    LEFT JOIN "Order" o ON o."id" = e."orderId"
    WHERE o."id" IS NULL
       OR e."buyerId" IS DISTINCT FROM o."userId"
       OR e."amountPi" IS DISTINCT FROM o."totalPi"
  ) THEN
    RAISE EXCEPTION 'Migration stopped: an escrow buyer, order, or payment amount does not match.';
  END IF;

  IF EXISTS (
    SELECT 1 FROM "Escrow"
    WHERE "paymentId" IS NULL OR "transactionId" IS NULL
  ) THEN
    RAISE EXCEPTION 'Migration stopped: an existing escrow is missing its paymentId or transactionId.';
  END IF;

  IF EXISTS (
    SELECT "paymentId" FROM "Escrow"
    GROUP BY "paymentId" HAVING COUNT(*) > 1
  ) OR EXISTS (
    SELECT "transactionId" FROM "Escrow"
    GROUP BY "transactionId" HAVING COUNT(*) > 1
  ) THEN
    RAISE EXCEPTION 'Migration stopped: duplicate legacy payment or transaction identifiers exist.';
  END IF;
END $$;

-- Backfill each escrow using the single business associated with its order.
UPDATE "Escrow" e
SET "businessId" = mapped."businessId"
FROM (
  SELECT
    e2."id" AS escrow_id,
    MIN(p."businessId") AS "businessId"
  FROM "Escrow" e2
  JOIN "OrderItem" oi ON oi."orderId" = e2."orderId"
  JOIN "Product" p ON p."id" = oi."productId"
  GROUP BY e2."id"
  HAVING COUNT(DISTINCT p."businessId") = 1
) mapped
WHERE e."id" = mapped.escrow_id;

-- Create the new payment ledger table.
CREATE TABLE "Payment" (
  "id" TEXT NOT NULL,
  "orderId" TEXT NOT NULL,
  "buyerId" TEXT NOT NULL,
  "paymentId" TEXT NOT NULL,
  "transactionId" TEXT,
  "amountPi" DECIMAL(18,8) NOT NULL,
  "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
  "verifiedAt" TIMESTAMP(3),
  "completedAt" TIMESTAMP(3),
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Payment_pkey" PRIMARY KEY ("id")
);

-- Import only existing escrow-linked payment references. They remain PENDING:
-- the old DEV-/TX- identifiers have not been independently verified here.
INSERT INTO "Payment" (
  "id", "orderId", "buyerId", "paymentId", "transactionId", "amountPi",
  "status", "verifiedAt", "completedAt", "createdAt", "updatedAt"
)
SELECT
  'legacy_' || e."id",
  e."orderId",
  e."buyerId",
  e."paymentId",
  e."transactionId",
  e."amountPi",
  'PENDING'::"PaymentStatus",
  NULL,
  NULL,
  e."createdAt",
  e."updatedAt"
FROM "Escrow" e;

-- Link each escrow to its imported payment ledger row.
UPDATE "Escrow" e
SET "paymentRecordId" = 'legacy_' || e."id";

-- New seller transaction table. Historical rows are intentionally not
-- fabricated because the historical commission rate and amounts are unknown.
CREATE TABLE "SellerTransaction" (
  "id" TEXT NOT NULL,
  "orderId" TEXT NOT NULL,
  "businessId" TEXT NOT NULL,
  "paymentRecordId" TEXT,
  "grossAmount" DECIMAL(12,2) NOT NULL,
  "commissionAmount" DECIMAL(12,2) NOT NULL,
  "netAmount" DECIMAL(12,2) NOT NULL,
  "grossAmountPi" DECIMAL(18,8) NOT NULL,
  "commissionAmountPi" DECIMAL(18,8) NOT NULL,
  "netAmountPi" DECIMAL(18,8) NOT NULL,
  "commissionRate" DECIMAL(5,2) NOT NULL,
  "status" "SellerSettlementStatus" NOT NULL DEFAULT 'PENDING',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  "settledAt" TIMESTAMP(3),
  CONSTRAINT "SellerTransaction_pkey" PRIMARY KEY ("id")
);

-- Remove the old one-escrow-per-order constraint only after legacy rows
-- have been safely mapped to businessId.
DROP INDEX "Escrow_orderId_key";

-- Payment indexes.
CREATE UNIQUE INDEX "Payment_paymentId_key" ON "Payment"("paymentId");
CREATE UNIQUE INDEX "Payment_transactionId_key" ON "Payment"("transactionId");
CREATE INDEX "Payment_orderId_idx" ON "Payment"("orderId");
CREATE INDEX "Payment_buyerId_idx" ON "Payment"("buyerId");
CREATE INDEX "Payment_status_idx" ON "Payment"("status");

-- Seller transaction indexes.
CREATE INDEX "SellerTransaction_businessId_idx" ON "SellerTransaction"("businessId");
CREATE INDEX "SellerTransaction_status_idx" ON "SellerTransaction"("status");
CREATE INDEX "SellerTransaction_createdAt_idx" ON "SellerTransaction"("createdAt");
CREATE INDEX "SellerTransaction_paymentRecordId_idx" ON "SellerTransaction"("paymentRecordId");
CREATE UNIQUE INDEX "SellerTransaction_orderId_businessId_key" ON "SellerTransaction"("orderId", "businessId");

-- Escrow indexes and new one-allocation-per-business-per-order constraint.
CREATE INDEX "Escrow_orderId_idx" ON "Escrow"("orderId");
CREATE INDEX "Escrow_sellerId_idx" ON "Escrow"("sellerId");
CREATE INDEX "Escrow_businessId_idx" ON "Escrow"("businessId");
CREATE INDEX "Escrow_status_idx" ON "Escrow"("status");
CREATE INDEX "Escrow_paymentRecordId_idx" ON "Escrow"("paymentRecordId");
CREATE UNIQUE INDEX "Escrow_orderId_businessId_key" ON "Escrow"("orderId", "businessId");

-- Foreign keys.
ALTER TABLE "Escrow"
  ADD CONSTRAINT "Escrow_businessId_fkey"
  FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Escrow"
  ADD CONSTRAINT "Escrow_paymentRecordId_fkey"
  FOREIGN KEY ("paymentRecordId") REFERENCES "Payment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "Payment"
  ADD CONSTRAINT "Payment_orderId_fkey"
  FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Payment"
  ADD CONSTRAINT "Payment_buyerId_fkey"
  FOREIGN KEY ("buyerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "SellerTransaction"
  ADD CONSTRAINT "SellerTransaction_orderId_fkey"
  FOREIGN KEY ("orderId") REFERENCES "Order"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "SellerTransaction"
  ADD CONSTRAINT "SellerTransaction_businessId_fkey"
  FOREIGN KEY ("businessId") REFERENCES "Business"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "SellerTransaction"
  ADD CONSTRAINT "SellerTransaction_paymentRecordId_fkey"
  FOREIGN KEY ("paymentRecordId") REFERENCES "Payment"("id") ON DELETE SET NULL ON UPDATE CASCADE;

COMMIT;
