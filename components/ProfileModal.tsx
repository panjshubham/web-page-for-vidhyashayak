import React from 'react';
import { User, CompletedTask } from '../contexts/AuthContext';
import { useLanguage } from '../contexts/LanguageContext';

interface ProfileModalProps {
  user: User;
  onClose: () => void;
}

const ProfileModal: React.FC<ProfileModalProps> = ({ user, onClose }) => {
  const { t } = useLanguage();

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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-6 w-full max-w-2xl transform transition-all" role="dialog" aria-modal="true" aria-labelledby="profile-modal-title">
        <div className="flex justify-between items-center pb-3 border-b border-gray-200 dark:border-slate-700">
            <h2 id="profile-modal-title" className="text-2xl font-bold text-gray-800 dark:text-slate-200">{t('profileTitle')}</h2>
            <button onClick={onClose} className="p-1 rounded-full hover:bg-gray-200 dark:hover:bg-slate-700" aria-label="Close profile">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-gray-600 dark:text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
        
        <div className="my-6 text-gray-700 dark:text-slate-300">
          <p><span className="font-semibold">{t('nameLabel')}:</span> {user.name}</p>
          <p><span className="font-semibold">{t('emailLabel')}:</span> {user.email}</p>
        </div>

        <h3 className="text-xl font-semibold mb-4 text-gray-800 dark:text-slate-200">{t('profileTasksTitle')}</h3>
        <div className="space-y-4 max-h-64 overflow-y-auto pr-4 border-t border-gray-200 dark:border-slate-700 pt-4">
          {user.completedTasks.length > 0 ? (
            user.completedTasks.map(task => (
              <div key={task.id} className="bg-gray-50 dark:bg-slate-900 p-4 rounded-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <span className={`inline-block px-2 py-1 text-xs font-semibold rounded-full ${getTaskTypeStyle(task.type)}`}>
                      {getTaskTypeDisplay(task.type)}
                    </span>
                    <h4 className="font-semibold mt-2 text-gray-800 dark:text-slate-200">{task.title}</h4>
                  </div>
                  <p className="text-xs text-gray-500 dark:text-slate-300 whitespace-nowrap ml-4">{new Date(task.dateCompleted).toLocaleDateString()}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="text-gray-500 dark:text-slate-300">{t('profileNoTasks')}</p>
          )}
        </div>

        <div className="mt-6 text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            {t('profileCloseButton')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProfileModal;