-- AlterTable
ALTER TABLE "ExamTemplate" ADD COLUMN     "nameEn" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "Module" ADD COLUMN     "titleEn" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "News" ADD COLUMN     "bodyEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "excerptEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "titleEn" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "Question" ADD COLUMN     "explanationEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "textEn" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "Subject" ADD COLUMN     "nameEn" TEXT NOT NULL DEFAULT '';

-- AlterTable
ALTER TABLE "Topic" ADD COLUMN     "summaryEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "theoryEn" TEXT NOT NULL DEFAULT '',
ADD COLUMN     "titleEn" TEXT NOT NULL DEFAULT '';
