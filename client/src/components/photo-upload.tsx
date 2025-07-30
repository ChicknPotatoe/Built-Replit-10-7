import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Camera, Upload, X, Image as ImageIcon } from "lucide-react";

interface PhotoUploadProps {
  onPhotosSelected: (files: File[]) => void;
  maxFiles?: number;
  isAnalyzing?: boolean;
}

export function PhotoUpload({ onPhotosSelected, maxFiles = 5, isAnalyzing = false }: PhotoUploadProps) {
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (files: FileList | null) => {
    if (!files) return;

    const newFiles = Array.from(files).slice(0, maxFiles - selectedFiles.length);
    const validFiles = newFiles.filter(file => file.type.startsWith('image/'));
    
    if (validFiles.length !== newFiles.length) {
      alert('Please select only image files (JPG, PNG, GIF, WebP)');
    }

    const updatedFiles = [...selectedFiles, ...validFiles];
    setSelectedFiles(updatedFiles);
    
    // Create preview URLs
    const newPreviewUrls = validFiles.map(file => URL.createObjectURL(file));
    const updatedPreviews = [...previewUrls, ...newPreviewUrls];
    setPreviewUrls(updatedPreviews);
    
    onPhotosSelected(updatedFiles);
  };

  const removeFile = (index: number) => {
    const updatedFiles = selectedFiles.filter((_, i) => i !== index);
    const updatedPreviews = previewUrls.filter((_, i) => i !== index);
    
    // Revoke the URL to free memory
    URL.revokeObjectURL(previewUrls[index]);
    
    setSelectedFiles(updatedFiles);
    setPreviewUrls(updatedPreviews);
    onPhotosSelected(updatedFiles);
  };

  const clearAll = () => {
    previewUrls.forEach(url => URL.revokeObjectURL(url));
    setSelectedFiles([]);
    setPreviewUrls([]);
    onPhotosSelected([]);
  };

  return (
    <Card className="bg-wood/5 border-wood/20">
      <CardContent className="p-6 space-y-4">
        <div className="text-center">
          <h3 className="font-display text-lg text-neutral mb-2">Photo Upload</h3>
          <p className="font-body text-sm text-neutral-light mb-4">
            Upload photos of furniture you like or your space for recommendations
          </p>
        </div>

        {selectedFiles.length === 0 ? (
          <div className="space-y-4">
            <div className="border-2 border-dashed border-wood/30 rounded-lg p-8 text-center">
              <ImageIcon className="h-12 w-12 text-wood/60 mx-auto mb-4" />
              <p className="font-body text-neutral-light mb-4">
                Drag and drop images here, or click to select
              </p>
              
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isAnalyzing}
                  variant="outline"
                  className="border-wood/30 text-wood hover:bg-wood/5"
                >
                  <Upload className="h-4 w-4 mr-2" />
                  Choose Files
                </Button>
                
                <Button
                  onClick={() => cameraInputRef.current?.click()}
                  disabled={isAnalyzing}
                  variant="outline"
                  className="border-wood/30 text-wood hover:bg-wood/5"
                >
                  <Camera className="h-4 w-4 mr-2" />
                  Take Photo
                </Button>
              </div>
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => handleFileSelect(e.target.files)}
              className="hidden"
            />
            
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={(e) => handleFileSelect(e.target.files)}
              className="hidden"
            />
          </div>
        ) : (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {previewUrls.map((url, index) => (
                <div key={index} className="relative group">
                  <img
                    src={url}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-24 object-cover rounded-lg border border-wood/20"
                  />
                  <button
                    onClick={() => removeFile(index)}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
              
              {selectedFiles.length < maxFiles && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isAnalyzing}
                  className="h-24 border-2 border-dashed border-wood/30 rounded-lg flex flex-col items-center justify-center text-wood/60 hover:text-wood hover:border-wood/50 transition-colors"
                >
                  <Upload className="h-5 w-5 mb-1" />
                  <span className="text-xs font-body">Add More</span>
                </button>
              )}
            </div>
            
            <div className="flex justify-between items-center">
              <p className="font-body text-sm text-neutral-light">
                {selectedFiles.length} of {maxFiles} photos selected
              </p>
              
              <Button
                onClick={clearAll}
                variant="outline"
                size="sm"
                className="border-neutral/30 text-neutral hover:bg-neutral/5"
              >
                Clear All
              </Button>
            </div>
            
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => handleFileSelect(e.target.files)}
              className="hidden"
            />
          </div>
        )}
      </CardContent>
    </Card>
  );
}