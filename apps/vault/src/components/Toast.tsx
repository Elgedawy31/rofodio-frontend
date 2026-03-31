import React, { useEffect } from 'react';
import { MessageSquareMore, AlertTriangle, XCircle, CheckCircle, Info, X } from 'lucide-react';

interface ToastProps {
  children: React.ReactNode;
  className?: string;
  type: 'warning' | 'error' | 'success' | 'message' | string;
  open: boolean;
  setOpen: (open: boolean) => void;
}

const Toast: React.FC<ToastProps> = ({ children, className, type, open, setOpen }) => {
  const typeIcon = (type: string) => {
    switch (type) {
      case 'warning':
        return <AlertTriangle size={16} className="shrink-0 opacity-80 mt-[3px] mr-3" />;
      case 'error':
        return <XCircle size={16} className="shrink-0 opacity-80 mt-[3px] mr-3" />;
      case 'success':
        return <CheckCircle size={16} className="shrink-0 opacity-80 mt-[3px] mr-3" />;
      case 'message':
        return <MessageSquareMore size={16} className="shrink-0 opacity-80 mt-[3px] mr-3" />;
      default:
        return <Info size={16} className="shrink-0 opacity-80 mt-[3px] mr-3" />;
    }
  };

  const typeColor = (type: string) => {
    switch (type) {
      case 'warning':
        return 'bg-yellow-500';
      case 'error':
        return 'bg-red-500';
      case 'success':
        return 'bg-green-500';
      default:
        return 'bg-primary-500';
    }
  };

  useEffect(() => {
    const time = type === 'message' ? 15000 : 5000;
    if (open == true) {
      setTimeout(() => {
        setOpen(false);
      }, time);
    }
  }, [open, setOpen, type]);

  return (
    <>
      {open && (
        <div className={className} role="alert">
          <div
            className={`inline-flex min-w-80 px-4 py-2 rounded-lg text-sm text-white ${typeColor(
              type
            )}`}
          >
            <div className="flex w-full justify-between items-center">
              <div className="flex">
                {typeIcon(type)}
                <div className="font-medium">{children}</div>
              </div>
              <button
                className="opacity-60 hover:opacity-70 ml-3 mt-[3px]"
                onClick={() => setOpen(false)}
              >
                <div className="sr-only">Close</div>
                <X size={16} className="fill-current" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Toast;
