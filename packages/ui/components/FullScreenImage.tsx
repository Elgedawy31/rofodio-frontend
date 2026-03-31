import React, { useState, useEffect } from 'react';
import { X, Download } from 'lucide-react';

interface FullScreenImageProps {
    src: string;
    alt: string;
    onClose: () => void;
}

const FullScreenImage: React.FC<FullScreenImageProps> = ({ src, alt, onClose }) => {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // Set visible after component mounts for animation
        setIsVisible(true);

        // Prevent body scrolling when modal is open
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'auto';
        };
    }, []);

    const handleClose = () => {
        setIsVisible(false);
        setTimeout(onClose, 300); // Wait for animation to complete
    };
    const handleDownload = (): void => {
        const link = document.createElement('a');
        link.href = src;
        link.download = src.split('/').pop() || 'image';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div
            className={`fixed inset-0 z-[100] flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm transition-all duration-300 ease-in-out ${isVisible ? 'opacity-100' : 'opacity-0'
                }`}
            onClick={handleClose}
        >
            <div className="relative w-full h-full flex items-center justify-center">
                {/* Container with light background in dark mode to ensure black images are visible */}
                <div className="p-1 rounded-lg dark:bg-gray-600 bg-transparent dark:bg-opacity-20 transition-all duration-300 ease-in-out">
                    <img
                        src={src}
                        alt={alt}
                        className={`max-h-[90vh] max-w-[100vw] w-auto h-auto object-contain transition-all duration-300 ease-in-out ${isVisible ? 'scale-100' : 'scale-95'
                            }`}
                        style={{
                            filter: 'drop-shadow(0 0 10px rgba(255, 255, 255, 0.3))',
                        }}
                    />
                </div>
                <div className="absolute top-6 right-6 flex space-x-4 z-10">
                    <button
                        onClick={(e: React.MouseEvent<HTMLButtonElement>) => {
                            e.stopPropagation();
                            handleDownload();
                        }}
                        className="p-3 dark:bg-gray-800 bg-gray-200 bg-opacity-80 rounded-full dark:text-white text-gray-900 hover:bg-opacity-100 transition-all duration-200 transform hover:scale-105 hover:rotate-12 focus:outline-none focus:ring-2 focus:ring-white shadow-lg"
                        aria-label="Download image"
                    >
                        <Download size={20} />
                    </button>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            handleClose();
                        }}
                        className="p-3 dark:bg-gray-800 bg-gray-200 bg-opacity-80 rounded-full dark:text-white text-gray-900 hover:bg-opacity-100 transition-all duration-200 transform hover:scale-105 hover:rotate-12 focus:outline-none focus:ring-2 focus:ring-white shadow-lg"
                        aria-label="Close fullscreen view"
                    >
                        <X size={20} />
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FullScreenImage;
