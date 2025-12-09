
import Link from 'next/link';
import { type NewsArticle } from '@/types';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Calendar, FileText, ImageIcon } from 'lucide-react';
import Image from 'next/image';

interface NewsCardProps {
    article: NewsArticle;
}

export function NewsCard({ article }: NewsCardProps) {
  
  const firstImage = article.topicBlocks.find(b => b.imageDataUrl)?.imageDataUrl;
  const description = article.topicBlocks.map(b => b.title).join(' | ');

  const cardContent = () => {
    switch (article.layout) {
        case '2-col':
            return (
                <div className="grid grid-cols-2 gap-4 h-full">
                     <div className="relative w-full h-full min-h-[150px] rounded-l-lg overflow-hidden bg-muted flex items-center justify-center">
                        {firstImage ? (
                            <Image src={firstImage} alt={article.title} layout="fill" objectFit="cover" className="rounded-l-lg" />
                        ) : (
                            <ImageIcon className="h-12 w-12 text-muted-foreground/50" data-ai-hint="news article" />
                        )}
                    </div>
                    <div className="flex flex-col">
                        <CardHeader>
                            <CardTitle className="font-headline text-lg text-primary">{article.title}</CardTitle>
                        </CardHeader>
                        <CardContent className="flex-grow">
                             <p className="text-muted-foreground text-sm line-clamp-4 font-body leading-relaxed">{description}</p>
                        </CardContent>
                    </div>
                </div>
            );
        case '3-col':
            return (
                 <div className="flex flex-col h-full">
                    <div className="relative w-full aspect-[16/9] rounded-t-lg overflow-hidden bg-muted flex items-center justify-center">
                        {firstImage ? (
                            <Image src={firstImage} alt={article.title} layout="fill" objectFit="cover" className="rounded-t-lg" />
                        ) : (
                            <ImageIcon className="h-12 w-12 text-muted-foreground/50" data-ai-hint="news article" />
                        )}
                    </div>
                     <CardHeader className="flex-shrink-0">
                        <CardTitle className="font-headline text-base text-primary truncate">{article.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-grow">
                        <p className="text-muted-foreground text-xs line-clamp-2 font-body leading-relaxed">{description}</p>
                    </CardContent>
                </div>
            )
        case '1-col':
        default:
            return (
                <div className="flex flex-col h-full">
                    <div className="relative w-full aspect-[16/9] rounded-t-lg overflow-hidden bg-muted flex items-center justify-center">
                        {firstImage ? (
                            <Image src={firstImage} alt={article.title} layout="fill" objectFit="cover" className="rounded-t-lg" />
                        ) : (
                            <ImageIcon className="h-12 w-12 text-muted-foreground/50" data-ai-hint="news article" />
                        )}
                    </div>
                    <CardHeader>
                        <CardTitle className="font-headline text-2xl text-primary">{article.title}</CardTitle>
                        <CardDescription className="flex items-center gap-2 pt-2 text-sm">
                            <Calendar className="h-4 w-4" />
                            <span>{new Date(article.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow">
                        <p className="text-muted-foreground line-clamp-3 font-body leading-relaxed">{description}</p>
                    </CardContent>
                </div>
            )
    }
  }


  return (
    <Link href={`/publication/${article.id}`} className="flex h-full">
        <Card className="flex flex-col h-full w-full transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1 bg-card">
            <div className="flex-grow h-full">
                {cardContent()}
            </div>
            <CardFooter className="flex-wrap gap-2 justify-between flex-shrink-0 p-4">
                <Badge variant="secondary">
                    <FileText className="mr-2 h-4 w-4" />
                    {article.topicBlocks.length} Topic{article.topicBlocks.length === 1 ? '' : 's'}
                </Badge>
            </CardFooter>
        </Card>
    </Link>
  );
}
