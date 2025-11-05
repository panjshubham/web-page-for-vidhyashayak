import React, { useState, useCallback } from 'react';
import { solveComplexQuery } from '../services/geminiService';
import { LoadingSpinner } from './LoadingSpinner';
import { useLanguage } from '../contexts/LanguageContext';


const ComplexQuerySolver: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [result, setResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const { t } = useLanguage();

  const handleSubmit = useCallback(async () => {
    if (!prompt) {
      setError('Please enter a query.');
      return;
    }
    setIsLoading(true);
    setError('');
    setResult('');
    try {
      const response = await solveComplexQuery(prompt);
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [prompt]);


  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-lg max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-slate-200">{t('solverTitle')}</h2>
      <p className="text-gray-600 dark:text-slate-300 mb-6">{t('solverDesc')}</p>

      <div>
        <label htmlFor="complex-prompt" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
          {t('complexQueryLabel')}
        </label>
        <textarea
          id="complex-prompt"
          rows={6}
          className="w-full p-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-slate-200"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={t('solverPlaceholder')}
        />
        <button
          onClick={handleSubmit}
          disabled={isLoading}
          className="mt-4 w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {isLoading ? <><LoadingSpinner /> {t('thinkingButton')}</> : t('solveQueryButton')}
        </button>
      </div>

      {error && <p className="mt-4 text-red-500">{error}</p>}

      {result && (
        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-slate-700">
            <div className="flex justify-between items-center">
              <h3 className="text-xl font-semibold text-gray-900 dark:text-slate-100">{t('solverResultTitle')}</h3>
            </div>
          <div className="mt-2 prose prose-blue dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: result.replace(/\n/g, '<br />') }} />
        </div>
      )}
    </div>
  );
};

export default ComplexQuerySolver;