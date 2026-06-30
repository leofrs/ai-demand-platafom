-- CreateEnum
CREATE TYPE "Priority" AS ENUM ('BAIXA', 'MEDIA', 'ALTA');

-- AlterTable
ALTER TABLE "Demand" ADD COLUMN "priority" "Priority" NOT NULL DEFAULT 'MEDIA';
