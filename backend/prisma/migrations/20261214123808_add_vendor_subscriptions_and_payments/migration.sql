-- AlterTable
ALTER TABLE "Vendor" ADD COLUMN     "subscriptionExpiresAt" TIMESTAMP(3),
ADD COLUMN     "subscriptionPlan" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "subscriptionStatus" TEXT NOT NULL DEFAULT 'INACTIVE';

-- CreateTable
CREATE TABLE "VendorPayment" (
    "id" SERIAL NOT NULL,
    "vendorId" INTEGER NOT NULL,
    "subscriptionPlan" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "paymentReference" TEXT NOT NULL,
    "bankTransactionReference" TEXT NOT NULL DEFAULT '',
    "screenshotFilename" TEXT NOT NULL DEFAULT '',
    "status" TEXT NOT NULL DEFAULT 'AWAITING_PAYMENT',
    "adminNote" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "submittedAt" TIMESTAMP(3),
    "reviewdAt" TIMESTAMP(3),

    CONSTRAINT "VendorPayment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "VendorPayment_paymentReference_key" ON "VendorPayment"("paymentReference");

-- AddForeignKey
ALTER TABLE "VendorPayment" ADD CONSTRAINT "VendorPayment_vendorId_fkey" FOREIGN KEY ("vendorId") REFERENCES "Vendor"("id") ON DELETE CASCADE ON UPDATE CASCADE;
