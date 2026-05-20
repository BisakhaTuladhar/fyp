'use client';
import { useState } from 'react';
import { X, ChevronLeft, ChevronRight, Image as ImageIcon } from 'lucide-react';

export default function GuideGallery({ media = [] }) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Filter only images for the gallery
  const images = (media || []).filter(m => m && m.type === 'image' && m.url);

  if (images.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 px-4 bg-gray-50 rounded-xl border border-gray-200 border-dashed">
        <ImageIcon className="w-10 h-10 text-gray-400 mb-2" />
        <p className="text-gray-500 text-sm font-medium">No gallery photos uploaded matching criteria.</p>
      </div>
    );
  }

  const openLightbox = (index) => {
    setCurrentIndex(index);
    setLightboxOpen(true);
    document.body.style.overflow = 'hidden';
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
    document.body.style.overflow = 'auto';
  };

  const nextImage = () => setCurrentIndex((prev) => (prev + 1) % images.length);
  const prevImage = () => setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);

  return (
    <>
      {/* Grid Layout taking up to 5 images visually like Airbnb */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-2 rounded-xl overflow-hidden h-[300px] md:h-[400px]">
        {/* Main large image */}
        <div 
          className="md:col-span-2 row-span-2 relative cursor-pointer group"
          onClick={() => openLightbox(0)}
        >
          <img 
            src={images[0].url} 
            alt={images[0].caption || 'Gallery image'} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
        </div>

        {/* Smaller images */}
        {images.slice(1, 5).map((img, i) => (
          <div 
            key={i} 
            className="hidden md:block relative cursor-pointer group"
            onClick={() => openLightbox(i + 1)}
          >
            <img 
              src={img.url} 
              alt={img.caption || 'Gallery image'} 
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
            
            {/* Show +N overlay on the last image if there are more */}
            {i === 3 && images.length > 5 && (
              <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                <span className="text-white text-xl font-bold">+{images.length - 5}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-[100] bg-black/95 flex items-center justify-center">
          <button 
            onClick={closeLightbox}
            className="absolute top-6 right-6 text-white hover:text-gray-300 transition-colors bg-black/50 rounded-full p-2"
          >
            <X className="w-6 h-6" />
          </button>
          
          <div className="absolute top-6 left-6 text-white text-sm font-medium bg-black/50 px-4 py-2 rounded-full">
            {currentIndex + 1} / {images.length}
          </div>

          <button 
            onClick={prevImage}
            className="absolute left-6 text-white hover:text-gray-300 transition-colors bg-black/50 rounded-full p-3"
          >
            <ChevronLeft className="w-8 h-8" />
          </button>

          <img 
            src={images[currentIndex].url} 
            alt="Expanded gallery view" 
            className="max-h-[90vh] max-w-[90vw] object-contain select-none"
          />

          <button 
            onClick={nextImage}
            className="absolute right-6 text-white hover:text-gray-300 transition-colors bg-black/50 rounded-full p-3"
          >
            <ChevronRight className="w-8 h-8" />
          </button>

          {images[currentIndex].caption && (
            <div className="absolute bottom-6 left-0 right-0 text-center">
              <span className="bg-black/80 text-white px-6 py-3 rounded-full text-sm font-medium">
                {images[currentIndex].caption}
              </span>
            </div>
          )}
        </div>
      )}
    </>
  );
}
