"use client";

import React, { useState, useRef, useEffect } from 'react';
import { useForm, useFieldArray, useWatch, Control } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useToast } from '@/hooks/use-toast';
import { type NewsArticle, type TopicBlock } from '@/types';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { generateNewsArticle } from '@/ai/flows/generate-news-flow';
import { generateImage } from '@/ai/flows/generate-image-flow';
import { useRouter } from 'next/navigation';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Label } from "@/components/ui/label";
import { Textarea } from '@/components/ui/textarea';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Newspaper, KeyRound, LogIn, Trash2, Wand2, Plus, X, Upload, Sparkles, AlignLeft, AlignRight, Ruler, Calendar, Download, PanelTop, Columns, LayoutGrid, FileText, ImageIcon, UploadCloud, Brush, Frame, Square, Mail } from 'lucide-react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Article } from '@prisma/client';

const ADMIN_PASSWORD = "admin123";

const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbz3gRF_8Fp_KOttZIqWNBaKI1wxW7pAAmqPriyILKhlqLgRsx453go47qo3rNHSGqdekg/exec";

const topicBlockSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters."),
  description: z.string().min(10, "Description must be at least 10 characters."),
  imageDataUrl: z.string().optional(),
  imagePlacement: z.enum(['left', 'right']).default('left'),
  imageSize: z.enum(['small', 'medium', 'large']).default('medium'),
});

// *** UPDATED SCHEMA ***
const formSchema = z.object({
  publicationTitle: z.string().min(5, { message: "Publication title must be at least 5 characters long." }).max(100),
  topicBlocks: z.array(topicBlockSchema).min(1, "You must have at least one topic."),
  pdfLayout: z.enum(['classic', 'modern', 'minimalist']).default('classic'),
  pdfBorder: z.enum(['none', 'simple', 'ornate']).default('simple'),
  layout: z.enum(['default', 'image-left', 'image-right']).default('default'),
  borderStyle: z.enum(['simple', 'ornate', 'none']).default('simple'),
});

type FormValues = z.infer<typeof formSchema>;


const TopicBlockPreview = ({ control, index }: { control: Control<FormValues>; index: number;}) => {
    const watchedBlock = useWatch({ control, name: `topicBlocks.${index}` });
    const {imageDataUrl, title, description, imagePlacement, imageSize } = watchedBlock;
    const sizeClasses = { small: 'w-1/4', medium: 'w-1/3', large: 'w-1/2' };
    return (
        <Card className="mt-4 p-4 border-2 border-dashed rounded-lg overflow-auto">
             <div className="relative w-full min-h-[24rem] bg-muted/20 p-4 flow-root">
                {imageDataUrl ? (
                    <div className={cn("relative mb-2 shape-outside-rectangle", sizeClasses[imageSize], { 'float-left mr-4': imagePlacement === 'left', 'float-right ml-4': imagePlacement === 'right' })}>
                        <Image src={imageDataUrl} alt="Preview" width={200} height={150} className="rounded-md object-cover w-full h-auto" />
                    </div>
                ): (
                    <div className={cn("relative mb-2 bg-muted rounded-lg flex items-center justify-center aspect-video", sizeClasses[imageSize], { 'float-left mr-4': imagePlacement === 'left', 'float-right ml-4': imagePlacement === 'right' })}>
                        <ImageIcon className="h-12 w-12 text-muted-foreground/30" data-ai-hint="news article"/>
                    </div>
                )}
                <h4 className="font-headline text-lg font-bold mb-2 break-words">{title || "Topic Preview"}</h4>
                <p className="text-sm text-muted-foreground whitespace-pre-wrap">{description || "Your description will appear here."}</p>
            </div>
        </Card>
    )
};

