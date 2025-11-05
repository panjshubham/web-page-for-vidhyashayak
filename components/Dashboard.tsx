import React from 'react';
import { useAuth, CompletedTask } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';

interface DashboardProps {
  setActiveTab: (tab: 'simplifier' | 'document' | 'creative') => void;
}


const Dashboard: React.FC<DashboardProps> = ({ setActiveTab }) => {
  const { currentUser } = useAuth();
  const { t } = useLanguage();

  if (!currentUser) {
    return null; // Should not happen if routing is correct
  }

  const getTaskTypeDisplay = (type: CompletedTask['type']) => {
    switch(type) {
      case 'pathway': return t('taskTypePathway');
      case 'solver': return t('taskTypeSolver');
      case 'document': return t('taskTypeDocument');
      case 'chat': return t('taskTypeChat');
      default: return 'Task';
    }
  }
  
  const getTaskTypeStyle = (type: CompletedTask['type']) => {
    switch(type) {
        case 'pathway': return 'bg-purple-200 text-purple-800';
        case 'solver': return 'bg-green-200 text-green-800';
        case 'document': return 'bg-orange-200 text-orange-800';
        case 'chat': return 'bg-cyan-200 text-cyan-800';
        default: return 'bg-gray-200 text-gray-800';
    }
  }

  const RecommendationCard = ({ title, description, onClick }: { title: string, description: string, onClick: () => void }) => (
      <div className="bg-gray-50 dark:bg-slate-700 p-4 rounded-lg shadow-sm hover:shadow-md transition-shadow cursor-pointer" onClick={onClick}>
          <h4 className="font-semibold text-blue-600 dark:text-blue-400">{title}</h4>
          <p className="text-sm text-gray-600 dark:text-slate-300">{description}</p>
      </div>
  );

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold mb-2 text-gray-800 dark:text-slate-200">
        {t('welcomeMessage')} {currentUser.name}!
      </h2>
      <p className="text-gray-600 dark:text-slate-300 mb-8">{t('dashboardTitle')}</p>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Completed Tasks - Takes 2/3 width on desktop */}
        <div className="md:col-span-2">
          <h3 className="text-xl font-semibold mb-4">{t('completedTasksTitle')}</h3>
          <div className="space-y-4 max-h-96 overflow-y-auto pr-4">
            {currentUser.completedTasks.length > 0 ? (
              currentUser.completedTasks.map(task => (
                <div key={task.id} className="bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm">
                  <div className="flex justify-between items-start">
                    <div>
                        <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${getTaskTypeStyle(task.type)}`}>
                           {getTaskTypeDisplay(task.type)}
                        </span>
                        <h4 className="font-semibold mt-2">{task.title}</h4>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-slate-400 whitespace-nowrap">{new Date(task.dateCompleted).toLocaleDateString()}</p>
                  </div>
                  <p className="text-sm text-gray-600 dark:text-slate-300 mt-2 truncate">{task.content}</p>
                </div>
              ))
            ) : (
              <p className="text-gray-500 dark:text-slate-400">{t('noTasksMessage')}</p>
            )}
          </div>
        </div>

        {/* Recommendations - Takes 1/3 width on desktop */}
        <div>
            <h3 className="text-xl font-semibold mb-4">{t('recommendationsTitle')}</h3>
            <div className="space-y-4">
               <RecommendationCard title={t('recSimplify')} description={t('recSimplifyDesc')} onClick={() => setActiveTab('simplifier')} />
               <RecommendationCard title={t('recDocument')} description={t('recDocumentDesc')} onClick={() => setActiveTab('document')} />
               <RecommendationCard title={t('recCreative')} description={t('recCreativeDesc')} onClick={() => setActiveTab('creative')} />
            </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;