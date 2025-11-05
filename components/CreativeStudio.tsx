

import React, { useState, useCallback } from 'react';
import { generateImage, editImage, removeBackground, generateAnimationFrames } from '../services/geminiService';
import { LoadingSpinner } from './LoadingSpinner';
import { useLanguage } from '../contexts/LanguageContext';

type StudioMode = 'generate' | 'edit' | 'animate';

const CreativeStudio: React.FC = () => {
  const [mode, setMode] = useState<StudioMode>('generate');
  const [prompt, setPrompt] = useState<string>('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [loadingAction, setLoadingAction] = useState<string>('');
  const [error, setError] = useState<string>('');
  const { t } = useLanguage();

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResultUrl(null);
      setError('');
    }
  };

  const resetState = () => {
    setPrompt('');
    setImageFile(null);
    setPreviewUrl(null);
    setResultUrl(null);
    setError('');
  };

  const handleModeChange = (newMode: StudioMode) => {
    setMode(newMode);
    resetState();
  }
  
  const handleAction = useCallback(async (action: () => Promise<string>, loadingMessage: string) => {
    setIsLoading(true);
    setLoadingAction(loadingMessage);
    setResultUrl(null);
    setError('');

    try {
        const responseUrl = await action();
        setResultUrl(responseUrl);
    } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
        setIsLoading(false);
        setLoadingAction('');
    }
  }, []);

  const handleGenerateAnimation = useCallback(async () => {
    if (!prompt) return;
    setIsLoading(true);
    setLoadingAction(t('animatingButton'));
    setResultUrl(null);
    setError('');

    try {
        const frames = await generateAnimationFrames(prompt);
        
        const gif = new (window as any).GIF({
            workers: 2,
            quality: 10,
            workerScript: 'https://cdnjs.cloudflare.com/ajax/libs/gif.js/0.2.0/gif.worker.js'
        });

        const imagePromises = frames.map(frameDataUrl => {
            return new Promise<HTMLImageElement>(resolve => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.src = frameDataUrl;
            });
        });

        const imageElements = await Promise.all(imagePromises);

        for (const img of imageElements) {
            gif.addFrame(img, { delay: 200 }); // 200ms delay
        }

        gif.on('finished', (blob: Blob) => {
            const url = URL.createObjectURL(blob);
            setResultUrl(url);
            setIsLoading(false);
            setLoadingAction('');
        });

        gif.render();

    } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        setIsLoading(false);
        setLoadingAction('');
    }
  }, [prompt, t]);

  const handleUseResultAsInput = useCallback(async () => {
    if (!resultUrl) return;
    try {
        const response = await fetch(resultUrl);
        const blob = await response.blob();
        const file = new File([blob], "edited-image.png", { type: "image/png" });
        setImageFile(file);
        setPreviewUrl(URL.createObjectURL(file));
        setResultUrl(null);
        setPrompt('');
    } catch (err) {
        setError("Could not load the result image for further editing.");
    }
  }, [resultUrl]);


  const ModeButton = ({ currentMode, labelKey }: { currentMode: StudioMode; labelKey: string }) => (
    <button
      onClick={() => handleModeChange(currentMode)}
      className={`px-4 py-2 text-sm font-medium rounded-md w-full ${
        mode === currentMode
          ? 'bg-blue-600 text-white'
          : 'bg-gray-200 dark:bg-slate-700 text-gray-800 dark:text-slate-200 hover:bg-gray-300 dark:hover:bg-slate-600'
      }`}
    >
      {labelKey}
    </button>
  );

  const QuickActionButton: React.FC<{onClick: () => void, disabled: boolean, children: React.ReactNode}> = ({onClick, disabled, children}) => (
    <button
      onClick={onClick}
      disabled={disabled}
      className="w-full flex justify-center py-2 px-2 border border-transparent rounded-md shadow-sm text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 transition-transform duration-200 hover:scale-105"
    >
      {children}
    </button>
  )

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-lg max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-slate-200">{t('creativeTitle')}</h2>
      <p className="text-gray-600 dark:text-slate-300 mb-6">{t('creativeDesc')} </p>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <ModeButton currentMode="generate" labelKey={t('generateImageButton')} />
        <ModeButton currentMode="edit" labelKey={t('editImageButton')} />
        <ModeButton currentMode="animate" labelKey={t('animateButton')} />
      </div>

      <div className="space-y-4">
        {mode === 'edit' && (
          <div>
            <label htmlFor="image-edit-upload" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">{t('uploadToEditLabel')}</label>
            <input id="image-edit-upload" type="file" accept="image/*" onChange={handleFileChange} className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 dark:file:bg-blue-900/50 file:text-blue-700 dark:file:text-blue-300 hover:file:bg-blue-100 dark:hover:file:bg-blue-900" />
            
            {previewUrl && (
              <div className="mt-4 space-y-6">
                <img src={previewUrl} alt="Preview" className="rounded-lg max-h-72 mx-auto" />
                
                <div>
                  <h3 className="text-lg font-medium text-gray-800 dark:text-slate-200 mb-2">{t('quickActions')}</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                    <QuickActionButton onClick={() => handleAction(() => removeBackground(imageFile!), t('performingEdit'))} disabled={isLoading}>{t('removeBackgroundButton')}</QuickActionButton>
                    <QuickActionButton onClick={() => handleAction(() => editImage(imageFile!, 'Apply a vibrant, grainy retro filter.'), t('performingEdit'))} disabled={isLoading}>{t('retroFilterButton')}</QuickActionButton>
                    <QuickActionButton onClick={() => handleAction(() => editImage(imageFile!, 'Sharpen the image and enhance the details and textures.'), t('performingEdit'))} disabled={isLoading}>{t('enhanceButton')}</QuickActionButton>
                    <QuickActionButton onClick={() => handleAction(() => editImage(imageFile!, 'Convert this image to a high-contrast black and white photograph.'), t('performingEdit'))} disabled={isLoading}>{t('bwFilterButton')}</QuickActionButton>
                  </div>
                </div>

                <div>
                  <label htmlFor="creative-prompt" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                    {t('customEdit')}
                  </label>
                  <textarea
                    id="creative-prompt"
                    rows={3}
                    className="w-full p-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-slate-200"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={t('promptEditPlaceholder')}
                  />
                  <button
                    onClick={() => handleAction(() => editImage(imageFile!, prompt), t('performingEdit'))}
                    disabled={isLoading || !prompt}
                    className="mt-2 w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400 transition-transform duration-200 hover:scale-105"
                  >
                    {isLoading && loadingAction === t('performingEdit') ? <><LoadingSpinner /> {loadingAction}</> : t('applyEditButton')}
                  </button>
                </div>

              </div>
            )}
          </div>
        )}
        
        { mode === 'generate' && (
            <div>
              <label htmlFor="creative-prompt" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                {t('promptGenerateLabel')}
              </label>
              <textarea
                id="creative-prompt"
                rows={3}
                className="w-full p-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-slate-200"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={t('promptGeneratePlaceholder')}
              />
               <button
                onClick={() => handleAction(() => generateImage(prompt), t('generateButton'))}
                disabled={isLoading || !prompt}
                className="mt-2 w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400"
                >
                {isLoading && loadingAction === t('generateButton') ? <><LoadingSpinner /> {loadingAction}</> : t('generateButton')}
                </button>
            </div>
        )}

        { mode === 'animate' && (
            <div>
              <label htmlFor="creative-prompt" className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-2">
                {t('promptAnimateLabel')}
              </label>
              <textarea
                id="creative-prompt"
                rows={3}
                className="w-full p-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-slate-200"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={t('promptAnimatePlaceholder')}
              />
               <button
                onClick={handleGenerateAnimation}
                disabled={isLoading || !prompt}
                className="mt-2 w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400"
                >
                {isLoading && loadingAction === t('animatingButton') ? <><LoadingSpinner /> {loadingAction}</> : t('animateButton')}
                </button>
            </div>
        )}
      </div>

      {error && <p className="mt-4 text-red-500 text-center">{error}</p>}

      {resultUrl && (
        <div className="mt-6 pt-6 border-t border-gray-200 dark:border-slate-700 text-center">
          <h3 className="text-xl font-semibold text-gray-900 dark:text-slate-100">{t('resultTitle')}</h3>
          <img src={resultUrl} alt="Generated result" className="mt-2 rounded-lg object-contain w-full max-w-lg mx-auto" />
          {mode === 'edit' && 
            <button
                onClick={handleUseResultAsInput}
                className="mt-4 px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
                {t('editResultButton')}
            </button>
          }
        </div>
      )}
    </div>
  );
};

export default CreativeStudio;