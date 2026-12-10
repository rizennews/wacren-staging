-- AlterTable: Job.department (careers grouping), nullable so existing rows are untouched
ALTER TABLE "Job" ADD COLUMN "department" TEXT;
