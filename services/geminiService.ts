
import { GoogleGenAI, Type } from '@google/genai';
import { TARGET_LANGUAGES } from '../constants';
import { ApiResponse } from '../types';

const adDetailsSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: 'O título do produto.' },
    description: { type: Type.STRING, description: 'Uma descrição detalhada do produto.' },
    tags: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Tags de busca relevantes para o produto.',
    },
    hashtags: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Hashtags no estilo de mídia social, incluindo o símbolo #.',
    },
    keywords: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Palavras-chave principais para SEO.',
    },
  },
  required: ['title', 'description', 'tags', 'hashtags', 'keywords'],
};

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    original: {
      ...adDetailsSchema,
      description: 'Os detalhes do anúncio extraídos no idioma original.',
    },
    translations: {
      type: Type.ARRAY,
      description: 'Um array com os detalhes do anúncio traduzidos.',
      items: {
        type: Type.OBJECT,
        properties: {
          language: { type: Type.STRING, description: "O idioma de destino da tradução." },
          translation: {
            ...adDetailsSchema,
            description: 'Os detalhes do anúncio traduzidos para o idioma de destino.',
          },
        },
        required: ['language', 'translation'],
      },
    },
  },
  required: ['original', 'translations'],
};


export const generateTranslations = async (url: string): Promise<ApiResponse> => {
  const API_KEY = process.env.API_KEY;

  if (!API_KEY) {
    throw new Error('A chave de API do Gemini não foi encontrada. Verifique a configuração do ambiente.');
  }

  const ai = new GoogleGenAI({ apiKey: API_KEY });

  const prompt = `Com base na URL de marketplace fornecida, atue como um especialista em análise de e-commerce e tradutor multilíngue. Primeiro, extraia o título do produto, uma descrição detalhada, tags relevantes, hashtags e palavras-chave principais. Segundo, traduza o texto extraído para os seguintes idiomas: ${TARGET_LANGUAGES.join(
    ', '
  )}. Forneça a saída como um único objeto JSON aderindo ao esquema fornecido. Não inclua nenhum texto, formatação de markdown ou blocos de código fora do objeto JSON. A URL é: ${url}`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: prompt,
    config: {
      responseMimeType: 'application/json',
      responseSchema: responseSchema,
    },
  });

  let jsonString = response.text.trim();
  if (jsonString.startsWith('```json')) {
    jsonString = jsonString.substring(7, jsonString.length - 3).trim();
  } else if (jsonString.startsWith('```')) {
    jsonString = jsonString.substring(3, jsonString.length - 3).trim();
  }

  try {
    const parsedJson = JSON.parse(jsonString);
    return parsedJson as ApiResponse;
  } catch (e) {
    console.error('Falha ao analisar a resposta JSON:', jsonString);
    throw new Error('Recebida uma resposta JSON inválida da API.');
  }
};
