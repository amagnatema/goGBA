export type GameFaq = {
  question: string;
  answer: string;
};

export type GameScreenshot = {
  imageUrl: string;
  sortOrder: number;
};

export type GameEntry = {
  id?: string;
  slug: string;
  title: string;
  shortTitle: string;
  metaTitle: string;
  metaDescription: string;
  description: string;
  platform: string;
  cover?: string;
  screenshots: GameScreenshot[];
  genre: string;
  releaseYear: number;
  publisher: string;
  developer: string;
  players: string;
  region: string;
  language: string;
  fileSize?: string;
  rating?: number;
  rank?: number;
  difficulty: "Relaxed" | "Moderate" | "Challenging";
  keywords: string[];
  highlights: string[];
  howToPlay: string[];
  storyline: string;
  gameplay: string;
  tips: string[];
  sourceUrl?: string;
  faqs: GameFaq[];
  updatedAt?: string;
};

export type GameListItem = Pick<
  GameEntry,
  | "id"
  | "slug"
  | "title"
  | "metaTitle"
  | "metaDescription"
  | "description"
  | "platform"
  | "cover"
  | "genre"
  | "releaseYear"
  | "publisher"
  | "developer"
  | "rating"
  | "rank"
  | "updatedAt"
>;

export type GameUpsertInput = Omit<GameEntry, "id" | "screenshots" | "faqs" | "updatedAt"> & {
  id?: string;
};
