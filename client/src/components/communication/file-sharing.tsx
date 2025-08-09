import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  Upload, 
  File, 
  FileText, 
  FileImage, 
  Download, 
  Trash2, 
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface SharedFile {
  id: string;
  filename: string;
  size: number;
  type: string;
  url: string;
  uploadedBy: string;
  uploadedByName: string;
  uploadedAt: string;
  category: 'contract' | 'design' | 'specification' | 'photo' | 'other';
}

interface FileSharingProps {
  orderId: string;
  files: SharedFile[];
  currentUserId: string;
  onFileUploaded?: (file: SharedFile) => void;
  onFileDeleted?: (fileId: string) => void;
}

export function FileSharing({ 
  orderId, 
  files, 
  currentUserId, 
  onFileUploaded, 
  onFileDeleted 
}: FileSharingProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [uploadingFiles, setUploadingFiles] = useState<Set<string>>(new Set());
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const uploadFileMutation = useMutation({
    mutationFn: async ({ file, category }: { file: File; category: string }) => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('orderId', orderId);
      formData.append('category', category);
      
      const response = await apiRequest('POST', '/api/files/upload', formData);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "File uploaded successfully",
        description: `${data.filename} has been shared`
      });
      
      queryClient.invalidateQueries({ queryKey: ['/api/files', orderId] });
      onFileUploaded?.(data);
      
      // Clean up upload state
      setUploadingFiles(prev => {
        const next = new Set(prev);
        next.delete(data.filename);
        return next;
      });
      
      setUploadProgress(prev => {
        const next = { ...prev };
        delete next[data.filename];
        return next;
      });
    },
    onError: (error, variables) => {
      toast({
        title: "Upload failed",
        description: `Failed to upload ${variables.file.name}`,
        variant: "destructive"
      });
      
      // Clean up upload state
      setUploadingFiles(prev => {
        const next = new Set(prev);
        next.delete(variables.file.name);
        return next;
      });
    }
  });

  const deleteFileMutation = useMutation({
    mutationFn: async (fileId: string) => {
      const response = await apiRequest('DELETE', `/api/files/${fileId}`);
      return response.json();
    },
    onSuccess: (_, fileId) => {
      toast({
        title: "File deleted",
        description: "File has been removed from the project"
      });
      
      queryClient.invalidateQueries({ queryKey: ['/api/files', orderId] });
      onFileDeleted?.(fileId);
    },
    onError: () => {
      toast({
        title: "Delete failed",
        description: "Failed to delete file",
        variant: "destructive"
      });
    }
  });

  const handleFileSelect = (files: FileList | null, category: string = 'other') => {
    if (!files) return;
    
    Array.from(files).forEach(file => {
      // Validate file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: `${file.name} exceeds 10MB limit`,
          variant: "destructive"
        });
        return;
      }
      
      // Add to uploading set
      setUploadingFiles(prev => new Set(prev).add(file.name));
      setUploadProgress(prev => ({ ...prev, [file.name]: 0 }));
      
      // Simulate upload progress (in real implementation, this would track actual progress)
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          const current = prev[file.name] || 0;
          const next = current + Math.random() * 20;
          
          if (next >= 90) {
            clearInterval(progressInterval);
            return { ...prev, [file.name]: 90 };
          }
          
          return { ...prev, [file.name]: next };
        });
      }, 200);
      
      uploadFileMutation.mutate({ file, category });
    });
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    handleFileSelect(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) return <FileImage className="w-5 h-5" />;
    if (type.includes('pdf') || type.includes('document')) return <FileText className="w-5 h-5" />;
    return <File className="w-5 h-5" />;
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'contract': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      case 'design': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200';
      case 'specification': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'photo': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    if (bytes === 0) return '0 Bytes';
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${Math.round(bytes / Math.pow(1024, i) * 100) / 100} ${sizes[i]}`;
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <File className="w-5 h-5" />
          Project Files
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* File Upload Area */}
        <div
          className={`border-2 border-dashed rounded-lg p-8 transition-colors ${
            isDragging 
              ? 'border-primary bg-primary/10' 
              : 'border-muted-foreground/25 hover:border-primary/50'
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <div className="text-center space-y-4">
            <Upload className="w-12 h-12 mx-auto text-muted-foreground" />
            <div>
              <p className="text-lg font-medium">
                Drop files here or click to upload
              </p>
              <p className="text-sm text-muted-foreground">
                Supports contracts, designs, specifications, and photos (max 10MB)
              </p>
            </div>
            
            <div className="flex justify-center gap-2">
              {['contract', 'design', 'specification', 'photo'].map(category => (
                <Button
                  key={category}
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  data-category={category}
                  data-testid={`button-upload-${category}`}
                >
                  {category.charAt(0).toUpperCase() + category.slice(1)}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            const category = (e.target as any)?.dataset?.category || 'other';
            handleFileSelect(e.target.files, category);
          }}
        />

        {/* Upload Progress */}
        {uploadingFiles.size > 0 && (
          <div className="space-y-2">
            <h4 className="font-medium">Uploading Files</h4>
            {Array.from(uploadingFiles).map(filename => (
              <div key={filename} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>{filename}</span>
                  <span>{Math.round(uploadProgress[filename] || 0)}%</span>
                </div>
                <Progress value={uploadProgress[filename] || 0} />
              </div>
            ))}
          </div>
        )}

        {/* File List */}
        <div className="space-y-4">
          <h4 className="font-medium">Shared Files ({files.length})</h4>
          
          {files.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <File className="w-12 h-12 mx-auto mb-4 opacity-50" />
              <p>No files shared yet</p>
              <p className="text-sm">Upload files to share with your builder</p>
            </div>
          ) : (
            <div className="space-y-2">
              {files.map(file => (
                <Card key={file.id} className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      {getFileIcon(file.type)}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium truncate" title={file.filename}>
                            {file.filename}
                          </p>
                          <Badge 
                            variant="secondary" 
                            className={getCategoryColor(file.category)}
                          >
                            {file.category}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <span>{formatFileSize(file.size)}</span>
                          <span>by {file.uploadedByName}</span>
                          <span>{new Date(file.uploadedAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(file.url, '_blank')}
                        data-testid={`button-download-${file.id}`}
                      >
                        <Download className="w-4 h-4" />
                      </Button>
                      
                      {file.uploadedBy === currentUserId && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => deleteFileMutation.mutate(file.id)}
                          disabled={deleteFileMutation.isPending}
                          data-testid={`button-delete-${file.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}