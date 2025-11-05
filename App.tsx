import React, { useState } from 'react';
import DocumentHelper from './components/DocumentHelper';
import InfoSimplifier from './components/InfoSimplifier';
import GuidedPathways from './components/GuidedPathways';
import ComplexQuerySolver from './components/ComplexQuerySolver';
import CreativeStudio from './components/CreativeStudio';
import { useLanguage } from './contexts/LanguageContext';
import { Language } from './translations';

type Tab = 'document' | 'simplifier' | 'pathways' | 'solver' | 'creative';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('simplifier');
  const { language, setLanguage, t } = useLanguage();

  const renderTabContent = () => {
    switch (activeTab) {
      case 'document':
        return <DocumentHelper />;
      case 'simplifier':
        return <InfoSimplifier />;
      case 'pathways':
        return <GuidedPathways />;
      case 'solver':
        return <ComplexQuerySolver />;
      case 'creative':
        return <CreativeStudio />;
      default:
        return <InfoSimplifier />;
    }
  };

  const TabButton = ({ tab, labelKey }: { tab: Tab; labelKey: string }) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 whitespace-nowrap transform active:scale-95 ${
        activeTab === tab
          ? 'bg-blue-600 text-white'
          : 'text-gray-600 dark:text-slate-300 hover:bg-gray-200 dark:hover:bg-slate-700'
      }`}
    >
      {labelKey}
    </button>
  );

  return (
    <div className="min-h-screen text-gray-900 dark:text-slate-100 font-sans">
      <header className="bg-white/50 dark:bg-slate-900/80 backdrop-blur-lg shadow-md sticky top-0 z-10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <h1 className="text-2xl font-bold text-blue-600 dark:text-blue-400">{t('appName')}</h1>
            <div className="flex items-center">
              <nav className="hidden md:flex space-x-1 bg-gray-100/70 dark:bg-slate-800 p-1 rounded-lg">
                <TabButton tab="simplifier" labelKey={t('simplifyChatTab')} />
                <TabButton tab="document" labelKey={t('documentHelperTab')} />
                <TabButton tab="pathways" labelKey={t('guidedPathwaysTab')} />
                <TabButton tab="solver" labelKey={t('complexSolverTab')} />
                <TabButton tab="creative" labelKey={t('creativeStudioTab')} />
              </nav>
              <div className="flex items-center ml-4">
                <div className="relative">
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as Language)}
                    className="appearance-none pl-3 pr-8 py-2 text-sm border-gray-300 dark:border-slate-600 focus:outline-none focus:ring-blue-500 focus:border-blue-500 rounded-md bg-gray-50/70 dark:bg-slate-800/70 text-gray-900 dark:text-slate-200"
                    aria-label="Select language"
                  >
                    <option value="en">English</option>
                    <option value="hi">हिन्दी</option>
                    <option value="bn">বাংলা</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700 dark:text-slate-400">
                    <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20"><path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z"/></svg>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {/* Mobile Tab Navigation */}
          <nav className="md:hidden pt-2 pb-4 border-t border-gray-200 dark:border-slate-700">
            <div className="flex flex-wrap justify-center gap-2">
              <TabButton tab="simplifier" labelKey={t('simplifyChatTab')} />
              <TabButton tab="document" labelKey={t('documentHelperTab')} />
              <TabButton tab="pathways" labelKey={t('pathwaysShortTab')} />
              <TabButton tab="solver" labelKey={t('solverShortTab')} />
              <TabButton tab="creative" labelKey={t('creativeShortTab')} />
            </div>
          </nav>
        </div>
      </header>
      <main className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {renderTabContent()}
      </main>
      <footer className="text-center py-4 text-xs text-gray-500 dark:text-slate-400">
        {t('footerText')}
      </footer>
    </div>
  );
};

export default App;