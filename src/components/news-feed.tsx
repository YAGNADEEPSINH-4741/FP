"use client";

import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { FileText, Newspaper } from 'lucide-react';
import { Article } from '@prisma/client';
import Link from 'next/link';

interface NewsFeedProps {
  articles: Article[];
}

export default function NewsFeed({ articles }: NewsFeedProps) {
  // Loading state skeleton
  if (!articles) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="flex flex-col space-y-3 p-4 border rounded-lg bg-card">
            <Skeleton className="h-40 w-full" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
            <Skeleton className="h-10 w-full mt-4" />
          </div>
        ))}
      </div>
    );
  }

  // Empty state when no articles are in the database
  if (articles.length === 0) {
    return (
      <div className="text-center py-20 bg-card/50 rounded-lg border border-dashed">
        <Newspaper className="mx-auto h-12 w-12 text-muted-foreground" />
        <h2 className="mt-6 text-2xl font-headline font-semibold">No News Published Yet</h2>
        <p className="text-muted-foreground mt-2">Go to the admin panel to publish the first article!</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in fade-in-0 duration-500">
      {articles.map((article) => (
          <div key={article.id} className="col-span-1">
             {/* This is the corrected link. It now points to your new article viewer page. */}
             <Link href={`/article/${article.id}`} className="flex h-full">
                <Card className="flex flex-col h-full w-full transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1 bg-card">
                    <CardHeader>
                        <CardTitle className="font-headline text-xl text-primary flex items-start gap-3">
                            <FileText className="h-8 w-8 text-primary/50 flex-shrink-0 mt-1" />
                            <span>{article.title}</span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="flex-grow">
                        <p className="text-sm text-muted-foreground">
                            Click to open the interactive article viewer.
                        </p>
                    </CardContent>
                    <CardFooter>
                         <p className="text-xs text-muted-foreground">
                            Uploaded on {new Date(article.createdAt).toLocaleDateString()}
                        </p>
                    </CardFooter>
                </Card>
            </Link>
          </div>
        )
      )}
    </div>
  );
}