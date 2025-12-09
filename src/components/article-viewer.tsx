"use client";

import { useState } from 'react';
import { Article, TopicBlock } from '@prisma/client';
import Image from 'next/image';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import PaginationNav from './pagination-nav';

type ArticleWithBlocks = Article & {
  topicBlocks: TopicBlock[];
};

interface ArticleViewerProps {
  article: ArticleWithBlocks;
}

export default function ArticleViewer({ article }: ArticleViewerProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = article.topicBlocks.length;
  const currentBlock = article.topicBlocks[currentPage - 1];

  if (!currentBlock) {
    return <p className="text-center text-red-500">Error: Content block not found.</p>;
  }

  // *** NEW: Check if this is a special PDF viewer block ***
  const isPdfViewer = currentBlock.imageDataUrl?.startsWith('PDF_VIEWER::');
  const pdfUrl = isPdfViewer ? currentBlock.imageDataUrl?.split('::')[1] : null;

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8">
      <Card className="overflow-hidden">
        {/* We only show the header if it's NOT a PDF viewer */}
        {!isPdfViewer && (
          <CardHeader>
            <p className="text-sm text-muted-foreground">Page {currentPage} of {totalPages}</p>
            <CardTitle className="text-3xl md:text-4xl font-headline text-primary">
              {currentBlock.title}
            </CardTitle>
          </CardHeader>
        )}
        <CardContent className="space-y-6">
          {isPdfViewer && pdfUrl ? (
            // If it's a PDF, embed it directly
            <div className="w-full aspect-[8.5/11] bg-gray-100">
              <iframe
                src={pdfUrl}
                title={article.title}
                className="w-full h-full border-none"
              />
            </div>
          ) : (
            // Otherwise, display the topic block content as before
            <>
              {currentBlock.imageDataUrl && (
                <div className="relative w-full aspect-video rounded-md overflow-hidden">
                  <Image
                    src={currentBlock.imageDataUrl}
                    alt={currentBlock.title}
                    layout="fill"
                    objectFit="cover"
                  />
                </div>
              )}
              <div
                className="prose prose-lg max-w-none text-muted-foreground whitespace-pre-wrap"
              >
                {currentBlock.description}
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <div className="mt-8">
        <PaginationNav
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
}