
import React, { useState } from 'react';
import { URLInputForm } from './components/URLInputForm';
import { Loader } from './components/Loader';
import { ResultCard } from './components/ResultCard';
import { generateTranslations } from './services/geminiService';
import { ApiResponse } from './types';

const App: React.FC = () => {
  const [url, setUrl] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [resultData, setResultData] = useState<ApiResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!url.trim()) {
      setError('Por favor, insira uma URL válida.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResultData(null);

    try {
      const data = await generateTranslations(url);
      setResultData(data);
    } catch (err) {
      console.error(err);
      const message = err instanceof Error ? err.message : 'Ocorreu um erro desconhecido.';
      setError(
        `Falha ao processar a solicitação. Por favor, verifique a URL e tente novamente. Detalhes: ${message}`
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg text-light-text font-sans p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold bg-gradient-to-r from-brand-primary to-brand-secondary text-transparent bg-clip-text mb-2">
            Tradutor de Anúncios de Marketplace
          </h1>
          <p className="text-lg text-medium-text">
            Extraia e traduza anúncios de produtos para vários idiomas instantaneamente.
          </p>
        </header>

        <main>
          <URLInputForm
            url={url}
            setUrl={setUrl}
            isLoading={isLoading}
            onSubmit={handleSubmit}
          />

          {isLoading && <Loader />}

          {error && (
            <div className="mt-8 bg-red-900/50 border border-red-700 text-red-300 px-4 py-3 rounded-lg text-center">
              <p>{error}</p>
            </div>
          )}

          {resultData && (
            <div className="mt-10 space-y-10">
              <div>
                <h2 className="text-3xl font-bold mb-4 text-center">
                  Anúncio Original Extraído
                </h2>
                <ResultCard
                  title="Anúncio Original"
                  details={resultData.original}
                  isOriginal={true}
                />
              </div>

              <div>
                <h2 className="text-3xl font-bold mb-6 text-center">
                  Traduções
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {resultData.translations.map((item) => (
                    <ResultCard
                      key={item.language}
                      title={item.language}
                      details={item.translation}
                    />
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>

        <footer className="text-center mt-12 text-medium-text text-sm">
          <p>Desenvolvido com a API Gemini</p>
        </footer>
      </div>
    </div>
  );
};

export default App;
