import { NextRequest, NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import path from 'path';
import prisma from '@/lib/prisma';
import { mkdir } from 'fs/promises';

export async function POST(request: NextRequest) {
  const data = await request.formData();
  const file: File | null = data.get('file') as unknown as File;
  const title: string | null = data.get('title') as string;

  if (!file || !title) {
    return NextResponse.json({ success: false, error: 'Missing file or title' }, { status: 400 });
  }

  try {
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const uploadsDir = path.join(process.cwd(), 'public/uploads');
    await mkdir(uploadsDir, { recursive: true });

    const filename = `${Date.now()}-${file.name.replace(/\s/g, '_')}`;
    const pdfPath = path.join(uploadsDir, filename);

    await writeFile(pdfPath, buffer);

    const relativePath = `/uploads/${filename}`;

    // Reverted: No longer saves imageUrl or cardLayout
    const article = await prisma.article.create({
      data: {
        title: title,
        pdfPath: relativePath,
      },
    });

    return NextResponse.json({ success: true, article });
  } catch (error) {
    console.error('Upload failed:', error);
    return NextResponse.json({ success: false, error: 'File upload failed' }, { status: 500 });
  }
}