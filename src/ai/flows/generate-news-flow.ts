'use server';
/**
 * @fileOverview A news article generation AI agent.
 *
 * - generateNewsArticle - A function that handles the news article generation process.
 * - GenerateNewsArticleInput - The input type for the generateNewsArticle function.
 * - GenerateNewsArticleOutput - The return type for the generateNewsArticle function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateNewsArticleInputSchema = z.object({
  topic: z.string().describe('The topic for the news article.'),
});
export type GenerateNewsArticleInput = z.infer<typeof GenerateNewsArticleInputSchema>;

const GenerateNewsArticleOutputSchema = z.object({
  title: z.string().describe('The headline for the news article.'),
  description: z.string().describe('The body of the news article, should be at least 3-4 paragraphs long.'),
});
export type GenerateNewsArticleOutput = z.infer<typeof GenerateNewsArticleOutputSchema>;

export async function generateNewsArticle(input: GenerateNewsArticleInput): Promise<GenerateNewsArticleOutput> {
  return generateNewsArticleFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateNewsArticlePrompt',
  input: {schema: GenerateNewsArticleInputSchema},
  output: {schema: GenerateNewsArticleOutputSchema},
  prompt: `You are an expert journalist. Write a compelling, well-structured news article about the following topic. 
  
  The article should have a clear, concise headline and a body that is at least three paragraphs long.
  
  Topic: {{{topic}}}`,
});

const generateNewsArticleFlow = ai.defineFlow(
  {
    name: 'generateNewsArticleFlow',
    inputSchema: GenerateNewsArticleInputSchema,
    outputSchema: GenerateNewsArticleOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
