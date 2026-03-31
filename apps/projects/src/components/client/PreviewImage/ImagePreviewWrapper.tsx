import React, { useState, useEffect } from 'react';
import PreviewImage from './PreviewImage';


interface ImagePreviewWrapperProps {
    open: boolean;
    setOpen: React.Dispatch<React.SetStateAction<boolean>>;
    imageUrl: string;
    onLightboxOpen?: () => void;
    onLightboxClose?: () => void;
}

const ImagePreviewWrapper: React.FC<ImagePreviewWrapperProps> = ({
    open,
    setOpen,
    imageUrl,
    onLightboxOpen,
    onLightboxClose
}) => {
    // Track lightbox state
    const [isLightboxActive, setIsLightboxActive] = useState(false);

    // When lightbox opens or closes
    useEffect(() => {
        if (open && !isLightboxActive) {
            setIsLightboxActive(true);
            onLightboxOpen?.();
        } else if (!open && isLightboxActive) {
            setIsLightboxActive(false);
            onLightboxClose?.();
        }
    }, [open, isLightboxActive, onLightboxOpen, onLightboxClose]);

    // Custom handler for lightbox close
    const handleLightboxClose = () => {
        setOpen(false);
    };

    return (
        <PreviewImage
            open={open}
            setOpen={handleLightboxClose}
            imageUrl={imageUrl}
        />
    );
};

export default ImagePreviewWrapper;