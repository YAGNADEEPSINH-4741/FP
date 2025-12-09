import ArticleViewer from '@/components/article-viewer';
import prisma from '@/lib/prisma';
import Link from 'next/link';

async function getArticle(id: number) {
  try {
    const article = await prisma.article.findUnique({
      where: { id },
      include: {
        // This is crucial: we are fetching the article AND all its related topic blocks
        topicBlocks: true,
      },
    });
    return article;
  } catch (error) {
    console.error("Failed to fetch article:", error);
    return null;
  }
}

export default async function ArticlePage({ params }: { params: { id: string } }) {
  const articleId = parseInt(params.id, 10);
  
  if (isNaN(articleId)) {
    // Handle cases where the ID is not a number
    return <p>Invalid article ID.</p>;
  }

  const article = await getArticle(articleId);

  if (!article) {
    return (
      <div className="text-center py-20">
        <h1 className="text-2xl font-bold">Article Not Found</h1>
        <p className="text-muted-foreground">The article you are looking for does not exist.</p>
        <Link href="/" className="text-red-600 hover:underline mt-4 inline-block">
          &larr; Back to News Feed
        </Link>
      </div>
    );
  }

  return <ArticleViewer article={article} />;
}