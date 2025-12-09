

export interface TopicBlock {
  title: string;
  description: string;
  imageDataUrl?: string;
  // Text-wrapping layout properties
  imagePlacement: 'left' | 'right';
  imageSize: 'small' | 'medium' | 'large';
}

export interface NewsArticle {
  id: string;
  title: string;
  topicBlocks: TopicBlock[];
  createdAt: number;
  layout: LayoutType;
}

export type LayoutType = '1-col' | '2-col' | '3-col';
