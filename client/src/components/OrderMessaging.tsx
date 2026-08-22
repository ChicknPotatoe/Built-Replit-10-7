import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { ObjectUploader } from "@/components/ObjectUploader";
import { MessageCircle, Send, Upload, Calendar, Clock, User } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatDistanceToNow } from "date-fns";
import type { Message } from "@shared/schema";

// The messages API returns the stored message plus derived fields (attachments
// resolved from metadata/imageUrl) and always-present timestamps.
type OrderMessage = Omit<Message, "createdAt"> & {
  createdAt: string | Date;
  attachments?: string[] | null;
};

interface OrderMessagingProps {
  orderId: string;
  currentUserId: string;
}

export function OrderMessaging({ orderId, currentUserId }: OrderMessagingProps) {
  const [newMessage, setNewMessage] = useState("");
  const [attachedPhotos, setAttachedPhotos] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Fetch messages for this order
  const { data: messages = [], isLoading } = useQuery<OrderMessage[]>({
    queryKey: ["/api/orders", orderId, "messages"],
    queryFn: async () => {
      const response = await apiRequest("GET", `/api/orders/${orderId}/messages`);
      return response.json();
    },
    refetchInterval: 5000, // Poll for new messages every 5 seconds
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (messageData: { content: string; attachments?: string[] }) => {
      const response = await apiRequest("POST", `/api/orders/${orderId}/messages`, messageData);
      return response.json();
    },
    onSuccess: () => {
      setNewMessage("");
      setAttachedPhotos([]);
      queryClient.invalidateQueries({ queryKey: ["/api/orders", orderId, "messages"] });
      scrollToBottom();
    },
    onError: (error: any) => {
      toast({
        title: "Failed to send message",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Photo upload handling
  const handleGetUploadParameters = async () => {
    const response = await apiRequest("POST", "/api/objects/upload");
    const data = await response.json();
    return {
      method: "PUT" as const,
      url: data.uploadURL,
    };
  };

  const handlePhotoUploadComplete = async (result: any) => {
    if (result.successful && result.successful.length > 0) {
      const uploadURL = result.successful[0].uploadURL;
      
      // Set ACL policy for the uploaded photo
      try {
        const response = await apiRequest("PUT", "/api/messages/photos", {
          photoURL: uploadURL,
        });
        const data = await response.json();
        
        setAttachedPhotos(prev => [...prev, data.objectPath]);
        toast({
          title: "Photo uploaded successfully",
          description: "Your photo has been attached to the message.",
        });
      } catch (error) {
        toast({
          title: "Failed to process photo",
          description: "The photo was uploaded but couldn't be processed.",
          variant: "destructive",
        });
      }
    }
  };

  const handleSendMessage = () => {
    if (!newMessage.trim() && attachedPhotos.length === 0) return;

    sendMessageMutation.mutate({
      content: newMessage,
      attachments: attachedPhotos.length > 0 ? attachedPhotos : undefined,
    });
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const removePhoto = (index: number) => {
    setAttachedPhotos(prev => prev.filter((_, i) => i !== index));
  };

  if (isLoading) {
    return (
      <Card className="w-full h-96">
        <CardContent className="flex items-center justify-center h-full">
          <div className="flex items-center space-x-2 text-muted-foreground">
            <MessageCircle className="h-5 w-5 animate-pulse" />
            <span>Loading messages...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <MessageCircle className="h-5 w-5" />
            <span>Order Messages</span>
          </CardTitle>
          <Badge variant="outline" className="text-xs">
            {messages.length} messages
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Messages Timeline */}
        <ScrollArea className="h-80 w-full pr-4">
          <div className="space-y-4">
            {messages.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <MessageCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                <p>No messages yet. Start the conversation!</p>
              </div>
            ) : (
              messages.map((message, index) => {
                const isCurrentUser = message.senderId === currentUserId;
                const showDateDivider = index === 0 || 
                  new Date(message.createdAt).toDateString() !== 
                  new Date(messages[index - 1].createdAt).toDateString();

                return (
                  <div key={message.id}>
                    {showDateDivider && (
                      <div className="flex items-center my-4">
                        <Separator className="flex-1" />
                        <Badge variant="secondary" className="mx-3 text-xs">
                          <Calendar className="h-3 w-3 mr-1" />
                          {new Date(message.createdAt).toLocaleDateString()}
                        </Badge>
                        <Separator className="flex-1" />
                      </div>
                    )}
                    
                    <div className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}>
                      <div className={`flex max-w-[70%] ${isCurrentUser ? 'flex-row-reverse' : 'flex-row'} space-x-2`}>
                        {!isCurrentUser && (
                          <Avatar className="h-8 w-8 mt-1">
                            <AvatarFallback>
                              <User className="h-4 w-4" />
                            </AvatarFallback>
                          </Avatar>
                        )}
                        
                        <div className={`space-y-1 ${isCurrentUser ? 'mr-2' : 'ml-2'}`}>
                          <div className={`
                            p-3 rounded-lg ${
                              isCurrentUser 
                                ? 'bg-primary text-primary-foreground' 
                                : 'bg-muted'
                            }
                          `}>
                            {message.content && (
                              <p className="text-sm">{message.content}</p>
                            )}
                            
                            {message.attachments && message.attachments.length > 0 && (
                              <div className="mt-2 space-y-2">
                                {message.attachments.map((attachment, idx) => (
                                  <img
                                    key={idx}
                                    src={attachment}
                                    alt="Message attachment"
                                    className="max-w-full h-auto rounded border"
                                    style={{ maxHeight: '200px' }}
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                          
                          <div className={`flex items-center space-x-1 text-xs text-muted-foreground ${
                            isCurrentUser ? 'justify-end' : 'justify-start'
                          }`}>
                            <Clock className="h-3 w-3" />
                            <span>
                              {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
                            </span>
                          </div>
                        </div>
                        
                        {isCurrentUser && (
                          <Avatar className="h-8 w-8 mt-1">
                            <AvatarFallback>
                              <User className="h-4 w-4" />
                            </AvatarFallback>
                          </Avatar>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>

        {/* Attached Photos Preview */}
        {attachedPhotos.length > 0 && (
          <div className="border rounded-lg p-3 bg-muted/50">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Attached Photos</span>
              <Badge variant="outline">{attachedPhotos.length}</Badge>
            </div>
            <div className="flex flex-wrap gap-2">
              {attachedPhotos.map((photo, index) => (
                <div key={index} className="relative">
                  <img
                    src={photo}
                    alt={`Attachment ${index + 1}`}
                    className="w-20 h-20 object-cover rounded border"
                  />
                  <Button
                    size="sm"
                    variant="destructive"
                    className="absolute -top-2 -right-2 w-6 h-6 rounded-full p-0"
                    onClick={() => removePhoto(index)}
                  >
                    ×
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Message Input */}
        <div className="space-y-3">
          <div className="flex space-x-2">
            <Input
              placeholder="Type your message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage();
                }
              }}
              className="flex-1"
            />
            
            <ObjectUploader
              maxNumberOfFiles={3}
              maxFileSize={10485760} // 10MB
              onGetUploadParameters={handleGetUploadParameters}
              onComplete={handlePhotoUploadComplete}
              buttonClassName="px-3"
            >
              <Upload className="h-4 w-4" />
            </ObjectUploader>
            
            <Button 
              onClick={handleSendMessage}
              disabled={(!newMessage.trim() && attachedPhotos.length === 0) || sendMessageMutation.isPending}
              className="px-4"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
          
          <p className="text-xs text-muted-foreground">
            Press Enter to send • Attach photos using the upload button
          </p>
        </div>
      </CardContent>
    </Card>
  );
}