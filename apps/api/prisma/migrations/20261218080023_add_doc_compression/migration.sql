-- AlterTable
ALTER TABLE "EmployeeDocument" ADD COLUMN     "compressedSize" INTEGER,
ADD COLUMN     "contentEncoding" TEXT,
ADD COLUMN     "originalSize" INTEGER;
