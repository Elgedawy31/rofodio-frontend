import React from "react";
import { Toaster } from "react-hot-toast";
import { CheckCircle, XCircle, Info } from "lucide-react";

const ToastProvider = () => {
    return <Toaster
        position="bottom-right"
        toastOptions={{
            duration: 4000,
            style: {
                background: "rgba(255, 255, 255, 0.95)",
                color: "#333",
                padding: "12px 16px",
                borderRadius: "12px",
                fontSize: "14px",
                maxWidth: "400px",
                boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
                border: "1px solid rgba(0, 0, 0, 0.05)",
                backdropFilter: "blur(8px)",
            },
            success: {
                icon: <CheckCircle size={18} color="#10B981" />,
                style: {
                    background: "rgba(240, 253, 244, 0.95)",
                    border: "1px solid rgba(16, 185, 129, 0.2)",
                },
            },
            error: {
                icon: <XCircle size={18} color="#EF4444" />,
                style: {
                    background: "rgba(254, 242, 242, 0.95)",
                    border: "1px solid rgba(239, 68, 68, 0.2)",
                },
            },
            loading: {
                icon: <Info size={18} color="#3B82F6" />,
                style: {
                    background: "rgba(239, 246, 255, 0.95)",
                    border: "1px solid rgba(59, 130, 246, 0.2)",
                },
            },
        }}
    />
}

export default ToastProvider;