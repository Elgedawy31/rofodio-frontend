import { toast } from 'react-hot-toast';
import type { Toast } from 'react-hot-toast';
import { AlertTriangle, MessageSquareMore, XCircle, CheckCircle, Info } from 'lucide-react';
import type { ReactElement } from 'react';

// Define strict types for toast messages
type ToastMessage = string | ReactElement | (() => ReactElement) | ((t: Toast) => ReactElement);

const showToast = (message: ToastMessage, type?: string): void => {
  const baseStyles = {
    padding: '12px 16px',
    borderRadius: '12px',
    fontSize: '14px',
    maxWidth: '400px',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
    backdropFilter: 'blur(8px)',
  };

  switch (type) {
    case 'warning':
      toast(message, {
        icon: <AlertTriangle size={18} color="#F59E0B" />,
        style: {
          ...baseStyles,
          background: 'rgba(254, 252, 232, 0.95)',
          color: '#333',
          border: '1px solid rgba(245, 158, 11, 0.2)',
        },
      });
      break;

    case 'message':
      toast(message, {
        icon: <MessageSquareMore size={18} color="#6366F1" />,
        style: {
          ...baseStyles,
          background: 'rgba(238, 242, 255, 0.95)',
          color: '#333',
          border: '1px solid rgba(99, 102, 241, 0.2)',
        },
      });
      break;

    case 'error':
      toast(message, {
        icon: <XCircle size={18} color="#EF4444" />,
        style: {
          ...baseStyles,
          background: 'rgba(254, 242, 242, 0.95)',
          color: '#333',
          border: '1px solid rgba(239, 68, 68, 0.2)',
        },
      });
      break;

    case 'success':
      toast(message, {
        icon: <CheckCircle size={18} color="#10B981" />,
        style: {
          ...baseStyles,
          background: 'rgba(236, 253, 245, 0.95)',
          color: '#333',
          border: '1px solid rgba(16, 185, 129, 0.2)',
        },
      });
      break;

    case 'loading':
      toast(message, {
        icon: <Info size={18} color="#6B7280" className="animate-spin" />,
        style: {
          ...baseStyles,
          background: 'rgba(249, 250, 251, 0.95)',
          color: '#333',
          border: '1px solid rgba(107, 114, 128, 0.2)',
        },
        duration: Infinity,
      });
      break;

    default:
      toast(message, {
        icon: <Info size={18} color="#6B7280" />,
        style: {
          ...baseStyles,
          background: 'rgba(249, 250, 251, 0.95)',
          color: '#333',
          border: '1px solid rgba(107, 114, 128, 0.2)',
        },
      });
  }
};

export default showToast;
