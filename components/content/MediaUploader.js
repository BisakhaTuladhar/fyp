import { useState, useRef } from 'react';
import { UploadCloud, X, Loader2, Image as ImageIcon, Video } from 'lucide-react';
import uploadService from '../../lib/services/uploadService';
import { useToast } from '../../context/ToastContext';

export default function MediaUploader({ 
  onUploadSuccess, 
  maxFiles = 5, 
  acceptedTypes = ['image/jpeg', 'image/png', 'image/webp', 'video/mp4'],
  existingMedia = []
}) {
  const [media, setMedia] = useState(existingMedia);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef(null);
  const toast = useToast();

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragging(true);
    } else if (e.type === 'dragleave') {
      setIsDragging(false);
    }
  };

  const validateFiles = (files) => {
    if (media.length + files.length > maxFiles) {
      toast.error(`Maximum ${maxFiles} files allowed`);
      return false;
    }
    for (let file of files) {
      if (!acceptedTypes.includes(file.type)) {
        toast.error(`${file.name} is not a supported format.`);
        return false;
      }
      const isVideo = file.type.startsWith('video/');
      const maxSize = isVideo ? 50 * 1024 * 1024 : 5 * 1024 * 1024; // 50MB video, 5MB image
      if (file.size > maxSize) {
        toast.error(`${file.name} exceeds the size limit (${isVideo ? '50MB' : '5MB'}).`);
        return false;
      }
    }
    return true;
  };

  const processUploads = async (files) => {
    if (!validateFiles(files)) return;

    setIsUploading(true);
    setProgress(0);
    const newMediaArr = [...media];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const isVideo = file.type.startsWith('video/');
        
        let res;
        const config = {
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
            setProgress(percentCompleted);
          }
        };

        if (isVideo) {
          res = await uploadService.uploadVideo(file, config);
        } else {
          res = await uploadService.uploadImage(file, config);
        }

        // The API returns urls depending on single vs multiple
        const uploadedUrls = isVideo ? [res.data.url] : res.data.urls;
        
        uploadedUrls.forEach(url => {
          newMediaArr.push({
            url: url,
            type: isVideo ? 'video' : 'image',
            caption: ''
          });
        });
      }

      setMedia(newMediaArr);
      onUploadSuccess(newMediaArr);
      toast.success('Media uploaded successfully!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to upload media');
    } finally {
      setIsUploading(false);
      setProgress(0);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processUploads(Array.from(e.dataTransfer.files));
    }
  };

  const handleChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      processUploads(Array.from(e.target.files));
    }
  };

  const removeMedia = (index) => {
    const updated = [...media];
    updated.splice(index, 1);
    setMedia(updated);
    onUploadSuccess(updated);
  };

  return (
    <div className="w-full">
      <div 
        className={`relative border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
          isDragging ? 'border-primary-500 bg-primary-50' : 'border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-gray-400'
        } ${media.length >= maxFiles ? 'opacity-50 pointer-events-none' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !isUploading && media.length < maxFiles && fileInputRef.current?.click()}
      >
        <input 
          type="file" 
          ref={fileInputRef} 
          className="hidden" 
          multiple={maxFiles > 1}
          accept={acceptedTypes.join(',')}
          onChange={handleChange}
          disabled={isUploading || media.length >= maxFiles}
        />
        
        {isUploading ? (
          <div className="flex flex-col items-center justify-center space-y-4">
            <Loader2 className="w-10 h-10 text-primary-500 animate-spin" />
            <div className="text-sm font-medium text-gray-700">Uploading... {progress}%</div>
            <div className="w-full max-w-xs bg-gray-200 rounded-full h-2">
              <div className="bg-primary-600 h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }}></div>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center space-y-2">
            <div className="p-4 bg-white rounded-full shadow-sm mb-2">
              <UploadCloud className="w-8 h-8 text-primary-500" />
            </div>
            <p className="text-sm font-medium text-gray-900">
              <span className="text-primary-600">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-gray-500">
              SVG, PNG, JPG or MP4 (max. {maxFiles} files)
            </p>
          </div>
        )}
      </div>

      {media.length > 0 && (
        <div className="mt-4 space-y-3">
          <h4 className="text-sm font-medium text-gray-700">Attached Media ({media.length}/{maxFiles})</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {media.map((item, index) => (
              <div key={index} className="relative group rounded-lg overflow-hidden border border-gray-200 aspect-[4/3]">
                {item.type === 'video' ? (
                  <div className="w-full h-full bg-gray-900 flex items-center justify-center relative">
                    <Video className="w-8 h-8 text-white absolute opacity-50 z-10" />
                    <video src={item.url} className="w-full h-full object-cover opacity-70" />
                  </div>
                ) : (
                  <img src={item.url} alt="upload preview" className="w-full h-full object-cover" />
                )}
                
                <button 
                  type="button"
                  onClick={(e) => { e.stopPropagation(); removeMedia(index); }}
                  className="absolute top-2 right-2 bg-black/50 hover:bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
