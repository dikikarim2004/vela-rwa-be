-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('BUYER', 'SHOWROOM', 'ADMIN', 'INVESTOR');

-- CreateEnum
CREATE TYPE "KYCStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "ShowroomStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "CarStatus" AS ENUM ('AVAILABLE', 'BOOKED', 'SOLD');

-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('PENDING', 'BI_CHECKING', 'APPROVED', 'REJECTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "BICheckingStatus" AS ENUM ('PENDING', 'CLEAR', 'BLOCKED');

-- CreateEnum
CREATE TYPE "TokenizationType" AS ENUM ('CATEGORY', 'TOTAL_ASSETS');

-- CreateEnum
CREATE TYPE "TokenizationStatus" AS ENUM ('PENDING', 'APPROVED', 'ACTIVE', 'CLOSED');

-- CreateEnum
CREATE TYPE "DividendSchedule" AS ENUM ('MONTHLY', 'QUARTERLY', 'ANNUAL');

-- CreateEnum
CREATE TYPE "TransactionType" AS ENUM ('MINT', 'PRIMARY_SALE', 'SECONDARY_SALE', 'TRANSFER', 'DIVIDEND');

-- CreateEnum
CREATE TYPE "TransactionStatus" AS ENUM ('PENDING', 'COMPLETED', 'FAILED');

-- CreateEnum
CREATE TYPE "DividendPaymentStatus" AS ENUM ('CALCULATED', 'DISTRIBUTED', 'COMPLETED');

-- CreateEnum
CREATE TYPE "PaymentMethod" AS ENUM ('CRYPTO', 'BANK_TRANSFER');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('PENDING', 'COMPLETED', 'FAILED');

-- CreateEnum
CREATE TYPE "WalletProvider" AS ENUM ('METAMASK', 'WALLETCONNECT', 'COINBASE');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('CREDIT_APPLICATION', 'BI_CHECKING', 'TOKENIZATION', 'DIVIDEND', 'NFT_PURCHASE', 'SYSTEM');

-- CreateEnum
CREATE TYPE "LogLevel" AS ENUM ('INFO', 'WARNING', 'ERROR', 'CRITICAL');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "avatar" TEXT,
    "role" "UserRole" NOT NULL,
    "googleId" TEXT,
    "dateOfBirth" TIMESTAMP(3),
    "nik" TEXT,
    "address" TEXT,
    "occupation" TEXT,
    "password" TEXT,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "lastLoginAt" TIMESTAMP(3),

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "showrooms" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "province" TEXT NOT NULL,
    "postalCode" TEXT,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "siupNumber" TEXT,
    "npwpNumber" TEXT,
    "siupDocumentUrl" TEXT,
    "npwpDocumentUrl" TEXT,
    "photoUrls" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "status" "ShowroomStatus" NOT NULL DEFAULT 'PENDING',
    "verifiedAt" TIMESTAMP(3),
    "rejectionReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "showrooms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "cars" (
    "id" TEXT NOT NULL,
    "showroomId" TEXT NOT NULL,
    "brand" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "year" INTEGER NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "category" TEXT,
    "location" TEXT NOT NULL,
    "city" TEXT,
    "transmission" TEXT NOT NULL,
    "fuel" TEXT NOT NULL,
    "mileage" INTEGER NOT NULL,
    "color" TEXT NOT NULL,
    "engine" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "images" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "mainImage" TEXT NOT NULL,
    "status" "CarStatus" NOT NULL DEFAULT 'AVAILABLE',
    "isSpotlight" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "soldAt" TIMESTAMP(3),

    CONSTRAINT "cars_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "credit_applications" (
    "id" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "carId" TEXT NOT NULL,
    "showroomId" TEXT NOT NULL,
    "loanAmount" DOUBLE PRECISION NOT NULL,
    "downPayment" DOUBLE PRECISION NOT NULL,
    "tenor" INTEGER NOT NULL,
    "monthlyPayment" DOUBLE PRECISION NOT NULL,
    "interestRate" DOUBLE PRECISION NOT NULL DEFAULT 5.5,
    "status" "ApplicationStatus" NOT NULL DEFAULT 'PENDING',
    "rejectionReason" TEXT,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),
    "approvedAt" TIMESTAMP(3),
    "rejectedAt" TIMESTAMP(3),

    CONSTRAINT "credit_applications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "bi_checkings" (
    "id" TEXT NOT NULL,
    "applicationId" TEXT NOT NULL,
    "buyerId" TEXT NOT NULL,
    "ktpNumber" TEXT NOT NULL,
    "ktpDocumentUrl" TEXT NOT NULL,
    "ktpName" TEXT,
    "ktpAddress" TEXT,
    "status" "BICheckingStatus" NOT NULL DEFAULT 'PENDING',
    "checkResult" TEXT,
    "reviewNotes" TEXT,
    "reviewedBy" TEXT,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),

    CONSTRAINT "bi_checkings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "tokenizations" (
    "id" TEXT NOT NULL,
    "showroomId" TEXT NOT NULL,
    "tokenizationType" "TokenizationType" NOT NULL,
    "category" TEXT,
    "totalAssetValue" DOUBLE PRECISION NOT NULL,
    "tokenSupply" INTEGER NOT NULL,
    "tokenPrice" DOUBLE PRECISION NOT NULL,
    "tokensSold" INTEGER NOT NULL DEFAULT 0,
    "smartContractAddress" TEXT,
    "chainId" INTEGER DEFAULT 137,
    "dividendSchedule" "DividendSchedule" NOT NULL,
    "minimumHoldingPeriod" INTEGER NOT NULL,
    "status" "TokenizationStatus" NOT NULL DEFAULT 'PENDING',
    "totalDividendPaid" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "averageROI" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "image" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "lastDividendDate" TIMESTAMP(3),
    "nextDividendDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "approvedAt" TIMESTAMP(3),
    "closedAt" TIMESTAMP(3),

    CONSTRAINT "tokenizations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "nft_tokens" (
    "id" TEXT NOT NULL,
    "tokenizationId" TEXT NOT NULL,
    "tokenId" INTEGER NOT NULL,
    "currentOwnerId" TEXT NOT NULL,
    "ipfsMetadataUrl" TEXT NOT NULL,
    "ipfsImageUrl" TEXT,
    "purchasePrice" DOUBLE PRECISION NOT NULL,
    "lastPrice" DOUBLE PRECISION NOT NULL,
    "isForSale" BOOLEAN NOT NULL DEFAULT false,
    "salePrice" DOUBLE PRECISION,
    "totalDividendReceived" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "mintedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "nft_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "token_transactions" (
    "id" TEXT NOT NULL,
    "tokenizationId" TEXT NOT NULL,
    "nftTokenId" TEXT NOT NULL,
    "tokenId" INTEGER NOT NULL,
    "transactionType" "TransactionType" NOT NULL,
    "fromUserId" TEXT,
    "toUserId" TEXT NOT NULL,
    "price" DOUBLE PRECISION,
    "amount" DOUBLE PRECISION,
    "blockchainTxHash" TEXT NOT NULL,
    "chainId" INTEGER NOT NULL DEFAULT 137,
    "status" "TransactionStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "token_transactions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dividends" (
    "id" TEXT NOT NULL,
    "tokenizationId" TEXT NOT NULL,
    "periodStartDate" TIMESTAMP(3) NOT NULL,
    "periodEndDate" TIMESTAMP(3) NOT NULL,
    "totalDividendAmount" DOUBLE PRECISION NOT NULL,
    "dividendPerToken" DOUBLE PRECISION NOT NULL,
    "paymentStatus" "DividendPaymentStatus" NOT NULL DEFAULT 'CALCULATED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "distributedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "dividends_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dividend_payments" (
    "id" TEXT NOT NULL,
    "dividendId" TEXT NOT NULL,
    "investorId" TEXT NOT NULL,
    "nftTokenId" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "paymentMethod" "PaymentMethod" NOT NULL,
    "paymentProofUrl" TEXT,
    "bankAccountName" TEXT,
    "bankAccountNumber" TEXT,
    "walletAddress" TEXT,
    "cryptoTxHash" TEXT,
    "status" "PaymentStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "paidAt" TIMESTAMP(3),

    CONSTRAINT "dividend_payments_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "investor_kyc" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "idCardNumber" TEXT NOT NULL,
    "idCardUrl" TEXT NOT NULL,
    "selfieUrl" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "province" TEXT NOT NULL,
    "postalCode" TEXT NOT NULL,
    "occupation" TEXT NOT NULL,
    "monthlyIncome" DOUBLE PRECISION NOT NULL,
    "sourceOfFunds" TEXT NOT NULL,
    "taxIdNumber" TEXT,
    "taxIdUrl" TEXT,
    "status" "KYCStatus" NOT NULL DEFAULT 'PENDING',
    "reviewNotes" TEXT,
    "reviewedBy" TEXT,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),

    CONSTRAINT "investor_kyc_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "wallets" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "provider" "WalletProvider" NOT NULL,
    "chainId" INTEGER NOT NULL DEFAULT 137,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "verifiedAt" TIMESTAMP(3),
    "connectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastUsedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "wallets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "notifications" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "data" JSONB,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "readAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "system_logs" (
    "id" TEXT NOT NULL,
    "level" "LogLevel" NOT NULL,
    "service" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "data" JSONB,
    "userId" TEXT,
    "userRole" "UserRole",
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "system_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "users_googleId_key" ON "users"("googleId");

