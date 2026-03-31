import React, { useState, useRef } from "react";
import ReactCrop, { Crop, PixelCrop } from "react-image-crop";
import "react-image-crop/dist/ReactCrop.css";

interface ImageEditorProps {
    image: string | any;
    onSave: (blob: Blob) => void;
    onCancel: () => void;
}

export default function ImageEditor({
    image,
    onSave,
    onCancel,
}: ImageEditorProps) {
    const [error, setError] = useState<string | null>(null);
    const [crop, setCrop] = useState<Crop>({
        unit: "%",
        width: 90,
        height: 90,
        x: 5,
        y: 5,
    });
    const [completedCrop, setCompletedCrop] = useState<PixelCrop | null>(null);
    const imgRef = useRef<HTMLImageElement | null>(null);

    const onImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
        setCrop({
            unit: "%",
            width: 90,
            height: 90,
            x: 5,
            y: 5,
        });
    };

    const createCroppedImage = async (): Promise<Blob | null> => {
        if (!completedCrop || !imgRef.current) return null;

        const canvas = document.createElement("canvas");
        const scaleX = imgRef.current.naturalWidth / imgRef.current.width;
        const scaleY = imgRef.current.naturalHeight / imgRef.current.height;

        canvas.width = completedCrop.width;
        canvas.height = completedCrop.height;

        const ctx = canvas.getContext("2d");
        if (!ctx) return null;

        ctx.drawImage(
            imgRef.current,
            completedCrop.x * scaleX,
            completedCrop.y * scaleY,
            completedCrop.width * scaleX,
            completedCrop.height * scaleY,
            0,
            0,
            completedCrop.width,
            completedCrop.height
        );

        return new Promise<Blob | null>((resolve) => {
            canvas.toBlob(
                (blob) => {
                    resolve(blob);
                },
                "image/jpeg",
                1
            );
        });
    };

    const handleSave = async () => {
        setError(null);

        if (!completedCrop || !imgRef.current) {
            setError("Please crop the image before saving");
            return;
        }

        // Check if crop dimensions are too small
        if (completedCrop.width < 10 || completedCrop.height < 10) {
            setError("Crop area is too small. Please make a larger selection.");
            return;
        }

        const croppedImage = await createCroppedImage();
        if (!croppedImage) {
            setError("Failed to create cropped image. Please try again.");
            return;
        }

        onSave(croppedImage);
    };

    return (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-auto mx-4">
                <h3 className="text-lg font-semibold mb-2 dark:text-white">
                    Edit Profile Picture{" "}
                    <span className="text-gray-500 text-sm font-light">
                        drag to crop your photo
                    </span>
                </h3>
                {error && (
                    <div className="mb-4 p-2 text-sm text-red-600 bg-red-100 dark:bg-red-900/30 dark:text-red-400 rounded">
                        {error}
                    </div>
                )}

                <div className="relative">
                    <ReactCrop
                        crop={crop}
                        onChange={(c) => setCrop(c)}
                        onComplete={(c) => setCompletedCrop(c)}
                        aspect={1}
                        circularCrop
                    >
                        <img
                            ref={imgRef}
                            src={image}
                            onLoad={onImageLoad}
                            className="max-h-[60vh] mx-auto"
                            alt="Crop preview"
                        />
                    </ReactCrop>
                </div>

                <div className="flex justify-end gap-3 mt-4">
                    <button
                        onClick={onCancel}
                        className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={handleSave}
                        className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-md hover:bg-primary-700"
                    >
                        Save
                    </button>
                </div>
            </div>
        </div>
    );
}
