import { useState } from 'react';
import './ImageUploader.css';

interface ImageUploaderProps {
  images: string[];
  onImagesChange: (images: string[]) => void;
  maxImages?: number;
}

const ImageUploader = ({
  images,
  onImagesChange,
  maxImages = 5,
}: ImageUploaderProps) => {
  const [uploading, setUploading] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newImages: string[] = [];
    const fileArray = Array.from(files).slice(0, maxImages - images.length);

    fileArray.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        newImages.push(result);

        if (newImages.length === fileArray.length) {
          onImagesChange([...images, ...newImages]);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleRemoveImage = (index: number) => {
    const newImages = images.filter((_, i) => i !== index);
    onImagesChange(newImages);
  };

  return (
    <div className="image-uploader">
      <div className="image-uploader-grid">
        {images.map((image, index) => (
          <div key={index} className="image-uploader-item">
            <img src={image} alt={`Upload ${index + 1}`} />
            <button
              type="button"
              className="image-uploader-remove"
              onClick={() => handleRemoveImage(index)}
            >
              ×
            </button>
          </div>
        ))}

        {images.length < maxImages && (
          <label className="image-uploader-add">
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileSelect}
              disabled={uploading}
              style={{ display: 'none' }}
            />
            <div className="image-uploader-add-content">
              <span>+</span>
              <span>Add Image</span>
            </div>
          </label>
        )}
      </div>
    </div>
  );
};

export default ImageUploader;