const NewsCardPreview = ({ control }: { control: Control<FormValues> }) => {
    const formValues = useWatch({ control });
    const { publicationTitle, topicBlocks, layout } = formValues;
    const firstImage = topicBlocks?.find(b => b.imageDataUrl)?.imageDataUrl;
    const description = topicBlocks?.map(b => b.title).join(' | ');

    return (
        <div className={cn("mx-auto", { "max-w-full": layout === 'default', "max-w-2xl": layout === 'image-left' || layout === 'image-right' })}>
            <Card className={cn("flex w-full shadow-lg bg-card", {
                "flex-col": layout === 'default',
                "flex-row": layout === 'image-left' || layout === 'image-right',
            })}>
                {firstImage && (
                    <div className={cn("relative bg-muted", {
                        "w-full aspect-video": layout === 'default',
                        "w-1/3": layout === 'image-left' || layout === 'image-right',
                        "order-1": layout === 'image-left',
                        "order-2": layout === 'image-right',
                    })}>
                        <Image src={firstImage} alt={publicationTitle || "Article"} layout="fill" objectFit="cover" />
                    </div>
                )}
                <div className={cn("flex flex-col", {
                    "w-2/3": layout === 'image-left' || layout === 'image-right',
                    "order-2": layout === 'image-left',
                    "order-1": layout === 'image-right',
                })}>
                    <CardHeader>
                        <CardTitle className="font-headline text-2xl text-primary">{publicationTitle || "Article Title"}</CardTitle>
                    </CardHeader>
                    <CardContent className="flex-grow">
                        <p className="text-muted-foreground line-clamp-3 font-body leading-relaxed">{description || "Topic summaries will appear here."}</p>
                    </CardContent>
                    <CardFooter className="flex-wrap gap-2 justify-between flex-shrink-0 p-4">
                        <Badge variant="secondary">
                            <FileText className="mr-2 h-4 w-4" />
                            {topicBlocks?.length || 0} Topic{topicBlocks?.length === 1 ? '' : 's'}
                        </Badge>
                    </CardFooter>
                </div>
            </Card>
        </div>
    );
};

