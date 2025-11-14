import React from 'react';
import { NotificationToast } from './NotificationToast';
import type { Notification } from '../types';

interface NotificationManagerProps {
  notifications: Notification[];
  onDismiss: (id: number) => void;
}

export const NotificationManager: React.FC<NotificationManagerProps> = ({ notifications, onDismiss }) => {
  return (
    <div
      aria-live="assertive"
      className="fixed inset-0 flex items-end px-4 py-6 pointer-events-none sm:p-6 sm:items-end z-50"
    >
      <div className="w-full flex flex-col items-start space-y-4">
        {notifications.map((notification) => (
          <NotificationToast
            key={notification.id}
            notification={notification}
            onDismiss={onDismiss}
          />
        ))}
      </div>
    </div>
  );
};
