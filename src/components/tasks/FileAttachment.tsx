import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Attachment } from '@/types/task';
import { 
  Upload, 
  FileText, 
  Image, 
  File, 
  Download, 
  Trash2, 
  Plus,
  X
} from 'lucide-react';
import { formatBytes } from '@/lib/utils';

interface FileAttachmentProps {
  attachments: Attachment[];
  onAttachmentAdd: (attachment: Omit<Attachment, 'id' | 'uploadedAt'>) => void;
  onAttachmentRemove: (attachmentId: string) => void;
  readonly?: boolean;
}

const FileAttachment = ({ 
  attachments, 
  onAttachmentAdd, 
  onAttachmentRemove, 
  readonly = false 
}: FileAttachmentProps) => {
  const [isUploading, setIsUploading] = useState(false);
  const [showUploadForm, setShowUploadForm] = useState(false);

  const getFileIcon = (type: string) => {
    if (type.startsWith('image/')) {
      return <Image className="w-4 h-4" />;
    }
    if (type.includes('pdf') || type.includes('document')) {
      return <FileText className="w-4 h-4" />;
    }
    return <File className="w-4 h-4" />;
  };

  const getFileTypeColor = (type: string) => {
    if (type.startsWith('image/')) {
      return 'bg-success text-success-foreground';
    }
    if (type.includes('pdf')) {
      return 'bg-destructive text-destructive-foreground';
    }
    if (type.includes('document')) {
      return 'bg-primary text-primary-foreground';
    }
    return 'bg-muted text-muted-foreground';
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    setIsUploading(true);
    
    // Simulate file upload
    for (const file of Array.from(files)) {
      const mockAttachment: Omit<Attachment, 'id' | 'uploadedAt'> = {
        name: file.name,
        url: URL.createObjectURL(file), // In real app, this would be the server URL
        size: file.size,
        type: file.type,
        uploadedBy: 'Current User', // Would be actual user name
      };
      
      onAttachmentAdd(mockAttachment);
    }
    
    setIsUploading(false);
    setShowUploadForm(false);
    event.target.value = ''; // Reset input
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-foreground">
          Attachments ({attachments.length})
        </h4>
        {!readonly && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowUploadForm(!showUploadForm)}
            disabled={isUploading}
          >
            {showUploadForm ? (
              <X className="w-4 h-4 mr-1" />
            ) : (
              <Plus className="w-4 h-4 mr-1" />
            )}
            {showUploadForm ? 'Cancel' : 'Add Files'}
          </Button>
        )}
      </div>

      {/* Upload Form */}
      {showUploadForm && !readonly && (
        <Card className="bg-gradient-card shadow-card border-0">
          <CardContent className="p-4">
            <div className="space-y-4">
              <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
                <Upload className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                <Label 
                  htmlFor="file-upload" 
                  className="cursor-pointer text-sm text-foreground hover:text-primary"
                >
                  Click to upload files or drag and drop
                </Label>
                <Input
                  id="file-upload"
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleFileUpload}
                  disabled={isUploading}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Support for images, documents, and other files
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Attachments List */}
      {attachments.length > 0 ? (
        <div className="space-y-2">
          {attachments.map((attachment) => (
            <Card key={attachment.id} className="bg-gradient-card shadow-card border-0">
              <CardContent className="p-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <div className="flex-shrink-0">
                      {getFileIcon(attachment.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">
                        {attachment.name}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{formatBytes(attachment.size)}</span>
                        <span>•</span>
                        <span>by {attachment.uploadedBy}</span>
                        <span>•</span>
                        <span>{new Date(attachment.uploadedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <Badge className={getFileTypeColor(attachment.type)}>
                      {attachment.type.split('/')[1]?.toUpperCase() || 'FILE'}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center gap-1 ml-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                      onClick={() => window.open(attachment.url, '_blank')}
                    >
                      <Download className="w-3 h-3" />
                    </Button>
                    {!readonly && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                        onClick={() => onAttachmentRemove(attachment.id)}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-6 text-muted-foreground">
          <File className="w-8 h-8 mx-auto mb-2" />
          <p className="text-sm">No attachments yet</p>
        </div>
      )}
    </div>
  );
};

export default FileAttachment;