import React, { useState, useCallback } from 'react';
import { analyzeDocument } from '../services/geminiService';
import { LoadingSpinner } from './LoadingSpinner';
import { useLanguage } from '../contexts/LanguageContext';

const DocumentHelper: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('Explain this document to me in simple terms.');
  const [result, setResult] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const { t } = useLanguage();


  const handleSubmit = useCallback(async () => {
    if (!imageFile || !prompt) {
      setError('Please upload a document and provide a prompt.');
      return;
    }
    setIsLoading(true);
    setError('');
    setResult('');
    try {
      const response = await analyzeDocument(imageFile, prompt);
      setResult(response);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [imageFile, prompt]);
  
  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-lg max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-slate-200">{t('docHelperTitle')}</h2>
      <p className="text-gray-600 dark:text-slate-300 mb-6">{t('docHelperDesc')}</p>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="file-upload" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">{t('uploadLabel')}</label>
          <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 dark:border-slate-600 border-dashed rounded-md">
            <div className="space-y-1 text-center">
              <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="flex text-sm text-gray-600 dark:text-slate-300">
                <label htmlFor="file-upload" className="relative cursor-pointer bg-white dark:bg-slate-800 rounded-md font-medium text-blue-600 dark:text-blue-400 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500">
                  <span>{t('uploadButton')}</span>
                  <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                          setImageFile(file);
                          setPreviewUrl(URL.createObjectURL(file));
                          setError('');
                          setResult('');
                      }
                  }} />
                </label>
                <p className="pl-1">{t('uploadOrDrag')}</p>
              </div>
              <p className="text-xs text-gray-500 dark:text-slate-400">{t('uploadHint')}</p>
            </div>
          </div>

          {previewUrl && (
            <div className="mt-4">
              <h3 className="text-lg font-medium text-gray-900 dark:text-slate-100">{t('previewTitle')}</h3>
              <img src={previewUrl} alt="Document preview" className="mt-2 rounded-lg object-contain max-h-60 w-full" />
            </div>
          )}
        </div>

        <div>
          <label htmlFor="prompt" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
            {t('yourQuestionLabel')}
          </label>
          <textarea
            id="prompt"
            rows={4}
            className="w-full p-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-slate-200"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="e.g., Explain this form to me..."
          />
          <button
            onClick={handleSubmit}
            disabled={isLoading || !imageFile}
            className="mt-4 w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {isLoading ? <LoadingSpinner /> : t('analyzeButton')}
          </button>
        </div>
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

export default DocumentHelper;