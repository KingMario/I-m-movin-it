import React, { useRef, useState } from 'react';

interface PicturePreviewProps {
  imagePath: string;
  setAspectRatio: (aspectRatio: number) => void;
}

export const PicturePreview: React.FC<PicturePreviewProps> = ({
  imagePath,
  setAspectRatio,
}) => {
  const [showPreview, setShowPreview] = useState(false);
  const previewRef = useRef<HTMLImageElement | null>(null);

  const handleShowPreview = () => setShowPreview(true);
  const handleHidePreview = () => setShowPreview(false);

  return (
    <div className="relative">
      <div
        onMouseEnter={handleShowPreview}
        onMouseLeave={handleHidePreview}
        onFocus={handleShowPreview}
        onBlur={handleHidePreview}
        tabIndex={0}
        role="button"
        aria-label="Show full image preview"
        className="w-10 h-10 object-cover rounded shadow cursor-pointer border border-sky-300 bg-[#eee] focus:outline-none focus:ring-2 focus:ring-sky-500 focus:ring-offset-2"
      >
        <img
          src={imagePath}
          alt="preview"
          className="w-full h-full object-cover rounded"
        />
      </div>

      <div
        className={
          showPreview
            ? 'absolute z-30 flex pointer-events-none top-10 right-0'
            : 'hidden'
        }
        role="tooltip"
        aria-live="polite"
      >
        <img
          ref={previewRef}
          src={imagePath}
          alt="full preview"
          className="max-w-[268px] h-auto object-contain rounded-lg shadow-lg border border-sky-400 bg-white"
          onLoad={(e) => {
            const img = e.currentTarget;
            if (img.naturalWidth && img.naturalHeight) {
              setAspectRatio(img.naturalWidth / img.naturalHeight);
            }
          }}
        />
      </div>
    </div>
  );
};
