import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Send, Image as ImageIcon } from "lucide-react";

interface Message {
  id: number;
  senderId: string;
  receiverId: string;
  content: string;
  imageUrls?: string[];
  createdAt: string;
  sender: {
    firstName: string;
    lastName: string;
    profileImageUrl?: string;
  };
}

interface MessageThreadProps {
  orderId: string;
  messages: Message[];
  onMessageSent: () => void;
}

export function MessageThread({ orderId, messages, onMessageSent }: MessageThreadProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [newMessage, setNewMessage] = useState("");
  const [selectedImages, setSelectedImages] = useState<File[]>([]);

  const sendMessageMutation = useMutation({
    mutationFn: async (data: { content: string; imageUrls?: string[] }) => {
      return apiRequest('POST', `/api/orders/${orderId}/messages`, data);
    },
    onSuccess: () => {
      setNewMessage("");
      setSelectedImages([]);
      onMessageSent();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    },
  });

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!newMessage.trim() && selectedImages.length === 0) {
      return;
    }

    let imageUrls: string[] = [];
    
    // Upload images if any
    if (selectedImages.length > 0) {
      try {
        const uploadPromises = selectedImages.map(async (image) => {
          const formData = new FormData();
          formData.append('image', image);
          
          const response = await fetch('/api/upload', {
            method: 'POST',
            body: formData,
            credentials: 'include',
          });
          
          if (!response.ok) throw new Error('Failed to upload image');
          
          const data = await response.json();
          return data.url;
        });
        
        imageUrls = await Promise.all(uploadPromises);
      } catch (error) {
        toast({
          title: "Error",
          description: "Failed to upload images",
          variant: "destructive",
        });
        return;
      }
    }

    sendMessageMutation.mutate({
      content: newMessage,
      imageUrls: imageUrls.length > 0 ? imageUrls : undefined,
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setSelectedImages(prev => [...prev, ...files].slice(0, 3)); // Max 3 images
  };

  const removeImage = (index: number) => {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
          <div className="text-center text-neutral-light py-8">
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((message) => {
            const isCurrentUser = message.senderId === String(user?.id);
            
            return (
              <div
                key={message.id}
                className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex items-start space-x-2 max-w-xs lg:max-w-md ${isCurrentUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={message.sender.profileImageUrl} />
                    <AvatarFallback className="text-xs">
                      {message.sender.firstName?.[0]}{message.sender.lastName?.[0]}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className={`rounded-lg p-3 ${isCurrentUser ? 'bg-primary text-white' : 'bg-gray-100 text-neutral'}`}>
                    <p className="text-sm">{message.content}</p>
                    
                    {message.imageUrls && message.imageUrls.length > 0 && (
                      <div className="mt-2 grid grid-cols-1 gap-1">
                        {message.imageUrls.map((url, index) => (
                          <img
                            key={index}
                            src={url}
                            alt="Message attachment"
                            className="w-full h-24 object-cover rounded"
                          />
                        ))}
                      </div>
                    )}
                    
                    <p className={`text-xs mt-1 ${isCurrentUser ? 'text-white/80' : 'text-neutral-light'}`}>
                      {new Date(message.createdAt).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Message Input */}
      <div className="border-t border-gray-200 p-4">
        <form onSubmit={handleSendMessage} className="space-y-3">
          {/* Image Previews */}
          {selectedImages.length > 0 && (
            <div className="flex space-x-2">
              {selectedImages.map((image, index) => (
                <div key={index} className="relative">
                  <img
                    src={URL.createObjectURL(image)}
                    alt={`Upload ${index + 1}`}
                    className="w-16 h-16 object-cover rounded"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="absolute -top-2 -right-2 h-5 w-5 p-0"
                    onClick={() => removeImage(index)}
                  >
                    ×
                  </Button>
                </div>
              ))}
            </div>
          )}
          
          <div className="flex items-center space-x-2">
            <div className="flex-1">
              <Input
                placeholder="Type your message..."
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                className="w-full"
              />
            </div>
            
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="hidden"
              id="message-image-upload"
            />
            <label htmlFor="message-image-upload">
              <Button type="button" variant="outline" size="sm" asChild>
                <span>
                  <ImageIcon className="h-4 w-4" />
                </span>
              </Button>
            </label>
            
            <Button 
              type="submit" 
              disabled={(!newMessage.trim() && selectedImages.length === 0) || sendMessageMutation.isPending}
              className="bg-primary hover:bg-primary/90"
              size="sm"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
