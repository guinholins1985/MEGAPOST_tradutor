
import React from 'react';
import { AdDetails } from '../types';
import { CopyButton } from './CopyButton';

interface ResultCardProps {
  title: string;
  details: AdDetails;
  isOriginal?: boolean;
}

const TagList: React.FC<{ items: string[]; title: string }> = ({
  items,
  title,
}) => {
  if (!items || items.length === 0) return null;

  const fullText = items.join(', ');

  return (
    <div>
      <div className="flex justify-between items-center mb-2">
        <h4 className="font-semibold text-medium-text">{title}</h4>
        <CopyButton textToCopy={fullText} />
      </div>
      <div className="flex flex-wrap gap-2">
        {items.map((item, index) => (
          <span
            key={index}
            className="bg-gray-600 text-gray-200 text-xs font-medium px-2.5 py-1 rounded-full"
          >
            {item}
          </span>
        ))}
      </div>
    </div>
  );
};

export const ResultCard: React.FC<ResultCardProps> = ({
  title,
  details,
  isOriginal = false,
}) => {
  return (
    <div
      className={`bg-dark-card border border-dark-border rounded-lg shadow-lg p-6 space-y-4 transition-all duration-300 hover:shadow-brand-secondary/20 hover:border-brand-secondary/50 ${isOriginal ? 'ring-2 ring-brand-primary' : ''}`}
    >
      <div className="flex justify-between items-start">
        <h3 className="text-xl font-bold text-light-text">{title}</h3>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <h4 className="font-semibold text-medium-text">Título</h4>
          <CopyButton textToCopy={details.title} />
        </div>
        <p className="bg-dark-bg p-3 rounded-md text-light-text">{details.title}</p>
      </div>

      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <h4 className="font-semibold text-medium-text">Descrição</h4>
          <CopyButton textToCopy={details.description} />
        </div>
        <p className="bg-dark-bg p-3 rounded-md text-gray-300 text-sm whitespace-pre-wrap max-h-48 overflow-y-auto">
          {details.description}
        </p>
      </div>

      <TagList items={details.tags} title="Tags" />
      <TagList items={details.hashtags} title="Hashtags" />
      <TagList items={details.keywords} title="Palavras-chave" />
    </div>
  );
};
