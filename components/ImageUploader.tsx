
import React, { useRef } from 'react';
import { UploadCloud } from 'lucide-react';

interface ImageUploaderProps {
  onImageChange: (file: File) => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageChange }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageChange(file);
    }
  };
  
  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
        onImageChange(file);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div 
        className="flex flex-col items-center justify-center p-10 border-4 border-dashed border-gray-600 rounded-2xl text-gray-400 cursor-pointer hover:border-teal-500 hover:text-teal-400 transition-all duration-300 bg-gray-700/50"
        onClick={handleClick}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />
      <UploadCloud className="w-16 h-16 mb-4" />
      <h2 className="text-2xl font-semibold mb-2 text-white">Upload an Animal Photo</h2>
      <p>Drag & drop an image here, or click to select a file.</p>
      <p className="text-sm mt-1">PNG, JPG, WEBP supported.</p>
    </div>
  );
};

export default ImageUploader;
