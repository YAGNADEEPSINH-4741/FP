import React from 'react';
import { cn } from '@/lib/utils';
import { type NewsArticleWithBlocks } from '@/types'; // We'll create this type next
import { Calendar } from 'lucide-react';

// A type that includes the topic blocks
export type ArticleWithBlocks = {
  id: number;
  title: string;
  createdAt: Date;
  pdfLayout?: string; // Make these optional to match schema
  pdfBorder?: string; // Make these optional to match schema
  topicBlocks: {
    title: string;
    description: string;
    imageDataUrl: string | null;
    imagePlacement?: string; // Make optional
    imageSize?: string;      // Make optional
  }[];
}

interface FullPublicationViewerProps {
    article: ArticleWithBlocks;
}

// Note: We are using a different prop name here for clarity
const FullPublicationViewer = React.forwardRef<HTMLDivElement, FullPublicationViewerProps>(({ article }, ref) => {
    if (!article) return null;

    const layout = article.pdfLayout || 'classic';
    const border = article.pdfBorder || 'simple';

    return (
        <div ref={ref} className={cn( "bg-white text-black", { 'p-8 border-2 border-black': border === 'simple', 'p-6 border-8 border-double border-gray-700': border === 'ornate', 'p-12': border === 'none' } )} style={{ width: '210mm', margin: 'auto' }}>
            <article>
                <header className={cn( "mb-12", { 'text-center': layout === 'classic', 'text-left border-b-2 border-black pb-4': layout === 'modern', 'text-center py-4': layout === 'minimalist' } )}>
                    <h1 className={cn( "font-extrabold break-words", { 'font-serif text-5xl md:text-7xl text-[#2E3192] mb-4': layout === 'classic', 'font-sans text-6xl text-black mb-2': layout === 'modern', 'font-mono text-4xl text-gray-800 tracking-widest uppercase': layout === 'minimalist' } )}>{article.title}</h1>
                    <div className={cn( "flex items-center gap-2", { 'justify-center text-gray-500': layout === 'classic', 'justify-start text-gray-600': layout === 'modern', 'justify-center text-sm text-gray-500': layout === 'minimalist' } )}>
                        <Calendar className="h-5 w-5" />
                        <time dateTime={new Date(article.createdAt).toISOString()}> {new Date(article.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })} </time>
                    </div>
                </header>
                {layout === 'classic' && <hr className="my-8 border-gray-400" />}
                <main>
                    {article.topicBlocks.map((block, index) => (
                        <div key={index}>
                            <div className="w-full py-8 text-left flow-root">
                                <h2 className={cn( "font-bold mb-4", { 'font-serif text-3xl text-[#2E3192]': layout === 'classic', 'font-sans text-4xl text-black': layout === 'modern', 'font-mono text-2xl text-gray-800 uppercase': layout === 'minimalist' } )}>{block.title}</h2>
                                {block.imageDataUrl && !block.imageDataUrl.startsWith('PDF_VIEWER::') && ( <div className={cn("relative mb-4", { 'float-left mr-4': block.imagePlacement === 'left', 'float-right ml-4': block.imagePlacement === 'right' }, { 'w-1/4': block.imageSize === 'small', 'w-1/3': block.imageSize === 'medium', 'w-1/2': block.imageSize === 'large' } )}> <img src={block.imageDataUrl} alt={block.title} className="rounded-lg object-cover shadow-md w-full h-auto" /> </div> )}
                                <p className={cn( "whitespace-pre-wrap leading-relaxed", { 'text-lg text-gray-800 font-serif': layout === 'classic', 'text-base text-gray-700 font-sans': layout === 'modern', 'text-sm text-gray-600 font-mono': layout === 'minimalist' } )}>{block.description}</p>
                            </div>
                            {index < article.topicBlocks.length - 1 && <hr className={cn("my-8", { 'border-gray-300': layout !== 'modern', 'border-gray-200 border-dashed': layout === 'modern'})} />}
                        </div>
                    ))}
                </main>
            </article>
        </div>
    );
});
FullPublicationViewer.displayName = 'FullPublicationViewer';

export default FullPublicationViewer;