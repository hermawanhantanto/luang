-- AlterTable
ALTER TABLE "users" ALTER COLUMN "date_birth" DROP NOT NULL,
ALTER COLUMN "timezone" SET DEFAULT 'Asia/Jakarta';
