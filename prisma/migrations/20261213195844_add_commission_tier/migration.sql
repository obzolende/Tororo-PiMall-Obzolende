-- CreateTable
CREATE TABLE "CommissionTier" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "minMonthlySales" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "maxMonthlySales" DECIMAL(12,2),
    "commissionRate" DECIMAL(5,2) NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommissionTier_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CommissionTier_name_key" ON "CommissionTier"("name");

-- CreateIndex
CREATE INDEX "CommissionTier_active_idx" ON "CommissionTier"("active");

-- CreateIndex
CREATE INDEX "CommissionTier_minMonthlySales_idx" ON "CommissionTier"("minMonthlySales");
