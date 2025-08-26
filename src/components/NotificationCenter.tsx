import React, { useState, useEffect } from 'react';
import { Bell, X, AlertTriangle, Info, CheckCircle, Clock } from 'lucide-react';
import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';

interface Notification {
  id: string;
  type: 'warning' | 'info' | 'success' | 'error';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  action?: {
    label: string;
    onClick: () => void;
  };
}

export const NotificationCenter: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const { getLowStockProducts, getExpiringProducts, sales, currentUser, settings } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    const generateNotifications = () => {
      const newNotifications: Notification[] = [];
      
      // Low stock notifications (admin only)
      if (currentUser?.role === 'admin') {
        const lowStockProducts = getLowStockProducts();
        if (lowStockProducts.length > 0) {
          newNotifications.push({
            id: `low-stock-${Date.now()}`,
            type: 'warning',
            title: 'Low Stock Alert',
            message: `${lowStockProducts.length} products are running low on stock`,
            timestamp: new Date(),
            read: false,
            action: {
              label: 'View Inventory',
              onClick: () => {
                navigate('/inventory?filter=low-stock');
                setIsOpen(false);
              },
            },
          });
        }

        // Expiring products notifications (admin only)
        const expiringProducts = getExpiringProducts();
        if (expiringProducts.length > 0) {
          newNotifications.push({
            id: `expiring-products-${Date.now()}`,
            type: 'error',
            title: 'Products Expiring Soon',
            message: `${expiringProducts.length} products will expire within 30 days`,
            timestamp: new Date(),
            read: false,
            action: {
              label: 'View Inventory',
              onClick: () => {
                navigate('/inventory?filter=expiring');
                setIsOpen(false);
              },
            },
          });
        }
      }

      // Daily sales summary (all roles)
      const today = new Date().toDateString();
      const todaySales = sales.filter(
        (sale) => new Date(sale.createdAt).toDateString() === today && sale.paymentStatus === 'paid'
      );
      if (todaySales.length > 0) {
        const totalRevenue = todaySales.reduce((sum, sale) => sum + sale.totalAmount, 0);
        newNotifications.push({
          id: `daily-summary-${today}`,
          type: 'info',
          title: 'Daily Sales Summary',
          message: `Today: ${todaySales.length} orders, ${settings.currency}${totalRevenue.toFixed(2)} revenue`,
          timestamp: new Date(),
          read: false,
        });
      }

      // Failed payment notifications (all roles)
      const failedPayments = sales.filter((sale) => sale.paymentStatus === 'failed');
      if (failedPayments.length > 0) {
        newNotifications.push({
          id: `payment-failed-${Date.now()}`,
          type: 'error',
          title: 'Payment Failure',
          message: `${failedPayments.length} payments have failed. Please review invoices.`,
          timestamp: new Date(),
          read: false,
          action: {
            label: 'View Reports',
            onClick: () => {
              navigate('/reports?filter=failed');
              setIsOpen(false);
            },
          },
        });
      }

      // Only update if notifications have changed
      setNotifications((prev) => {
        const prevIds = prev.map((n) => n.id);
        const newIds = newNotifications.map((n) => n.id);
        if (prevIds.length !== newIds.length || !prevIds.every((id, i) => id === newIds[i])) {
          return newNotifications;
        }
        return prev;
      });
    };

    generateNotifications();
    const interval = setInterval(generateNotifications, 300000); // Run every 5 minutes

    return () => clearInterval(interval);
  }, [getLowStockProducts, getExpiringProducts, sales, currentUser, settings, navigate]);

  const markAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((notif) => (notif.id === id ? { ...notif, read: true } : notif))
    );
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((notif) => ({ ...notif, read: true })));
  };

  const removeNotification = (id: string) => {
    setNotifications((prev) => prev.filter((notif) => notif.id !== id));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  const getIcon = (type: Notification['type']) => {
    switch (type) {
      case 'warning':
        return <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-500" />;
      case 'error':
        return <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5 text-red-500" />;
      case 'success':
        return <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-500" />;
      case 'info':
      default:
        return <Info className="h-4 w-4 sm:h-5 sm:w-5 text-blue-500" />;
    }
  };

  const formatTime = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days}d ago`;
    if (hours > 0) return `${hours}h ago`;
    if (minutes > 0) return `${minutes}m ago`;
    return 'Just now';
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors relative"
      >
        <Bell className="h-4 w-4 sm:h-5 sm:w-5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center text-[10px] sm:text-xs">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 z-50 max-h-[80vh] overflow-hidden">
          <div className="p-3 sm:p-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white">
                Notifications
              </h3>
              <div className="flex items-center space-x-2">
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-xs sm:text-sm text-blue-600 hover:text-blue-800"
                  >
                    Mark all read
                  </button>
                )}
                <button
                  onClick={() => setIsOpen(false)}
                  className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>

          <div className="max-h-80 sm:max-h-96 overflow-y-auto">
            {notifications.length === 0 ? (
              <div className="p-6 sm:p-8 text-center">
                <Bell className="h-10 w-10 sm:h-12 sm:w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400">No notifications</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {notifications.map((notification) => (
                  <div
                    key={notification.id}
                    className={`p-3 sm:p-4 hover:bg-gray-50 dark:hover:bg-gray-700 ${
                      !notification.read ? 'bg-blue-50 dark:bg-blue-900/20' : ''
                    }`}
                  >
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 mt-1">
                        {getIcon(notification.type)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                            {notification.title}
                          </p>
                          <button
                            onClick={() => removeNotification(notification.id)}
                            className="p-1 hover:bg-gray-200 dark:hover:bg-gray-600 rounded ml-2"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </div>
                        <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-1">
                          {notification.message}
                        </p>
                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center space-x-1 text-xs text-gray-500 dark:text-gray-400">
                            <Clock className="h-3 w-3" />
                            <span>{formatTime(notification.timestamp)}</span>
                          </div>
                          {notification.action && (
                            <button
                              onClick={() => {
                                notification.action!.onClick();
                                markAsRead(notification.id);
                              }}
                              className="text-xs text-blue-600 hover:text-blue-800 font-medium"
                            >
                              {notification.action.label}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};