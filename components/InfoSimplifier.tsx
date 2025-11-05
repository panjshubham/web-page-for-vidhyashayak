import React, { useState, useCallback, useRef, useEffect } from 'react';
import { simplifyAndChat } from '../services/geminiService';
import { LoadingSpinner } from './LoadingSpinner';
import { GroundingChunk } from '@google/genai';
import { useLanguage } from '../contexts/LanguageContext';

interface ChatMessage {
  id: number;
  role: 'user' | 'model';
  text: string;
  sources?: GroundingChunk[];
  feedback?: 'useful' | 'not_useful';
}

const InfoSimplifier: React.FC = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [language, setLanguage] = useState<string>('English');
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [showFeedbackInputFor, setShowFeedbackInputFor] = useState<number | null>(null);
  const [feedbackText, setFeedbackText] = useState('');
  const { t } = useLanguage();

  const chatEndRef = useRef<HTMLDivElement>(null);

  const indianLanguages = ["Hindi", "Bengali", "Tamil", "Telugu", "Marathi", "Gujarati", "Kannada", "Malayalam"];

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [chatHistory]);

  const handleSubmit = useCallback(async () => {
    if (!prompt) {
      setError('Please enter some text or a question.');
      return;
    }
    setIsLoading(true);
    setError('');

    const newUserMessage: ChatMessage = { id: Date.now(), role: 'user', text: prompt };
    setChatHistory(prev => [...prev, newUserMessage]);
    
    try {
      const response = await simplifyAndChat(prompt, language);
      const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      const newModelMessage: ChatMessage = { id: Date.now() + 1, role: 'model', text: response.text, sources };
      setChatHistory(prev => [...prev, newModelMessage]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'An unknown error occurred.';
      setError(errorMessage);
      setChatHistory(prev => [...prev, { id: Date.now() + 1, role: 'model', text: `${t('errorPrefix')} ${errorMessage}` }]);
    } finally {
      setIsLoading(false);
      setPrompt('');
    }
  }, [prompt, language, t]);

  const handleFeedback = (id: number, feedback: 'useful' | 'not_useful') => {
    setChatHistory(prev =>
      prev.map(msg => (msg.id === id ? { ...msg, feedback } : msg))
    );
    if (feedback === 'not_useful') {
      setShowFeedbackInputFor(id);
      setFeedbackText('');
    } else {
      if (showFeedbackInputFor === id) {
        setShowFeedbackInputFor(null);
      }
    }
  };
  
  const handleFeedbackSubmit = (id: number) => {
    console.log({
        messageId: id,
        feedback: feedbackText,
    });
    alert('Thank you for your feedback!');
    setShowFeedbackInputFor(null);
    setFeedbackText('');
  };

  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-lg shadow-lg max-w-4xl mx-auto">
      <h2 className="text-2xl font-bold mb-4 text-gray-800 dark:text-slate-200">{t('simplifyChatTitle')}</h2>
      <p className="text-gray-600 dark:text-slate-300 mb-6">{t('simplifyChatDesc')}</p>

      <div className="mb-4">
        <label htmlFor="language-select" className="block text-sm font-medium text-gray-700 dark:text-slate-300">
          {t('responseLangLabel')}
        </label>
        <select
          id="language-select"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 dark:border-slate-600 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-slate-200"
        >
          <option>English</option>
          {indianLanguages.map(lang => <option key={lang} value={lang}>{lang}</option>)}
        </select>
      </div>

      <div className="chat-window h-96 overflow-y-auto p-4 border border-gray-200 dark:border-slate-700 rounded-lg bg-gray-50 dark:bg-slate-900 mb-4">
        {chatHistory.length === 0 && (
          <div className="flex items-center justify-center h-full text-gray-500 dark:text-slate-400">
            <p>{t('chatPlaceholder')}</p>
          </div>
        )}
        {chatHistory.map((msg) => (
          <div key={msg.id} className={`mb-1 ${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
            <div className={`inline-block p-3 rounded-lg ${msg.role === 'user' ? 'bg-blue-600 text-white' : 'bg-gray-200 dark:bg-slate-700 text-gray-900 dark:text-slate-200'}`}>
              <div dangerouslySetInnerHTML={{ __html: msg.text.replace(/\n/g, '<br />') }} />
              {msg.sources && msg.sources.length > 0 && (
                <div className="mt-2 pt-2 border-t border-gray-300 dark:border-slate-600">
                  <h4 className="text-xs font-semibold">{t('sources')}:</h4>
                  <ul className="list-disc list-inside text-xs">
                    {msg.sources.map((source, i) => (
                       <li key={i}>
                         <a href={source.web?.uri} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline">
                           {source.web?.title || t('source')}
                         </a>
                       </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            {msg.role === 'model' && msg.text && (
              <div className="mt-2 text-left space-x-2 flex items-center">
                <button
                  onClick={() => handleFeedback(msg.id, 'useful')}
                  disabled={!!msg.feedback}
                  className={`px-2 py-1 text-xs rounded-full ${msg.feedback === 'useful' ? 'bg-green-500 text-white' : 'bg-gray-300 dark:bg-slate-600 hover:bg-green-200 dark:hover:bg-green-700 disabled:opacity-50'}`}
                  aria-label="Mark as useful"
                >
                  👍
                </button>
                <button
                  onClick={() => handleFeedback(msg.id, 'not_useful')}
                  disabled={!!msg.feedback}
                  className={`px-2 py-1 text-xs rounded-full ${msg.feedback === 'not_useful' ? 'bg-red-500 text-white' : 'bg-gray-300 dark:bg-slate-600 hover:bg-red-200 dark:hover:bg-red-700 disabled:opacity-50'}`}
                  aria-label="Mark as not useful"
                >
                  👎
                </button>

                {showFeedbackInputFor === msg.id && (
                  <div className="mt-2">
                    <textarea
                      rows={2}
                      className="w-full p-2 text-sm border border-gray-300 dark:border-slate-600 rounded-md bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-slate-200"
                      value={feedbackText}
                      onChange={(e) => setFeedbackText(e.target.value)}
                      placeholder="Please tell us how we can improve..."
                    />
                    <button
                      onClick={() => handleFeedbackSubmit(msg.id)}
                      className="mt-1 px-3 py-1 text-xs font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700"
                    >
                      Submit Feedback
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="text-left">
            <div className="inline-block p-3 rounded-lg bg-gray-200 dark:bg-slate-700">
              <LoadingSpinner />
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      <div className="flex space-x-2">
        <textarea
          rows={2}
          className="w-full p-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm bg-gray-50 dark:bg-slate-700 text-gray-900 dark:text-slate-200 transition-all duration-300 ease-in-out focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500 dark:focus:border-blue-400 focus:shadow-lg focus:shadow-blue-500/20 dark:focus:shadow-blue-400/20"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(); } }}
          placeholder={t('chatInputPlaceholder')}
        />
        <button
          onClick={handleSubmit}
          disabled={isLoading}
          className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-gray-400"
        >
          {t('sendButton')}
        </button>
      </div>
      {error && <p className="mt-2 text-red-500">{error}</p>}
    </div>
  );
};

export default InfoSimplifier;