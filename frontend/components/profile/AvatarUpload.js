import { useState, useRef } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import uploadService from '../../lib/services/uploadService';
import { useToast } from '../../context/ToastContext';

export default function AvatarUpload({ currentUrl, userName, onUploadSuccess }) {
  const [preview, setPreview] = useState(currentUrl || null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);
  const toast = useToast();

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload a valid image file');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be less than 5MB');
      return;
    }

    // Local preview immediately
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(file);

    setUploading(true);
    try {
      const res = await uploadService.uploadImage(file);
      
      const newUrl = res.data.url;
      setPreview(newUrl);
      if (onUploadSuccess) onUploadSuccess(newUrl);
      
      toast.success('Avatar updated successfully!');
    } catch (err) {
      toast.error('Failed to upload avatar. Please try again.');
      setPreview(currentUrl); // Revert on failure
    } finally {
      setUploading(false);
    }
  };

  const clearAvatar = () => {
    setPreview(null);
    if (onUploadSuccess) onUploadSuccess(''); // Or null depending on backend schema
  };

  return (
    <div className="flex flex-col items-center sm:items-start">
      <div className="relative group">
        <div className="w-32 h-32 rounded-full overflow-hidden bg-gradient-to-tr from-primary-200 to-indigo-100 flex items-center justify-center font-bold text-primary-700 text-5xl border-4 border-white shadow-subtle relative">
          {preview ? (
            <img src={preview} alt="Avatar prototype" className="w-full h-full object-cover" />
          ) : (
            <span>{userName?.charAt(0) || 'U'}</span>
          )}
          
          <div 
            onClick={() => !uploading && fileInputRef.current?.click()}
            className={`absolute inset-0 bg-black/40 flex flex-col items-center justify-center text-white cursor-pointer transition-opacity ${uploading ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}
          >
            {uploading ? (
              <Loader2 className="w-6 h-6 animate-spin text-white mb-1" />
            ) : (
              <>
                <Upload className="w-6 h-6 mb-1 text-white shadow-sm" />
                <span className="text-xs font-medium shadow-sm">Change</span>
              </>
            )}
          </div>
        </div>
        
        {preview && !uploading && (
          <button 
            type="button"
            onClick={clearAvatar}
            className="absolute top-0 right-0 bg-white rounded-full p-1 shadow-md text-gray-500 hover:text-red-500 hover:bg-red-50 transition-colors z-10"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
      
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/jpeg,image/png,image/webp" 
        className="hidden" 
      />
      <div className="mt-3 text-center sm:text-left">
        <p className="text-xs text-gray-500 max-w-[200px]">
          We support JPG, PNG or WebP. Max size: 5MB.
        </p>
      </div>
    </div>
  );
}