-- CreateIndex
CREATE UNIQUE INDEX "users_nik_key" ON "users"("nik");

-- CreateIndex
CREATE INDEX "users_email_idx" ON "users"("email");

-- CreateIndex
CREATE INDEX "users_role_idx" ON "users"("role");

-- CreateIndex
CREATE INDEX "users_googleId_idx" ON "users"("googleId");

-- CreateIndex
CREATE UNIQUE INDEX "showrooms_userId_key" ON "showrooms"("userId");

-- CreateIndex
CREATE INDEX "showrooms_userId_idx" ON "showrooms"("userId");

-- CreateIndex
CREATE INDEX "showrooms_status_idx" ON "showrooms"("status");

-- CreateIndex
CREATE INDEX "cars_showroomId_idx" ON "cars"("showroomId");

-- CreateIndex
CREATE INDEX "cars_brand_idx" ON "cars"("brand");

-- CreateIndex
CREATE INDEX "cars_status_idx" ON "cars"("status");

-- CreateIndex
CREATE INDEX "cars_category_idx" ON "cars"("category");

-- CreateIndex
CREATE INDEX "cars_isSpotlight_idx" ON "cars"("isSpotlight");

-- CreateIndex
CREATE INDEX "credit_applications_buyerId_idx" ON "credit_applications"("buyerId");

