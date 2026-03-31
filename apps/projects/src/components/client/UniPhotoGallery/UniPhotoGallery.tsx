import React, { useState, useCallback, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ImagePreviewWrapper from '../PreviewImage/ImagePreviewWrapper';

export interface Photo {
  url: string;
  alt?: string;
  thumbnail?: string;
}

interface UniPhotoGalleryProps {
  photos: Photo[];
  className?: string;
  initialIndex?: number;
  showThumbnails?: boolean;
  thumbnailsPosition?: 'bottom' | 'top';
  autoPlay?: boolean;
  autoPlayInterval?: number;
  onPhotoChange?: (index: number) => void;
}

function UniPhotoGallery({
  photos,
  className = '',
  initialIndex = 0,
  showThumbnails = true,
  thumbnailsPosition = 'bottom',
  autoPlay = false,
  autoPlayInterval = 5000,
  onPhotoChange
}: UniPhotoGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [isLoading, setIsLoading] = useState(true);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState('');

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => {
      const next = (prev + 1) % photos.length;
      onPhotoChange?.(next);
      return next;
    });
  }, [photos.length, onPhotoChange]);

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => {
      const next = (prev - 1 + photos.length) % photos.length;
      onPhotoChange?.(next);
      return next;
    });
  }, [photos.length, onPhotoChange]);

  // Handle opening image preview
  const handleImageClick = (imageUrl: string) => {
    setPreviewImageUrl(imageUrl);
    setPreviewOpen(true);
  };

  // Auto play functionality
  useEffect(() => {
    if (!autoPlay) return;

    const interval = setInterval(handleNext, autoPlayInterval);
    return () => clearInterval(interval);
  }, [autoPlay, autoPlayInterval, handleNext]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleNext, handlePrev]);

  // Touch navigation
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    const distance = touchStart - touchEnd;
    const isLeftSwipe = distance > 50;
    const isRightSwipe = distance < -50;

    if (isLeftSwipe) handleNext();
    if (isRightSwipe) handlePrev();
  };

  const thumbnailsContent = showThumbnails && (
    <div className="flex gap-2 overflow-x-auto p-2 scrollbar-hide">
      {photos.map((photo, index) => (
        <button
          key={index}
          onClick={() => {
            setCurrentIndex(index);
            onPhotoChange?.(index);
          }}
          className={`flex-shrink-0 transition-all duration-200 ${index === currentIndex
            ? 'ring-2 ring-primary ring-offset-2'
            : 'opacity-50 hover:opacity-100'
            }`}
          aria-label={`View photo ${index + 1}`}
        >
          <img
            src={photo?.thumbnail || photo?.url}
            alt={photo.alt || `Thumbnail ${index + 1}`}
            className="w-16 h-16 object-cover rounded-md"
            loading="lazy"
          />
        </button>
      ))}
    </div>
  );

  return (
    <div className={`relative ${className}`}>
      {/* Image Lightbox Preview */}
      <ImagePreviewWrapper
        open={previewOpen}
        setOpen={setPreviewOpen}
        imageUrl={previewImageUrl}
        onLightboxOpen={() => {
          // Tell parent modal to temporarily disable outside click closing
          document.body.classList.add('lightbox-active');
        }}
        onLightboxClose={() => {
          // Re-enable outside click closing
          document.body.classList.remove('lightbox-active');
        }}
      />
      {/* Main Gallery */}
      <div
        className="relative overflow-hidden rounded-lg bg-gray-100"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Loading Indicator */}
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {/* Current Image */}
        <img
          src={photos[currentIndex]?.url}
          alt={photos[currentIndex]?.alt || `Photo ${currentIndex + 1}`}
          className="w-full aspect-video object-cover transition-opacity duration-300 cursor-pointer"
          onLoad={() => setIsLoading(false)}
          style={{ opacity: isLoading ? 0 : 1 }}
          onClick={() => handleImageClick(photos[currentIndex]?.url)}

        />

        {/* Navigation Buttons */}
        <button
          onClick={handlePrev}
          className="absolute left-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
          aria-label="Previous photo"
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={handleNext}
          className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
          aria-label="Next photo"
        >
          <ChevronRight className="w-6 h-6" />
        </button>

        {/* Photo Counter */}
        <div className="absolute bottom-2 right-2 px-3 py-1 rounded-full bg-black/50 text-white text-sm">
          {currentIndex + 1} / {photos.length}
        </div>
      </div>

      {/* Thumbnails */}
      {thumbnailsPosition === 'top' && thumbnailsContent}
      {thumbnailsPosition === 'bottom' && thumbnailsContent}
    </div>
  );
}

export default UniPhotoGallery;