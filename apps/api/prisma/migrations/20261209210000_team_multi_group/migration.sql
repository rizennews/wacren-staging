-- AlterTable: TeamMember.group (single enum) -> groups (enum array), preserving existing assignments
ALTER TABLE "TeamMember" ADD COLUMN "groups" "TeamGroup"[] NOT NULL DEFAULT '{}';
UPDATE "TeamMember" SET "groups" = ARRAY["group"]::"TeamGroup"[];
ALTER TABLE "TeamMember" DROP COLUMN "group";