-- CreateIndex
CREATE INDEX "credit_applications_carId_idx" ON "credit_applications"("carId");

-- CreateIndex
CREATE INDEX "credit_applications_showroomId_idx" ON "credit_applications"("showroomId");

-- CreateIndex
CREATE INDEX "credit_applications_status_idx" ON "credit_applications"("status");

-- CreateIndex
CREATE UNIQUE INDEX "bi_checkings_applicationId_key" ON "bi_checkings"("applicationId");

-- CreateIndex
CREATE INDEX "bi_checkings_buyerId_idx" ON "bi_checkings"("buyerId");

-- CreateIndex
CREATE INDEX "bi_checkings_status_idx" ON "bi_checkings"("status");

-- CreateIndex
CREATE INDEX "tokenizations_showroomId_idx" ON "tokenizations"("showroomId");

-- CreateIndex
CREATE INDEX "tokenizations_status_idx" ON "tokenizations"("status");

-- CreateIndex
CREATE INDEX "tokenizations_tokenizationType_idx" ON "tokenizations"("tokenizationType");

-- CreateIndex
CREATE INDEX "nft_tokens_tokenizationId_idx" ON "nft_tokens"("tokenizationId");

-- CreateIndex
CREATE INDEX "nft_tokens_currentOwnerId_idx" ON "nft_tokens"("currentOwnerId");

-- CreateIndex
CREATE INDEX "nft_tokens_isForSale_idx" ON "nft_tokens"("isForSale");

-- CreateIndex
CREATE UNIQUE INDEX "nft_tokens_tokenizationId_tokenId_key" ON "nft_tokens"("tokenizationId", "tokenId");

-- CreateIndex
CREATE INDEX "token_transactions_tokenizationId_idx" ON "token_transactions"("tokenizationId");

-- CreateIndex
CREATE INDEX "token_transactions_nftTokenId_idx" ON "token_transactions"("nftTokenId");

-- CreateIndex
CREATE INDEX "token_transactions_fromUserId_idx" ON "token_transactions"("fromUserId");

-- CreateIndex
CREATE INDEX "token_transactions_toUserId_idx" ON "token_transactions"("toUserId");

-- CreateIndex
CREATE INDEX "token_transactions_transactionType_idx" ON "token_transactions"("transactionType");

-- CreateIndex
CREATE INDEX "dividends_tokenizationId_idx" ON "dividends"("tokenizationId");

-- CreateIndex
CREATE INDEX "dividends_paymentStatus_idx" ON "dividends"("paymentStatus");

-- CreateIndex
CREATE INDEX "dividend_payments_dividendId_idx" ON "dividend_payments"("dividendId");

