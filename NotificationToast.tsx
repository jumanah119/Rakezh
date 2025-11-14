import React, { useEffect, useState } from 'react';
import type { Notification } from '../types';

interface NotificationToastProps {
  notification: Notification;
  onDismiss: (id: number) => void;
}

export const NotificationToast: React.FC<NotificationToastProps> = ({ notification, onDismiss }) => {
  const { id, icon: Icon, title, message, type = 'info' } = notification;
  const [isExiting, setIsExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      handleDismiss();
    }, 5000); // Auto-dismiss after 5 seconds

    return () => clearTimeout(timer);
  }, []);

  const handleDismiss = () => {
    setIsExiting(true);
    setTimeout(() => onDismiss(id), 300); // Wait for exit animation
  };

  const colors = {
    success: { icon: 'text-emerald-600', bg: 'bg-emerald-100' },
    error: { icon: 'text-rose-600', bg: 'bg-rose-100' },
    info: { icon: 'text-indigo-600', bg: 'bg-indigo-100' },
  };
  
  const iconColor = colors[type].icon;
  const iconBg = colors[type].bg;


  return (
    <div
      className={`
        max-w-sm w-full bg-white/90 backdrop-blur-sm shadow-lg rounded-xl pointer-events-auto ring-1 ring-black ring-opacity-5 overflow-hidden
        border border-slate-200
        transition-all duration-300 ease-in-out
        ${isExiting ? 'opacity-0 translate-y-2' : 'opacity-100 translate-y-0'}
        animate-enter
      `}
      style={{ animation: 'enter 0.3s ease-out' }}
    >
      <div className="p-4">
        <div className="flex items-start">
          <div className={`flex-shrink-0 ${iconBg} p-2 rounded-full`}>
            <Icon className={`h-6 w-6 ${iconColor}`} aria-hidden="true" />
          </div>
          <div className="mr-3 w-0 flex-1">
            <p className="text-sm font-bold text-slate-900">{title}</p>
            <p className="mt-1 text-sm text-slate-600">{message}</p>
          </div>
          <div className="mr-4 flex-shrink-0 flex">
            <button
              onClick={handleDismiss}
              className="bg-transparent rounded-md inline-flex text-slate-400 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-white focus:ring-indigo-500"
            >
              <span className="sr-only">Close</span>
              <svg className="h-5 w-5" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      </div>
      <style>{`
        @keyframes enter {
          from {
            opacity: 0;
            transform: translateY(1rem);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};