const FullPublicationPreview = React.forwardRef<HTMLDivElement, { article: NewsArticle | null }>(({ article }, ref) => {
    if (!article) return null;
    const layout = article.pdfLayout || 'classic';
    const border = article.pdfBorder || 'simple';
    return (
        <div ref={ref} className={cn( "bg-white text-black", { 'p-8 border-2 border-black': border === 'simple', 'p-6 border-8 border-double border-gray-700': border === 'ornate', 'p-12': border === 'none' } )} style={{ width: '210mm' }}>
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
                                {block.imageDataUrl && ( <div className={cn("relative mb-4", { 'float-left mr-4': block.imagePlacement === 'left', 'float-right ml-4': block.imagePlacement === 'right' }, { 'w-1/4': block.imageSize === 'small', 'w-1/3': block.imageSize === 'medium', 'w-1/2': block.imageSize === 'large' } )}> <img src={block.imageDataUrl} alt={block.title} className="rounded-lg object-cover shadow-md w-full h-auto" /> </div> )}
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
FullPublicationPreview.displayName = 'FullPublicationPreview';


export default function AdminPanel() {
  const { toast } = useToast();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [isPublishing, setIsPublishing] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingImageFor, setIsGeneratingImageFor] = useState<number | null>(null);
  const [generationTopic, setGenerationTopic] = useState('');
  const pdfPreviewRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [allArticles, setAllArticles] = useState<Article[]>([]);
  const [isLoadingArticles, setIsLoadingArticles] = useState(true);
  const [uploadIsLoading, setUploadIsLoading] = useState(false);
  const [pdfTitle, setPdfTitle] = useState("");
  const [pdfFile, setPdfFile] = useState<File | null>(null);
  const [articleForPdf, setArticleForPdf] = useState<NewsArticle | null>(null);
  const [isSendingEmail, setIsSendingEmail] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { publicationTitle: '', topicBlocks: [{ title: '', description: '', imagePlacement: 'left', imageSize: 'medium' }], pdfLayout: 'classic', pdfBorder: 'simple', layout: 'default', borderStyle: 'simple' },
  });

  const { fields, append, remove } = useFieldArray({ control: form.control, name: "topicBlocks" });
  
  const fetchArticles = async () => { setIsLoadingArticles(true); try { const response = await fetch('/api/articles'); if(!response.ok) throw new Error("Failed to fetch articles"); const data = await response.json(); setAllArticles(data.articles); } catch (error) { console.error(error); toast({ title: "Error", description: "Could not fetch articles from the database.", variant: "destructive" }); } finally { setIsLoadingArticles(false); } };
  useEffect(() => { if (isAuthenticated) { fetchArticles(); } }, [isAuthenticated]);
  const handlePasswordLogin = () => { if (password === ADMIN_PASSWORD) { setIsAuthenticated(true); setAuthError(''); toast({ title: "Authentication Successful" }); } else { setAuthError("Incorrect password."); } };
  const handlePdfUpload = async (e: React.FormEvent<HTMLFormElement>) => { e.preventDefault(); if (!pdfTitle || !pdfFile) { toast({ title: "Missing Fields", variant: "destructive" }); return; } setUploadIsLoading(true); const formData = new FormData(); formData.append('title', pdfTitle); formData.append('file', pdfFile); try { const response = await fetch('/api/upload', { method: 'POST', body: formData }); if (!response.ok) { throw new Error('Upload failed'); } const result = await response.json(); if (result.success) { toast({ title: "Upload Successful!", description: `Article "${pdfTitle}" has been saved.` }); setPdfTitle(""); setPdfFile(null); const fileInput = document.getElementById('pdf-file') as HTMLInputElement; if(fileInput) fileInput.value = ""; fetchArticles(); router.refresh(); } else { throw new Error(result.error || 'Server error'); } } catch (error) { console.error(error); toast({ title: "Upload Failed", variant: "destructive" }); } finally { setUploadIsLoading(false); } };
  
  useEffect(() => {
    if (articleForPdf) {
      setTimeout(() => {
        generateAndUploadPdf(articleForPdf);
      }, 100);
    }
  }, [articleForPdf]);
  
  const generateAndUploadPdf = async (article: NewsArticle) => {
    const element = pdfPreviewRef.current;
    if (!element) {
        toast({ variant: 'destructive', title: 'Publishing Failed', description: 'Could not find the preview content.' });
        setIsPublishing(false);
        setArticleForPdf(null);
        return;
    }
    try {
        const canvas = await html2canvas(element, { scale: 2, useCORS: true, logging: false });
        const imgData = canvas.toDataURL('image/png');
        
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const imgProps= pdf.getImageProperties(imgData);
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
        
        let heightLeft = pdfHeight;
        let position = 0;

        pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
        heightLeft -= pdf.internal.pageSize.getHeight();

        while (heightLeft >= 0) {
            position = heightLeft - pdfHeight;
            pdf.addPage();
            pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
            heightLeft -= pdf.internal.pageSize.getHeight();
        }

        const pdfBlob = pdf.output('blob');
        const fileName = `${Date.now()}-${article.title.replace(/\s+/g, '-').toLowerCase()}.pdf`;
        const pdfFile = new File([pdfBlob], fileName, { type: 'application/pdf' });
        
        const formData = new FormData();
        formData.append('title', article.title);
        formData.append('file', pdfFile);
        formData.append('topicBlocks', JSON.stringify(article.topicBlocks));
        formData.append('layout', article.layout || 'default');
        formData.append('borderStyle', article.borderStyle || 'simple');

        const response = await fetch('/api/upload', { method: 'POST', body: formData });
        if (!response.ok) { const errorBody = await response.text(); throw new Error(`Upload failed: ${errorBody}`); }
        const result = await response.json();
        if (result.success) {
            toast({ title: 'Publication Successful!', description: 'Your new article has been generated and saved.' });
            form.reset();
            fetchArticles();
            router.refresh();
        } else {
            throw new Error(result.error || 'Server returned an error.');
        }
    } catch (error) {
        console.error("Publishing error:", error);
        toast({ variant: 'destructive', title: 'Publishing Failed', description: (error as Error).message });
    } finally {
        setIsPublishing(false);
        setArticleForPdf(null);
    }
  };

  const onSubmit = (values: FormValues) => {
    setIsPublishing(true);
    const newArticle: NewsArticle = {
      id: new Date().toISOString(),
      title: values.publicationTitle,
      topicBlocks: values.topicBlocks,
      createdAt: Date.now(),
      pdfLayout: values.pdfLayout,
      pdfBorder: values.pdfBorder,
      layout: values.layout,
      borderStyle: values.borderStyle,
    };
    setArticleForPdf(newArticle);
  };
  
  const handleDeleteArticle = async (articleId: number) => { if (!confirm("Are you sure?")) return; try { const response = await fetch(`/api/articles/${articleId}`, { method: 'DELETE' }); if (!response.ok) throw new Error("Failed to delete."); toast({ title: "Article Deleted" }); fetchArticles(); router.refresh(); } catch (error) { console.error(error); toast({ title: "Error", variant: "destructive" }); } };
  const handleGenerateNews = async () => { if (!generationTopic) { toast({ variant: 'destructive', title: 'Topic Required' }); return; } setIsGenerating(true); try { const result = await generateNewsArticle({ topic: generationTopic }); if (result.title && result.description) { const newTopicBlock: TopicBlock = { title: result.title, description: result.description, imagePlacement: 'left', imageSize: 'medium' }; append(newTopicBlock, { shouldFocus: true }); toast({ title: 'AI Topic Added!' }); setGenerationTopic(''); } else { throw new Error("Generated content was incomplete."); } } catch (error: any) { console.error("AI Generation error:", error); const errorMessage = error.message || 'An unknown error occurred.'; if (errorMessage.includes('fetch')) { toast({ variant: 'destructive', title: 'AI Generation Failed' }); } else { toast({ variant: 'destructive', title: 'Generation Failed', description: errorMessage }); } } finally { setIsGenerating(false); } };
  const handleGenerateImage = async (index: number) => { const topicTitle = form.getValues(`topicBlocks.${index}.title`); if (!topicTitle) { toast({ variant: 'destructive', title: 'Topic Title Required' }); return; } setIsGeneratingImageFor(index); try { const result = await generateImage({ prompt: topicTitle }); if (result.imageDataUrl) { form.setValue(`topicBlocks.${index}.imageDataUrl`, result.imageDataUrl); toast({ title: 'Image Generated!' }); } else { throw new Error("AI failed to generate a valid image."); } } catch (error: any) { console.error("AI Image Generation error:", error); const errorMessage = error.message || 'An unknown error occurred.'; if (errorMessage.includes('fetch')) { toast({ variant: 'destructive', title: 'AI Image Generation Failed' }); } else { toast({ variant: 'destructive', title: 'Image Generation Failed', description: errorMessage }); } } finally { setIsGeneratingImageFor(null); } };
  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>, index: number) => { const file = event.target.files?.[0]; if (file) { const reader = new FileReader(); reader.onloadend = () => { form.setValue(`topicBlocks.${index}.imageDataUrl`, reader.result as string); }; reader.readAsDataURL(file); } };
  
  const handleSendEmails = async () => {
    setIsSendingEmail(true);
    toast({ title: "Sending Emails...", description: "This might take a moment." });
    try {
      const response = await fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors', 
        headers: { 'Content-Type': 'application/json', },
        body: JSON.stringify({ action: 'send' }),
      });
      toast({
        title: "Email Request Sent!",
        description: "Your script is now processing the emails.",
      });
    } catch (error) {
      console.error("Email sending error:", error);
      toast({
        variant: 'destructive',
        title: 'Email Sending Failed',
        description: (error as Error).message || 'An unknown error occurred.',
      });
    } finally {
      setIsSendingEmail(false);
    }
  };


  if (!isAuthenticated) {
    return ( <div className="flex items-center justify-center py-12"> <Card className="w-full max-w-md shadow-lg"> <CardHeader> <CardTitle className="font-headline text-3xl text-primary text-center">Admin Access</CardTitle> <CardDescription className="text-center">Enter the password to access the news editor.</CardDescription> </CardHeader> <CardContent> <div className="space-y-4"> <div className="relative"> <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" /> <Input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handlePasswordLogin()} className="pl-10"/> </div> {authError && <p className="text-sm text-destructive text-center">{authError}</p>} <Button onClick={handlePasswordLogin} className="w-full bg-primary hover:bg-primary/90"> <LogIn className="mr-2" /> Sign In </Button> </div> </CardContent> </Card> </div> );
  }

  return (
    <div className="max-w-4xl mx-auto py-8">
      <div className="fixed top-0 left-0 -z-[1] opacity-0 pointer-events-none" aria-hidden="true">
        <FullPublicationPreview ref={pdfPreviewRef} article={articleForPdf} />
      </div>

      <Tabs defaultValue="ai-composer" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="ai-composer">AI Composer</TabsTrigger>
          <TabsTrigger value="upload-pdf">Upload PDF</TabsTrigger>
        </TabsList>
        
        <TabsContent value="ai-composer" className="space-y-8 mt-6">
            <Card className="shadow-lg">
                <CardHeader> <CardTitle className="font-headline text-3xl text-primary">Generate Topic with AI</CardTitle> <CardDescription>Enter a topic and let AI write a new section for your publication.</CardDescription> </CardHeader>
                <CardContent> <div className="flex flex-col sm:flex-row gap-4"> <Input placeholder="e.g., 'The future of renewable energy'" value={generationTopic} onChange={(e) => setGenerationTopic(e.target.value)} disabled={isGenerating} className="flex-grow" /> <Button onClick={handleGenerateNews} disabled={isGenerating || !generationTopic} className="w-full sm:w-auto bg-accent hover:bg-accent/90"> {isGenerating ? <Loader2 className="mr-2 animate-spin" /> : <Wand2 className="mr-2" />} {isGenerating ? 'Generating...' : 'Add AI Topic'} </Button> </div> </CardContent>
            </Card>

            <Card className="shadow-lg">
              <CardHeader> <CardTitle className="font-headline text-3xl text-primary">Publication Composer</CardTitle> <CardDescription>Compose your newspaper by adding and arranging topic blocks.</CardDescription> </CardHeader>
              <CardContent>
                  <Form {...form}>
                      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
                          <FormField control={form.control} name="publicationTitle" render={({ field }) => ( <FormItem> <FormLabel className="text-lg font-semibold">Publication Title</FormLabel> <FormControl><Input placeholder="e.g., The Daily Chronicle - Morning Edition" {...field} /></FormControl> <FormMessage /> </FormItem> )} />
                           
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <FormField control={form.control} name="pdfLayout" render={({ field }) => ( 
                                <FormItem className="space-y-3">
                                    <FormLabel className="text-lg font-semibold flex items-center gap-2"><Brush /> PDF Layout Style</FormLabel>
                                    <FormControl>
                                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="grid grid-cols-1 gap-4">
                                            <Label className={cn("flex flex-col items-center gap-2 cursor-pointer rounded-lg border p-4", field.value === 'classic' && "border-primary ring-2 ring-primary")}>
                                                <FormControl><RadioGroupItem value="classic" className="sr-only" /></FormControl>
                                                <span>Classic</span><span className="text-xs font-normal text-muted-foreground">Serif fonts, centered titles.</span>
                                            </Label>
                                            <Label className={cn("flex flex-col items-center gap-2 cursor-pointer rounded-lg border p-4", field.value === 'modern' && "border-primary ring-2 ring-primary")}>
                                                <FormControl><RadioGroupItem value="modern" className="sr-only" /></FormControl>
                                                <span>Modern</span><span className="text-xs font-normal text-muted-foreground">Sans-serif, bold headings.</span>
                                            </Label>
                                            <Label className={cn("flex flex-col items-center gap-2 cursor-pointer rounded-lg border p-4", field.value === 'minimalist' && "border-primary ring-2 ring-primary")}>
                                                <FormControl><RadioGroupItem value="minimalist" className="sr-only" /></FormControl>
                                                <span>Minimalist</span><span className="text-xs font-normal text-muted-foreground">Monospace, clean and simple.</span>
                                            </Label>
                                        </RadioGroup>
                                    </FormControl>
                                </FormItem> 
                            )}/>
                            <FormField control={form.control} name="pdfBorder" render={({ field }) => ( 
                                <FormItem className="space-y-3">
                                    <FormLabel className="text-lg font-semibold flex items-center gap-2"><Frame /> PDF Border Style</FormLabel>
                                    <FormControl>
                                        <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="grid grid-cols-1 gap-4">
                                            <Label className={cn("flex flex-col items-center gap-2 cursor-pointer rounded-lg border p-4", field.value === 'none' && "border-primary ring-2 ring-primary")}>
                                                <FormControl><RadioGroupItem value="none" className="sr-only" /></FormControl>
                                                <X className="h-5 w-5"/><span>No Border</span>
                                            </Label>
                                            <Label className={cn("flex flex-col items-center gap-2 cursor-pointer rounded-lg border p-4", field.value === 'simple' && "border-primary ring-2 ring-primary")}>
                                                <FormControl><RadioGroupItem value="simple" className="sr-only" /></FormControl>
                                                <Square className="h-5 w-5"/><span>Simple Line</span>
                                            </Label>
                                            <Label className={cn("flex flex-col items-center gap-2 cursor-pointer rounded-lg border p-4", field.value === 'ornate' && "border-primary ring-2 ring-primary")}>
                                                <FormControl><RadioGroupItem value="ornate" className="sr-only" /></FormControl>
                                                <Frame className="h-5 w-5"/><span>Ornate Double</span>
                                            </Label>
                                        </RadioGroup>
                                    </FormControl>
                                </FormItem> 
                            )}/>
                           </div>

                           {/* *** NEW: UI for Homepage Card Styles *** */}
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
                               <FormField control={form.control} name="layout" render={({ field }) => ( 
                                   <FormItem className="space-y-3">
                                       <FormLabel className="text-lg font-semibold flex items-center gap-2"><LayoutGrid /> Homepage Card Layout</FormLabel>
                                       <FormControl>
                                           <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="grid grid-cols-1 gap-4">
                                               <Label className={cn("flex flex-col items-center gap-2 cursor-pointer rounded-lg border p-4", field.value === 'default' && "border-primary ring-2 ring-primary")}>
                                                   <FormControl><RadioGroupItem value="default" className="sr-only" /></FormControl>
                                                   <span>Default (Image Top)</span>
                                               </Label>
                                               <Label className={cn("flex flex-col items-center gap-2 cursor-pointer rounded-lg border p-4", field.value === 'image-left' && "border-primary ring-2 ring-primary")}>
                                                   <FormControl><RadioGroupItem value="image-left" className="sr-only" /></FormControl>
                                                   <span>Image Left</span>
                                               </Label>
                                               <Label className={cn("flex flex-col items-center gap-2 cursor-pointer rounded-lg border p-4", field.value === 'image-right' && "border-primary ring-2 ring-primary")}>
                                                   <FormControl><RadioGroupItem value="image-right" className="sr-only" /></FormControl>
                                                   <span>Image Right</span>
                                               </Label>
                                           </RadioGroup>
                                       </FormControl>
                                   </FormItem> 
                               )}/>
                               <FormField control={form.control} name="borderStyle" render={({ field }) => ( 
                                   <FormItem className="space-y-3">
                                       <FormLabel className="text-lg font-semibold flex items-center gap-2"><Frame /> Homepage Card Border</FormLabel>
                                       <FormControl>
                                           <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="grid grid-cols-1 gap-4">
                                               <Label className={cn("flex flex-col items-center gap-2 cursor-pointer rounded-lg border p-4", field.value === 'simple' && "border-primary ring-2 ring-primary")}>
                                                   <FormControl><RadioGroupItem value="simple" className="sr-only" /></FormControl>
                                                   <Square className="h-5 w-5"/><span>Simple</span>
                                               </Label>
                                               <Label className={cn("flex flex-col items-center gap-2 cursor-pointer rounded-lg border p-4", field.value === 'ornate' && "border-primary ring-2 ring-primary")}>
                                                   <FormControl><RadioGroupItem value="ornate" className="sr-only" /></FormControl>
                                                   <Frame className="h-5 w-5"/><span>Ornate</span>
                                               </Label>
                                               <Label className={cn("flex flex-col items-center gap-2 cursor-pointer rounded-lg border p-4", field.value === 'none' && "border-primary ring-2 ring-primary")}>
                                                   <FormControl><RadioGroupItem value="none" className="sr-only" /></FormControl>
                                                   <X className="h-5 w-5"/><span>None</span>
                                               </Label>
                                           </RadioGroup>
                                       </FormControl>
                                   </FormItem> 
                               )}/>
                           </div>
                           
                           <div className="space-y-2 pt-4"> <FormLabel className="text-lg font-semibold">Live Feed Preview</FormLabel> <Card className="mt-4 p-4 border-2 border-dashed rounded-lg bg-muted/20"><NewsCardPreview control={form.control} /></Card> </div>
                           <Separator />
                           <div className="space-y-6">
                               {fields.map((field, index) => (
                                   <Card key={field.id} className="p-4 bg-card-foreground/5 relative">
                                       <CardHeader className="p-2"><CardTitle className="text-xl">Topic {index + 1}</CardTitle></CardHeader>
                                       <CardContent className="space-y-4 p-2">
                                           <FormField control={form.control} name={`topicBlocks.${index}.title`} render={({ field }) => ( <FormItem><FormLabel>Topic Title</FormLabel><FormControl><Input placeholder="e.g., Market Hits Record High" {...field} /></FormControl><FormMessage /></FormItem> )} />
                                           <FormField control={form.control} name={`topicBlocks.${index}.description`} render={({ field }) => ( <FormItem><FormLabel>Topic Description</FormLabel><FormControl><Textarea placeholder="Write the story for this topic..." rows={5} {...field} /></FormControl><FormMessage /></FormItem> )} />
                                           <div className="space-y-2"> <FormLabel>Featured Image</FormLabel> <div className="flex flex-wrap items-center gap-4"> <Input id={`image-upload-${index}`} type="file" accept="image/png, image/jpeg" onChange={(e) => handleImageUpload(e, index)} className="hidden" /> <Button asChild variant="outline" type="button" size="sm"><label htmlFor={`image-upload-${index}`} className="cursor-pointer"><Upload className="mr-2" /> Upload</label></Button> <Button type="button" variant="outline" size="sm" onClick={() => handleGenerateImage(index)} disabled={isGeneratingImageFor === index || !form.watch(`topicBlocks.${index}.title`)} className="bg-accent/10 hover:bg-accent/20"> {isGeneratingImageFor === index ? <Loader2 className="mr-2 animate-spin"/> : <Sparkles className="mr-2"/>} {isGeneratingImageFor === index ? 'Generating...' : 'Generate with AI'} </Button> {form.watch(`topicBlocks.${index}.imageDataUrl`) && <Button variant="ghost" type="button" size="sm" onClick={() => form.setValue(`topicBlocks.${index}.imageDataUrl`, undefined)}><X className="mr-2" /> Remove Image</Button>} </div> {form.watch(`topicBlocks.${index}.imageDataUrl`) === undefined && !form.watch(`topicBlocks.${index}.title`) && <p className="text-xs text-muted-foreground">Add a topic title to enable AI image generation.</p>} </div>
                                           <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                                               <FormField control={form.control} name={`topicBlocks.${index}.imagePlacement`} render={({ field }) => ( <FormItem className="space-y-3"> <FormLabel className="flex items-center gap-2"><AlignLeft /> Image Placement</FormLabel> <FormControl><RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex gap-4"><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="left" /></FormControl><FormLabel className="font-normal">Left</FormLabel></FormItem><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="right" /></FormControl><FormLabel className="font-normal">Right</FormLabel></FormItem></RadioGroup></FormControl> </FormItem> )}/>
                                               <FormField control={form.control} name={`topicBlocks.${index}.imageSize`} render={({ field }) => ( <FormItem className="space-y-3"> <FormLabel className="flex items-center gap-2"><Ruler /> Image Size</FormLabel> <FormControl><RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex gap-4"><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="small" /></FormControl><FormLabel className="font-normal">Small</FormLabel></FormItem><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="medium" /></FormControl><FormLabel className="font-normal">Medium</FormLabel></FormItem><FormItem className="flex items-center space-x-2 space-y-0"><FormControl><RadioGroupItem value="large" /></FormControl><FormLabel className="font-normal">Large</FormLabel></FormItem></RadioGroup></FormControl> </FormItem> )}/>
                                           </div>
                                           <div className="space-y-2 pt-4"> <FormLabel>Topic Content Preview</FormLabel> <TopicBlockPreview control={form.control} index={index} /> </div>
                                           <Button type="button" variant="destructive" size="sm" className="absolute top-4 right-4" onClick={() => remove(index)}><Trash2 className="mr-2 h-4 w-4" /> Remove Topic</Button>
                                       </CardContent>
                                   </Card>
                               ))}
                           </div>
                          {/* Buttons */}
                          <Button type="button" variant="outline" size="lg" className="w-full" onClick={() => append({ title: '', description: '', imagePlacement: 'left', imageSize: 'medium' })}><Plus className="mr-2 h-4 w-4" /> Add Another Topic</Button>
                          <Button type="submit" disabled={isPublishing} className="w-full bg-primary hover:bg-primary/90" size="lg">
                            {isPublishing ? <Loader2 className="mr-2 animate-spin" /> : <Newspaper className="mr-2" />}
                            {isPublishing ? 'Publishing...' : 'Publish to Database'}
                          </Button>
                      </form>
                  </Form>
              </CardContent>
            </Card>
            
            <Card className="shadow-lg">
                <CardHeader> <CardTitle className="font-headline text-3xl text-primary">Notify Customers</CardTitle> <CardDescription>Send an email notification to all customers in your Google Sheet.</CardDescription> </CardHeader>
                <CardContent>
                    <Button onClick={handleSendEmails} disabled={isSendingEmail} className="w-full" size="lg">
                        {isSendingEmail ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Mail className="mr-2 h-5 w-5" />}
                        {isSendingEmail ? 'Sending...' : 'Send Email Notification'}
                    </Button>
                </CardContent>
            </Card>

            <Card className="shadow-lg">
                <CardHeader> <CardTitle className="font-headline text-3xl text-primary">Manage Publications</CardTitle> <CardDescription>Review and remove all published articles directly from the database.</CardDescription> </CardHeader>
                <CardContent>
                    {isLoadingArticles ? (
                        <div className="flex justify-center items-center py-8"> <Loader2 className="h-8 w-8 animate-spin text-primary" /> </div>
                    ) : allArticles.length > 0 ? (
                        <ul className="space-y-4">
                            {allArticles.map((article) => (
                                <li key={article.id} className="flex items-center justify-between p-4 rounded-lg border bg-card-foreground/5">
                                    <div>
                                        <h3 className="font-semibold text-primary">{article.title}</h3>
                                        <p className="text-sm text-muted-foreground">Published on {new Date(article.createdAt).toLocaleDateString()}</p>
                                    </div>
                                    <Button variant="destructive" size="icon" onClick={() => handleDeleteArticle(article.id)} aria-label={`Delete publication titled ${article.title}`}>
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="text-muted-foreground text-center py-4">No publications found in the database.</p>
                    )}
                </CardContent>
            </Card>
        </TabsContent>

        <TabsContent value="upload-pdf" className="mt-6">
          <form onSubmit={handlePdfUpload}>
              <Card className="shadow-lg">
                  <CardHeader> <CardTitle className="font-headline text-3xl text-primary">Upload PDF Article</CardTitle> <CardDescription> Manually upload a news article in PDF format. </CardDescription> </CardHeader>
                  <CardContent className="space-y-6">
                      <div className="space-y-2"> <Label htmlFor="pdf-title" className="text-lg font-semibold">Article Title</Label> <Input id="pdf-title" placeholder="Enter the title for the PDF" value={pdfTitle} onChange={(e) => setPdfTitle(e.target.value)} disabled={uploadIsLoading} className="text-base" /> </div>
                      <div className="space-y-2"> <Label htmlFor="pdf-file" className="text-lg font-semibold">PDF File</Label> <Input id="pdf-file" type="file" accept="application/pdf" onChange={(e) => setPdfFile(e.target.files ? e.target.files[0] : null)} disabled={uploadIsLoading} className="file:text-primary file:font-semibold" /> </div>
                  </CardContent>
                  <CardFooter>
                    <Button type="submit" disabled={uploadIsLoading || !pdfTitle || !pdfFile} className="w-full" size="lg">
                      {uploadIsLoading ? ( <Loader2 className="mr-2 h-5 w-5 animate-spin" /> ) : ( <UploadCloud className="mr-2 h-5 w-5" /> )}
                      {uploadIsLoading ? 'Uploading...' : 'Upload and Save to Database'}
                    </Button>
                  </CardFooter>
              </Card>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
}