-- CreateIndex
CREATE INDEX "dividend_payments_investorId_idx" ON "dividend_payments"("investorId");

-- CreateIndex
CREATE INDEX "dividend_payments_nftTokenId_idx" ON "dividend_payments"("nftTokenId");

-- CreateIndex
CREATE UNIQUE INDEX "investor_kyc_userId_key" ON "investor_kyc"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "investor_kyc_idCardNumber_key" ON "investor_kyc"("idCardNumber");

-- CreateIndex
CREATE INDEX "investor_kyc_userId_idx" ON "investor_kyc"("userId");

-- CreateIndex
CREATE INDEX "investor_kyc_status_idx" ON "investor_kyc"("status");

-- CreateIndex
CREATE UNIQUE INDEX "wallets_userId_key" ON "wallets"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "wallets_address_key" ON "wallets"("address");

-- CreateIndex
CREATE INDEX "wallets_userId_idx" ON "wallets"("userId");

-- CreateIndex
CREATE INDEX "wallets_address_idx" ON "wallets"("address");

-- CreateIndex
CREATE INDEX "notifications_userId_idx" ON "notifications"("userId");

-- CreateIndex
CREATE INDEX "notifications_isRead_idx" ON "notifications"("isRead");

-- CreateIndex
CREATE INDEX "notifications_type_idx" ON "notifications"("type");

-- CreateIndex
CREATE INDEX "system_logs_level_idx" ON "system_logs"("level");

-- CreateIndex
CREATE INDEX "system_logs_service_idx" ON "system_logs"("service");

-- CreateIndex
CREATE INDEX "system_logs_userId_idx" ON "system_logs"("userId");

-- CreateIndex
CREATE INDEX "system_logs_createdAt_idx" ON "system_logs"("createdAt");

-- AddForeignKey
ALTER TABLE "showrooms" ADD CONSTRAINT "showrooms_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cars" ADD CONSTRAINT "cars_showroomId_fkey" FOREIGN KEY ("showroomId") REFERENCES "showrooms"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "credit_applications" ADD CONSTRAINT "credit_applications_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "credit_applications" ADD CONSTRAINT "credit_applications_carId_fkey" FOREIGN KEY ("carId") REFERENCES "cars"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "credit_applications" ADD CONSTRAINT "credit_applications_showroomId_fkey" FOREIGN KEY ("showroomId") REFERENCES "showrooms"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bi_checkings" ADD CONSTRAINT "bi_checkings_applicationId_fkey" FOREIGN KEY ("applicationId") REFERENCES "credit_applications"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "bi_checkings" ADD CONSTRAINT "bi_checkings_buyerId_fkey" FOREIGN KEY ("buyerId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tokenizations" ADD CONSTRAINT "tokenizations_showroomId_fkey" FOREIGN KEY ("showroomId") REFERENCES "showrooms"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nft_tokens" ADD CONSTRAINT "nft_tokens_tokenizationId_fkey" FOREIGN KEY ("tokenizationId") REFERENCES "tokenizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "nft_tokens" ADD CONSTRAINT "nft_tokens_currentOwnerId_fkey" FOREIGN KEY ("currentOwnerId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "token_transactions" ADD CONSTRAINT "token_transactions_tokenizationId_fkey" FOREIGN KEY ("tokenizationId") REFERENCES "tokenizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "token_transactions" ADD CONSTRAINT "token_transactions_nftTokenId_fkey" FOREIGN KEY ("nftTokenId") REFERENCES "nft_tokens"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "token_transactions" ADD CONSTRAINT "token_transactions_fromUserId_fkey" FOREIGN KEY ("fromUserId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "token_transactions" ADD CONSTRAINT "token_transactions_toUserId_fkey" FOREIGN KEY ("toUserId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dividends" ADD CONSTRAINT "dividends_tokenizationId_fkey" FOREIGN KEY ("tokenizationId") REFERENCES "tokenizations"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dividend_payments" ADD CONSTRAINT "dividend_payments_dividendId_fkey" FOREIGN KEY ("dividendId") REFERENCES "dividends"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dividend_payments" ADD CONSTRAINT "dividend_payments_investorId_fkey" FOREIGN KEY ("investorId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dividend_payments" ADD CONSTRAINT "dividend_payments_nftTokenId_fkey" FOREIGN KEY ("nftTokenId") REFERENCES "nft_tokens"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "investor_kyc" ADD CONSTRAINT "investor_kyc_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wallets" ADD CONSTRAINT "wallets_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
