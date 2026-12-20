import { PrismaClient } from "@prisma/client";

export async function ensureLedgerAccount(
  tx: PrismaClient,
  ownerId: string | null,
  walletType: "CUSTOMER" | "WORKER" | "BUSINESS" | "PLATFORM",
  currency = "INR",
) {
  const ledgerOwnerId = ownerId ?? "PLATFORM";
  return tx.ledgerAccount.upsert({
    where: { ownerId_walletType_currency: { ownerId: ledgerOwnerId, walletType, currency } },
    update: {},
    create: { ownerId: ledgerOwnerId, walletType, currency, name: `${walletType} ${currency} ledger` },
  });
}

export async function createBalancedLedgerEntries(
  tx: PrismaClient,
  input: {
    paymentId?: string;
    debitAccountId: string;
    creditAccountId: string;
    amount: string;
    currency?: string;
    entryType:
      | "CUSTOMER_CHARGE"
      | "PLATFORM_COMMISSION"
      | "WORKER_CREDIT"
      | "REFUND_DEBIT"
      | "WITHDRAWAL_DEBIT"
      | "WALLET_CREDIT"
      | "WALLET_DEBIT"
      | "TAX"
      | "ADJUSTMENT";
    reference: string;
    description?: string;
  },
) {
  await tx.ledgerEntry.create({
    data: {
      paymentId: input.paymentId,
      debitAccountId: input.debitAccountId,
      creditAccountId: input.creditAccountId,
      amount: input.amount,
      currency: input.currency || "INR",
      entryType: input.entryType,
      reference: input.reference,
      description: input.description,
    },
  });
}
