-- CreateTable
CREATE TABLE "TopicBlock" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "imageDataUrl" TEXT,
    "articleId" INTEGER NOT NULL,
    CONSTRAINT "TopicBlock_articleId_fkey" FOREIGN KEY ("articleId") REFERENCES "Article" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
