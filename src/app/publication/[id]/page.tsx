
"use client";

import { useParams } from 'next/navigation';
import { useNews } from '@/hooks/use-news';
import { type TopicBlock } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { Newspaper, Calendar, ArrowLeft, ImageIcon } from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

const TopicBlockDisplay = ({ block }: { block: TopicBlock }) => {
    const { title, description, imageDataUrl, imagePlacement, imageSize } = block;

    const sizeClasses = {
        small: 'w-1/4',
        medium: 'w-1/3',
        large: 'w-1/2',
    };

    return (
        <div className="w-full py-8 text-left flow-root">
            <h2 className="font-headline text-3xl font-bold mb-4 text-primary">{title}</h2>
            
            {imageDataUrl ? (
                <div className={cn(
                    "relative mb-4 shape-outside-rectangle",
                    sizeClasses[imageSize],
                    {
                        'float-left mr-4': imagePlacement === 'left',
                        'float-right ml-4': imagePlacement === 'right',
                    }
                )}>
                    <Image 
                        src={imageDataUrl} 
                        alt={title} 
                        width={400} 
                        height={300}
                        className="rounded-lg object-cover shadow-md w-full h-auto" 
                    />
                </div>
            ) : (
                 <div className={cn(
                    "relative mb-4 bg-muted rounded-lg flex items-center justify-center",
                    sizeClasses[imageSize],
                    {
                        'float-left mr-4': imagePlacement === 'left',
                        'float-right ml-4': imagePlacement === 'right',
                    }
                )}>
                    <ImageIcon className="h-24 w-24 text-muted-foreground/30" data-ai-hint="news article" />
                 </div>
            )}
            <p className="text-lg text-foreground/80 whitespace-pre-wrap leading-relaxed">{description}</p>
        </div>
    );
};


export default function PublicationPage() {
    const params = useParams();
    const { id } = params;
    const { articles, loading } = useNews();
    
    // Ensure we are working with the correct type for id
    const articleId = Array.isArray(id) ? id[0] : id;
    const article = articles.find(a => a.id === articleId);

    if (loading) {
        return (
            <div className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
                <Skeleton className="h-12 w-1/2 mb-4" />
                <Skeleton className="h-6 w-1/4 mb-8" />
                <div className="space-y-12">
                    <Skeleton className="h-64 w-full" />
                    <Skeleton className="h-48 w-full" />
                </div>
            </div>
        );
    }

    if (!article) {
        return (
            <div className="text-center py-20">
                <Newspaper className="mx-auto h-16 w-16 text-destructive" />
                <h2 className="mt-6 text-3xl font-headline font-bold">Publication Not Found</h2>
                <p className="text-muted-foreground mt-2">The article you are looking for does not exist.</p>
                 <Button asChild variant="outline" className="mt-6">
                    <Link href="/">
                        <ArrowLeft className="mr-2" />
                        Back to News Feed
                    </Link>
                </Button>
            </div>
        );
    }

    return (
        <article className="max-w-5xl mx-auto p-4 sm:p-6 lg:p-8 animate-in fade-in-0 duration-500">
             <Button asChild variant="outline" className="mb-8">
                <Link href="/">
                    <ArrowLeft className="mr-2" />
                    Back to News Feed
                </Link>
            </Button>
            <header className="text-center mb-12">
                <h1 className="font-headline text-5xl md:text-7xl font-extrabold text-primary mb-4 break-words">{article.title}</h1>
                <div className="flex items-center justify-center gap-2 text-muted-foreground">
                    <Calendar className="h-5 w-5" />
                    <time dateTime={new Date(article.createdAt).toISOString()}>
                        {new Date(article.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </time>
                </div>
            </header>

            <Separator className="my-8" />

            <main>
                {article.topicBlocks.map((block, index) => (
                    <div key={index}>
                        <TopicBlockDisplay block={block} />
                        {index < article.topicBlocks.length - 1 && <Separator className="my-8" />}
                    </div>
                ))}
            </main>
        </article>
    );
}
