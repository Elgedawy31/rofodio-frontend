import React, { useRef, useEffect } from "react";
import ReactDOM from "react-dom";
import Lightbox from "yet-another-react-lightbox";
import "yet-another-react-lightbox/styles.css";
import { modalEventManager } from "./ModalEventManager";

interface PreviewProps {
    open: boolean;
    setOpen: React.Dispatch<React.SetStateAction<boolean>>;
    imageUrl: string;
}

const PreviewImage = ({ open, setOpen, imageUrl }: PreviewProps) => {

    // Add/remove lightbox-active class to document body
    useEffect(() => {
        if (open) {
            modalEventManager.setLightboxActive(true);

            document.body.classList.add('lightbox-active');

            // Create a transparent overlay to intercept clicks
            const overlay = document.createElement('div');
            overlay.id = 'lightbox-event-shield';
            overlay.style.position = 'fixed';
            overlay.style.top = '0';
            overlay.style.left = '0';
            overlay.style.width = '100vw';
            overlay.style.height = '100vh';
            overlay.style.zIndex = '9999'; // Just under the lightbox
            document.body.appendChild(overlay);

            // Disable scrolling on body while lightbox is open
            document.body.style.overflow = 'hidden';

            return () => {
                // Small delay to ensure modal doesn't get closed
                setTimeout(() => {
                    modalEventManager.setLightboxActive(false);

                    document.body.classList.remove('lightbox-active');
                    document.body.style.overflow = '';
                    const shield = document.getElementById('lightbox-event-shield');
                    if (shield) document.body.removeChild(shield);
                }, 100);
            };
        }
    }, [open]);

    // Handle closing with a delay to prevent event issues
    const handleClose = () => {
        // Add a slight delay before actually closing
        setTimeout(() => {
            setOpen(false);
        }, 50);
    };

    if (!open) return null;

    // Use createPortal to render outside the React hierarchy
    return ReactDOM.createPortal(
        <div
            className="lightbox-isolation-layer"
            style={{
                position: 'fixed',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                zIndex: 10000,
                pointerEvents: open ? 'auto' : 'none',
            }}
            onClick={(e) => e.stopPropagation()}
            onMouseDown={(e) => e.stopPropagation()}
            onMouseUp={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
        >
            <Lightbox
                open={open}
                close={handleClose}
                slides={[{ src: imageUrl }]}
                render={{
                    buttonPrev: () => null,
                    buttonNext: () => null,
                }}
                controller={{
                    closeOnBackdropClick: true,
                }}
                styles={{
                    container: { backgroundColor: "rgba(0, 0, 0, 0.9)" },
                }}
            />
        </div>,
        document.body
    );
};

export default PreviewImage;