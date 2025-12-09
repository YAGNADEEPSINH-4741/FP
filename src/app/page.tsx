import NewsFeed from '@/components/news-feed';
import PaginationNav from '@/components/pagination-nav';
import prisma from '@/lib/prisma';
import { Article } from '@prisma/client';

const ARTICLES_PER_PAGE = 6;

// A more detailed type to ensure all necessary data is passed down
export type ArticleWithStylesAndTopicBlocks = Article & {
  topicBlocks: { imageDataUrl?: string | null }[];
};

async function getPagedArticles(page: number): Promise<{ articles: ArticleWithStylesAndTopicBlocks[], totalPages: number }> {
  try {
    const skip = (page - 1) * ARTICLES_PER_PAGE;
    const totalArticles = await prisma.article.count();
    const totalPages = Math.ceil(totalArticles / ARTICLES_PER_PAGE);

    const articles = await prisma.article.findMany({
      skip: skip,
      take: ARTICLES_PER_PAGE,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        createdAt: true,
        pdfPath: true,
        // *** THE FIX IS HERE: Explicitly select the style fields ***
        layout: true,
        borderStyle: true,
        topicBlocks: {
          select: { imageDataUrl: true },
          take: 1,
        },
      },
    });

    return { articles: articles as ArticleWithStylesAndTopicBlocks[], totalPages };
  } catch (error) {
    console.error("Failed to fetch articles:", error);
    return { articles: [], totalPages: 0 };
  }
}

export default async function Home({ searchParams }: { searchParams?: { page?: string } }) {
  const currentPage = Number(searchParams?.page) || 1;
  const { articles, totalPages } = await getPagedArticles(currentPage);
  
  return (
    <div className="space-y-8">
      <NewsFeed articles={articles} />
      {totalPages > 1 && <PaginationNav currentPage={currentPage} totalPages={totalPages} />}
    </div>
  );
}