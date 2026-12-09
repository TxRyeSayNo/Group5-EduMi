-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_Classroom" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "grade" TEXT NOT NULL,
    "description" TEXT,
    "schedule" TEXT,
    "teacherName" TEXT NOT NULL DEFAULT 'Giáo viên bộ môn',
    "ownerId" TEXT NOT NULL DEFAULT 'teacher-demo',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);
INSERT INTO "new_Classroom" ("code", "createdAt", "description", "grade", "id", "name", "schedule", "subject", "teacherName", "updatedAt") SELECT "code", "createdAt", "description", "grade", "id", "name", "schedule", "subject", "teacherName", "updatedAt" FROM "Classroom";
DROP TABLE "Classroom";
ALTER TABLE "new_Classroom" RENAME TO "Classroom";
CREATE UNIQUE INDEX "Classroom_code_key" ON "Classroom"("code");
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;
