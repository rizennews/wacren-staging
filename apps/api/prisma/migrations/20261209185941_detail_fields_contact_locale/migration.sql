-- AlterTable
ALTER TABLE "ContactMessage" ADD COLUMN     "locale" "Locale" NOT NULL DEFAULT 'en';

-- AlterTable
ALTER TABLE "Event" ADD COLUMN     "organiser" TEXT,
ADD COLUMN     "schedule" TEXT,
ADD COLUMN     "sections" TEXT,
ADD COLUMN     "time" TEXT;

-- AlterTable
ALTER TABLE "Member" ADD COLUMN     "tier" TEXT;

-- AlterTable
ALTER TABLE "Page" ADD COLUMN     "audience" TEXT,
ADD COLUMN     "headline" TEXT,
ADD COLUMN     "highlights" TEXT,
ADD COLUMN     "sections" TEXT;

-- AlterTable
ALTER TABLE "Programme" ADD COLUMN     "displayStatus" TEXT,
ADD COLUMN     "focus" TEXT,
ADD COLUMN     "highlights" TEXT,
ADD COLUMN     "websiteUrl" TEXT;

-- AlterTable
ALTER TABLE "Project" ADD COLUMN     "displayStatus" TEXT,
ADD COLUMN     "partners" TEXT,
ADD COLUMN     "period" TEXT,
ADD COLUMN     "websiteUrl" TEXT;
