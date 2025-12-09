import { NextRequest, NextResponse } from 'next/server';
import { writeFile } from 'fs/promises';
import path from 'path';
import prisma from '@/lib/prisma';
import { mkdir } from 'fs/promises';

export async function POST(request: NextRequest) {
  const data = await request.formData();
  const file: File | null = data.get('file') as unknown as File;
  const title: string | null = data.get('title') as string;
  const topicBlocksStr: string | null = data.get('topicBlocks') as string;
  
  // *** NEW: Get the style values from the form data ***
  const layout: string | null = data.get('layout') as string;
  const borderStyle: string | null = data.get('borderStyle') as string;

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

    let article;

    if (topicBlocksStr) {
      // This is for the AI Composer workflow
      const topicBlocks = JSON.parse(topicBlocksStr);
      article = await prisma.article.create({
        data: {
          title: title,
          pdfPath: relativePath,
          // *** NEW: Save the styles to the database ***
          layout: layout || 'default',
          borderStyle: borderStyle || 'simple',
          topicBlocks: {
            create: topicBlocks.map((block: any) => ({
              title: block.title,
              description: block.description,
              imageDataUrl: block.imageDataUrl,
            })),
          },
        },
      });
    } else {
      // This is for the simple "Upload PDF" workflow
      article = await prisma.article.create({
        data: {
          title: title,
          pdfPath: relativePath,
          // Use default styles for simple uploads, as they don't have selectors
          layout: 'default',
          borderStyle: 'simple',
          // Create a single, special topic block to act as a container
          topicBlocks: {
            create: {
              title: title, // Use the article title
              description: "This is a PDF document.", // Placeholder description
              // We'll use the pdfPath to identify this as a full PDF view
              imageDataUrl: `PDF_VIEWER::${relativePath}` 
            },
          },
        },
      });
    }

    return NextResponse.json({ success: true, article });
  } catch (error) {
    console.error('Upload failed:', error);
    return NextResponse.json({ success: false, error: 'File upload failed' }, { status: 500 });
  }
}