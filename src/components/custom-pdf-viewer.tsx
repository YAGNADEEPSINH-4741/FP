"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { type PDFDocumentProxy } from 'pdfjs-dist';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Loader2, ZoomIn, ZoomOut, ChevronLeft, ChevronRight } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

// Set up the worker to avoid issues with Next.js bundling
pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

interface CustomPdfViewerProps {
  pdfPath: string;
  layout?: string | null;
  borderStyle?: string | null;
}

export default function CustomPdfViewer({ pdfPath, layout = 'classic', borderStyle = 'simple' }: CustomPdfViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { toast } = useToast();
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [scale, setScale] = useState(1.5);
  const [isLoading, setIsLoading] = useState(true);
  const [isRendering, setIsRendering] = useState(false);

  // Memoize the renderPage function to prevent re-creation on every render
  const renderPage = useCallback(async (pageNumber: number) => {
    if (!pdf) return;

    setIsRendering(true);
    try {
      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale });
      const canvas = canvasRef.current;
      if (!canvas) return;

      const context = canvas.getContext('2d');
      if (!context) return;
      
      canvas.height = viewport.height;
      canvas.width = viewport.width;

      const renderContext = {
        canvasContext: context,
        viewport: viewport,
      };
      await page.render(renderContext).promise;
    } catch (error) {
      console.error("Failed to render page:", error);
      toast({
        title: "Error Rendering PDF",
        description: "Could not display the selected page.",
        variant: "destructive",
      });
    } finally {
      setIsRendering(false);
    }
  }, [pdf, scale, toast]);

  // Effect to load the PDF document
  useEffect(() => {
    const loadPdf = async () => {
      setIsLoading(true);
      try {
        const loadingTask = pdfjsLib.getDocument(pdfPath);
        const pdfDocument = await loadingTask.promise;
        setPdf(pdfDocument);
        setTotalPages(pdfDocument.numPages);
      } catch (error) {
        console.error("Failed to load PDF:", error);
        toast({
          title: "Error Loading PDF",
          description: "The document could not be loaded.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };
    loadPdf();
  }, [pdfPath, toast]);

  // Effect to render a page whenever the page number or scale changes
  useEffect(() => {
    if (pdf) {
      renderPage(currentPage);
    }
  }, [pdf, currentPage, renderPage]);

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  const handleZoomIn = () => setScale(prev => Math.min(prev + 0.2, 3)); // Max zoom 3x
  const handleZoomOut = () => setScale(prev => Math.max(prev - 0.2, 0.5)); // Min zoom 0.5x

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Loading Document...</p>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'bg-white text-black mx-auto my-12 p-4 sm:p-6 md:p-8',
        {
          'border-2 border-black': borderStyle === 'simple',
          'border-8 border-double border-gray-700': borderStyle === 'ornate',
          'border-none': borderStyle === 'none',
        }
      )}
    >
      {/* --- Viewer Controls --- */}
      <div className="flex items-center justify-center gap-2 sm:gap-4 p-4 bg-gray-100 rounded-t-lg border-b">
        <Button onClick={handlePrevPage} disabled={currentPage <= 1} variant="outline" size="icon" aria-label="Previous Page">
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <span className="text-sm font-medium text-gray-700">
          Page {currentPage} of {totalPages}
        </span>
        <Button onClick={handleNextPage} disabled={currentPage >= totalPages} variant="outline" size="icon" aria-label="Next Page">
          <ChevronRight className="h-5 w-5" />
        </Button>
        <div className="w-px h-6 bg-gray-300 mx-2"></div>
        <Button onClick={handleZoomOut} disabled={scale <= 0.5} variant="outline" size="icon" aria-label="Zoom Out">
          <ZoomOut className="h-5 w-5" />
        </Button>
        <Button onClick={handleZoomIn} disabled={scale >= 3} variant="outline" size="icon" aria-label="Zoom In">
          <ZoomIn className="h-5 w-5" />
        </Button>
      </div>

      {/* --- PDF Canvas --- */}
      <div className="w-full overflow-x-auto bg-gray-50 p-4 rounded-b-lg relative">
        {isRendering && (
            <div className="absolute inset-0 bg-white/70 flex items-center justify-center z-10">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
        )}
        <canvas ref={canvasRef} className="mx-auto shadow-lg" />
      </div>
    </div>
  );
}
