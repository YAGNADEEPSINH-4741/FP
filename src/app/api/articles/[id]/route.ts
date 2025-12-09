import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { unlink } from 'fs/promises';
import path from 'path';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const articleId = parseInt(params.id, 10);

  if (isNaN(articleId)) {
    return NextResponse.json({ success: false, error: 'Invalid article ID' }, { status: 400 });
  }

  try {
    // First, find the article to get its PDF path
    const article = await prisma.article.findUnique({
      where: { id: articleId },
    });

    if (!article) {
      return NextResponse.json({ success: false, error: 'Article not found' }, { status: 404 });
    }

    // If a PDF path exists, delete the associated file
    if (article.pdfPath) {
      const filePath = path.join(process.cwd(), 'public', article.pdfPath);
      try {
        await unlink(filePath);
      } catch (fileError: any) {
        // Log if the file doesn't exist, but don't block deletion of the DB record
        if (fileError.code !== 'ENOENT') {
          console.error(`Failed to delete file: ${filePath}`, fileError);
        }
      }
    }

    // Then, delete the article record from the database
    await prisma.article.delete({
      where: { id: articleId },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Failed to delete article:', error);
    return NextResponse.json({ success: false, error: 'Server error during deletion' }, { status: 500 });
  }
}