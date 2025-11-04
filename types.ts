
export interface AdDetails {
  title: string;
  description: string;
  tags: string[];
  hashtags: string[];
  keywords: string[];
}

export interface Translation {
  language: string;
  translation: AdDetails;
}

export interface ApiResponse {
  original: AdDetails;
  translations: Translation[];
}
