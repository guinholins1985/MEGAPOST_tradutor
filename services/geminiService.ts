
import { GoogleGenAI, Type } from '@google/genai';
import { TARGET_LANGUAGES } from '../constants';
import { ApiResponse } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error('API_KEY is not set in environment variables');
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const adDetailsSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: 'The product title.' },
    description: { type: Type.STRING, description: 'A detailed product description.' },
    tags: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Relevant search tags for the product.',
    },
    hashtags: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Social media style hashtags, including the # symbol.',
    },
    keywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Core keywords for SEO.',
    },
  },
  required: ['title', 'description', 'tags', 'hashtags', 'keywords'],
};

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    original: {
      ...adDetailsSchema,
      description: 'The extracted ad details in the original language.',
    },
    translations: {
      type: Type.ARRAY,
      description: 'An array of translated ad details.',
      items: {
        type: Type.OBJECT,
        properties: {
          language: { type: Type.STRING, description: "The target language of the translation." },
          translation: {
            ...adDetailsSchema,
            description: 'The ad details translated into the target language.',
          },
        },
        required: ['language', 'translation'],
      },
    },
  },
  required: ['original', 'translations'],
};


export const generateTranslations = async (url: string): Promise<ApiResponse> => {
  const prompt = `Based on the provided marketplace URL, act as an expert e-commerce analyst and multilingual translator. First, extract the product title, a detailed description, relevant tags, hashtags, and primary keywords. Second, translate the extracted text into the following languages: ${TARGET_LANGUAGES.join(
    ', '
  )}. Provide the output as a single JSON object adhering to the provided schema. Do not include any text, markdown formatting, or code fences outside of the JSON object. The URL is: ${url}`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: responseSchema,
    },
  });

  const jsonString = response.text.trim();
  try {
    const parsedJson = JSON.parse(jsonString);
    return parsedJson as ApiResponse;
  } catch (e) {
    console.error('Failed to parse JSON response:', jsonString);
    throw new Error('Received an invalid JSON response from the API.');
  }
};
