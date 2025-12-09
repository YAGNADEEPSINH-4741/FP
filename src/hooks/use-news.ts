
"use client";

import { useState, useEffect, useCallback } from 'react';
import { type NewsArticle } from '@/types';

const STORAGE_KEY = 'newsflash-articles';

export function useNews() {
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    let items: string | null = null;
    try {
      items = window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
       console.error("Could not access local storage", error);
    }

    if (items) {
      setArticles(JSON.parse(items));
    }
    setLoading(false);
  }, []);
  
  const updateLocalStorage = (updatedArticles: NewsArticle[]) => {
    try {
      // Create a deep copy to avoid mutating the original state
      const articlesToStore = JSON.parse(JSON.stringify(updatedArticles));
      
      // Remove imageDataUrl from all topic blocks before storing
      articlesToStore.forEach((article: NewsArticle) => {
        article.topicBlocks.forEach(block => {
          delete block.imageDataUrl;
        });
      });
      
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(articlesToStore));
    } catch (error) {
      console.error("Failed to save news articles to localStorage", error);
      // Optionally, inform the user that storage failed
      toast({ 
        variant: 'destructive', 
        title: 'Could not save article', 
        description: 'Your browser storage might be full or blocked.' 
      });
    }
  };

  const addArticle = useCallback((newArticle: NewsArticle) => {
    setArticles(prevArticles => {
      // The state will hold the full article with images for the current session
      const updatedArticles = [newArticle, ...prevArticles];
      // But we persist a version without the heavy image data
      updateLocalStorage(updatedArticles);
      return updatedArticles;
    });
  }, []);

  const removeArticle = useCallback((articleId: string) => {
    setArticles(prevArticles => {
      const updatedArticles = prevArticles.filter(article => article.id !== articleId);
      updateLocalStorage(updatedArticles);
      return updatedArticles;
    });
  }, []);


  return { articles, loading, addArticle, removeArticle };
}
