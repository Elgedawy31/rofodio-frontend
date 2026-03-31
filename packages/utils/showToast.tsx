import { toast } from 'react-hot-toast';
import type { Toast, ValueOrFunction } from 'react-hot-toast';
import { AlertCircle, MessageSquareMore } from 'lucide-react';
import type { ReactElement, ReactNode } from 'react';

// Define strict types for toast messages
type ToastMessage =
    | string
    | ReactElement
    | (() => ReactElement)
    | ((t: Toast) => ReactElement);

const showToast = (
    message: ToastMessage,
    type?: string
): void => {
    const baseStyles = {
        padding: "12px 16px",
        borderRadius: "12px",
        fontSize: "14px",
        maxWidth: "400px",
        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
        backdropFilter: "blur(8px)",
    };

    switch (type) {
        case "warning":
            toast(message, {
                icon: <AlertCircle size={18} color="#F59E0B" />,
                style: {
                    ...baseStyles,
                    background: "rgba(254, 252, 232, 0.95)",
                    color: "#333",
                    border: "1px solid rgba(245, 158, 11, 0.2)",
                },
            });
            break;

        case "message":
            toast(message, {
                icon: <MessageSquareMore size={18} color="#6366F1" />,
                style: {
                    ...baseStyles,
                    background: "rgba(238, 242, 255, 0.95)",
                    color: "#333",
                    border: "1px solid rgba(99, 102, 241, 0.2)",
                },
            });
            break;

        default:
            if (type === "success" || type === "error" || type === "loading") {
                // Type-safe handling for built-in types
                if (typeof message === 'string' || typeof message === 'function') {
                    (toast[type] as (msg: ValueOrFunction<ReactNode, Toast>) => void)(message);
                } else {
                    toast(message as ReactElement);
                }
            } else {
                toast(message as ReactElement);
            }
    }
};

export default showToast;