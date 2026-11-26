-- Store the selected visual avatar for each transaction.
ALTER TABLE "Transaction"
ADD COLUMN IF NOT EXISTS "avatar" TEXT DEFAULT 'receipt';
