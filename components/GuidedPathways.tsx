import React, { useState, useCallback } from 'react';
import { generatePathway } from '../services/geminiService';
import { LoadingSpinner } from './LoadingSpinner';
import { useLanguage } from '../contexts/LanguageContext';

const GuidedPathways: React.FC = () => {
  const [goal, setGoal] = useState<string>('');
  const [pathway, setPathway] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const { t } = useLanguage();

  const handleSubmit = useCallback(async () => {
    if (!goal) {
      setError('Please enter a goal.');
      return;
    }
    setIsLoading(true);
    setError('');
    setPathway('');
    try {
      const response = await generatePathway(goal);
      setPathway(response);
    } catch (err)
 {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [goal]);

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-lg max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-slate-200">{t('pathwaysTitle')}</h2>
      <p className="text-gray-600 dark:text-slate-300 mb-6">{t('pathwaysDesc')}</p>

      <div className="flex space-x-2">
        <input
          type="text"
          className="w-full p-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-slate-200"
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          placeholder={t('goalPlaceholder')}
        />
        <button
          onClick={handleSubmit}
          disabled={isLoading}
          className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400"
        >
          {isLoading ? <LoadingSpinner /> : t('generateGuideButton')}
        </button>
      </div>

      {error && <p className="mt-4 text-red-500">{error}</p>}

      {pathway && (
        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-slate-700">
           <div className="flex justify-between items-center">
             <h3 className="text-xl font-semibold text-gray-900 dark:text-slate-100">{t('pathwayResultTitle')}</h3>
           </div>
          <div className="mt-2 prose prose-blue dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: pathway.replace(/\n/g, '<br />') }} />
        </div>
      )}
    </div>
  );
};

export default GuidedPathways;