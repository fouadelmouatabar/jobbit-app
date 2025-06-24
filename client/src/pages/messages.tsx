import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/components/auth-provider";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { getAvatarFallback } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { 
  Send, 
  MessageCircle, 
  User,
  Building2,
  Clock,
  Trash2,
  MoreVertical,
  Paperclip,
  Image,
  File,
  Download
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatRelativeTime } from "@/lib/utils";
import type { Conversation, Message, User as UserType } from "@shared/schema";

interface ConversationWithUsers extends Conversation {
  jobSeeker?: UserType;
  employer?: UserType;
  job?: { title: string };
}

export default function Messages() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [location] = useLocation();
  const [selectedConversation, setSelectedConversation] = useState<number | null>(null);
  const [messageText, setMessageText] = useState("");
  const [attachedFile, setAttachedFile] = useState<File | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Fetch conversations
  const { data: conversations = [], isLoading: loadingConversations } = useQuery<ConversationWithUsers[]>({
    queryKey: ["/api/conversations"],
  });

  // Fetch messages for selected conversation
  const { data: messages = [], isLoading: loadingMessages } = useQuery<Message[]>({
    queryKey: [`/api/conversations/${selectedConversation}/messages`],
    enabled: !!selectedConversation,
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: async (data: { content: string; attachmentUrl?: string; attachmentName?: string; attachmentType?: string }) => {
      return apiRequest("POST", `/api/conversations/${selectedConversation}/messages`, data);
    },
    onSuccess: () => {
      setMessageText("");
      queryClient.invalidateQueries({ queryKey: [`/api/conversations/${selectedConversation}/messages`] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      });
    }
  });

  // Mark messages as read when conversation is selected
  const markAsReadMutation = useMutation({
    mutationFn: async (conversationId: number) => {
      return apiRequest("PUT", `/api/conversations/${conversationId}/mark-read`, {});
    },
  });

  // Delete conversation mutation
  const deleteConversationMutation = useMutation({
    mutationFn: async (conversationId: number) => {
      return apiRequest("DELETE", `/api/conversations/${conversationId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setSelectedConversation(null);
      toast({
        title: "Success",
        description: "Conversation deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete conversation",
        variant: "destructive",
      });
    }
  });

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Handle URL parameter for auto-selecting conversation
  useEffect(() => {
    if (conversations.length === 0) return;
    
    const urlParams = new URLSearchParams(location.split('?')[1] || '');
    const conversationParam = urlParams.get('conversation');
    
    if (conversationParam) {
      const conversationId = parseInt(conversationParam);
      const conversationExists = conversations.some(conv => conv.id === conversationId);
      
      if (conversationExists && selectedConversation !== conversationId) {
        setSelectedConversation(conversationId);
        // Clear URL parameter after selecting conversation
        setTimeout(() => {
          const newUrl = location.split('?')[0];
          window.history.replaceState({}, '', newUrl);
        }, 500);
      }
    } else if (!selectedConversation && conversations.length > 0) {
      // Auto-select most recent conversation when no specific conversation is requested
      const sortedConversations = [...conversations].sort((a, b) => 
        new Date(b.createdAt || '').getTime() - new Date(a.createdAt || '').getTime()
      );
      setSelectedConversation(sortedConversations[0].id);
    }
  }, [conversations, location]);

  // Mark messages as read when conversation is selected
  useEffect(() => {
    if (selectedConversation) {
      markAsReadMutation.mutate(selectedConversation);
    }
  }, [selectedConversation]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!messageText.trim() && !attachedFile) || !selectedConversation) return;
    
    let content = messageText.trim();
    let messageData: any = { content: content || "" };
    
    if (attachedFile) {
      // Convert file to base64 for storage
      const reader = new FileReader();
      reader.onload = () => {
        const base64Data = reader.result as string;
        messageData.attachmentUrl = base64Data;
        messageData.attachmentName = attachedFile.name;
        messageData.attachmentType = attachedFile.type;
        
        sendMessageMutation.mutate(messageData);
        setAttachedFile(null);
      };
      reader.readAsDataURL(attachedFile);
    } else {
      sendMessageMutation.mutate(messageData);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please select a file smaller than 5MB",
          variant: "destructive",
        });
        return;
      }
      setAttachedFile(file);
    }
  };

  const removeAttachment = () => {
    setAttachedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Auto-resize textarea based on content
  const handleTextareaChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessageText(e.target.value);
    
    // Reset height to auto to get the correct scrollHeight
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      // Set height based on scrollHeight, with min and max constraints
      const scrollHeight = textareaRef.current.scrollHeight;
      const minHeight = 60; // Minimum height for two lines
      const maxHeight = 120; // Maximum height for about 4-5 lines
      const newHeight = Math.min(Math.max(scrollHeight, minHeight), maxHeight);
      textareaRef.current.style.height = `${newHeight}px`;
    }
  };

  const getOtherUser = (conversation: ConversationWithUsers) => {
    if (!user) return null;
    return user.role === 'job_seeker' ? conversation.employer : conversation.jobSeeker;
  };

  const getInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase();
  };

  if (loadingConversations) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="text-center">
          <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Loading conversations...</p>
        </div>
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="text-center">
          <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No conversations yet</h3>
          <p className="text-gray-600 mb-4">
            Start conversations by contacting employers or job seekers through job listings.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 h-[700px]">
        {/* Conversations List */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-lg">Conversations</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[600px]">
              {conversations.map((conversation) => {
                const otherUser = getOtherUser(conversation);
                if (!otherUser) return null;

                return (
                  <div
                    key={conversation.id}
                    className={`group p-3 border-b cursor-pointer hover:bg-gray-50 transition-colors ${
                      selectedConversation === conversation.id ? 'bg-blue-50 border-blue-200' : ''
                    }`}
                    onClick={() => setSelectedConversation(conversation.id)}
                  >
                    <div className="flex items-start space-x-3">
                      <Avatar className="h-10 w-10">
                        {otherUser.avatar ? (
                          <AvatarImage src={otherUser.avatar} alt={otherUser.role === 'employer' && otherUser.company ? otherUser.company : `${otherUser.firstName} ${otherUser.lastName}`} />
                        ) : null}
                        <AvatarFallback className={getAvatarFallback(otherUser.role === 'employer' && otherUser.company ? otherUser.company : `${otherUser.firstName} ${otherUser.lastName}`).className}>
                          {getAvatarFallback(otherUser.role === 'employer' && otherUser.company ? otherUser.company : `${otherUser.firstName} ${otherUser.lastName}`).initials}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {otherUser.role === 'employer' && otherUser.company ? otherUser.company : `${otherUser.firstName} ${otherUser.lastName}`}
                          </p>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <MoreVertical className="h-3 w-3" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="w-48">
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <DropdownMenuItem 
                                    className="text-red-600 focus:text-red-600"
                                    onSelect={(e) => e.preventDefault()}
                                  >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Delete Conversation
                                  </DropdownMenuItem>
                                </AlertDialogTrigger>
                                <AlertDialogContent>
                                  <AlertDialogHeader>
                                    <AlertDialogTitle>Delete Conversation</AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Are you sure you want to delete this conversation? This action cannot be undone and will permanently remove all messages.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => deleteConversationMutation.mutate(conversation.id)}
                                      className="bg-red-600 hover:bg-red-700"
                                    >
                                      Delete
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                        <p className="text-xs text-gray-500">
                          {conversation.lastMessageAt 
                            ? formatRelativeTime(conversation.lastMessageAt) 
                            : conversation.createdAt 
                              ? formatRelativeTime(conversation.createdAt) 
                              : 'Just now'
                          }
                        </p>


                      </div>
                    </div>
                  </div>
                );
              })}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Messages Area */}
        <Card className="lg:col-span-2">
          {selectedConversation ? (
            <>
              <CardHeader className="border-b">
                <div className="flex items-center space-x-3">
                  {(() => {
                    const conversation = conversations.find(c => c.id === selectedConversation);
                    const otherUser = conversation ? getOtherUser(conversation) : null;
                    
                    if (!otherUser || !conversation) return null;

                    return (
                      <>
                        <Avatar className="h-10 w-10">
                          {otherUser.avatar ? (
                            <AvatarImage src={otherUser.avatar} alt={otherUser.role === 'employer' && otherUser.company ? otherUser.company : `${otherUser.firstName} ${otherUser.lastName}`} />
                          ) : null}
                          <AvatarFallback className={getAvatarFallback(otherUser.role === 'employer' && otherUser.company ? otherUser.company : `${otherUser.firstName} ${otherUser.lastName}`).className}>
                            {getAvatarFallback(otherUser.role === 'employer' && otherUser.company ? otherUser.company : `${otherUser.firstName} ${otherUser.lastName}`).initials}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-semibold text-gray-900">
                            {otherUser.role === 'employer' && otherUser.company ? otherUser.company : `${otherUser.firstName} ${otherUser.lastName}`}
                          </h3>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </CardHeader>
              
              <CardContent className="p-0 flex flex-col h-[625px] border-t">
                {/* Messages */}
                <ScrollArea className="flex-1 p-4">
                  {loadingMessages ? (
                    <div className="flex justify-center items-center h-32">
                      <p className="text-gray-500">Loading messages...</p>
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex justify-center items-center h-32 text-center">
                      <div>
                        <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-2" />
                        <p className="text-gray-500">No messages yet</p>
                        <p className="text-sm text-gray-400">Start the conversation!</p>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {messages.map((message) => {
                        const isOwn = message.senderId === user?.id;
                        const hasAttachment = message.attachmentUrl && message.attachmentName;
                        const conversation = conversations.find(c => c.id === selectedConversation);
                        const otherUser = conversation ? getOtherUser(conversation) : null;
                        const senderName = isOwn 
                          ? `${user?.firstName} ${user?.lastName}` 
                          : (otherUser?.role === 'employer' 
                              ? otherUser?.company || 'Company' 
                              : `${otherUser?.firstName} ${otherUser?.lastName}`);
                        
                        return (
                          <div
                            key={message.id}
                            className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                          >
                            <div className={`flex items-end space-x-3 max-w-lg ${isOwn ? 'flex-row-reverse space-x-reverse' : ''}`}>
                              {!isOwn && (
                                <Avatar className="w-10 h-10 flex-shrink-0">
                                  <AvatarImage 
                                    src={otherUser?.avatar} 
                                    alt={senderName} 
                                  />
                                  <AvatarFallback className={`text-sm ${getAvatarFallback(senderName).className}`}>
                                    {getAvatarFallback(senderName).initials}
                                  </AvatarFallback>
                                </Avatar>
                              )}
                              
                              <div className="flex flex-col">
                                {!isOwn && (
                                  <div className="text-sm font-medium text-gray-700 mb-1 ml-1">
                                    {senderName}
                                  </div>
                                )}
                                <div
                                  className={`px-4 py-3 rounded-2xl ${
                                    isOwn
                                      ? 'bg-blue-500 text-white rounded-br-md'
                                      : 'bg-gray-100 text-gray-900 rounded-bl-md'
                                  }`}
                                >
                                  {message.content && (
                                    <p className="text-sm leading-relaxed">{message.content}</p>
                                  )}
                              
                                  {hasAttachment && (
                                    <div className={`mt-3 ${message.content ? 'pt-2 border-t' : ''} ${
                                      isOwn ? 'border-blue-400' : 'border-gray-300'
                                    }`}>
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center space-x-2">
                                          <div className={`p-1 rounded ${
                                            isOwn ? 'bg-blue-600' : 'bg-gray-200'
                                          }`}>
                                            {message.attachmentType?.startsWith('image/') ? (
                                              <Image className="w-3 h-3" />
                                            ) : (
                                              <File className="w-3 h-3" />
                                            )}
                                          </div>
                                          <p className={`text-xs truncate max-w-32 ${
                                            isOwn ? 'text-blue-100' : 'text-gray-600'
                                          }`}>
                                            {message.attachmentName}
                                          </p>
                                        </div>
                                        <Button
                                          variant="ghost"
                                          size="sm"
                                          onClick={() => {
                                            const link = document.createElement('a');
                                            link.href = message.attachmentUrl!;
                                            link.download = message.attachmentName!;
                                            document.body.appendChild(link);
                                            link.click();
                                            document.body.removeChild(link);
                                          }}
                                          className={`p-1 h-auto ${
                                            isOwn 
                                              ? 'text-blue-100 hover:text-white hover:bg-blue-500' 
                                              : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200'
                                          }`}
                                        >
                                          <Download className="w-3 h-3" />
                                        </Button>
                                      </div>
                                    </div>
                                  )}
                                </div>
                                <div className={`text-xs text-gray-500 mt-1 ${isOwn ? 'text-right mr-1' : 'ml-1'}`}>
                                  {formatRelativeTime(message.createdAt!)}
                                </div>
                              </div>

                              {isOwn && (
                                <Avatar className="w-10 h-10 flex-shrink-0">
                                  <AvatarImage 
                                    src={user?.avatar} 
                                    alt={senderName} 
                                  />
                                  <AvatarFallback className={`text-sm ${getAvatarFallback(senderName).className}`}>
                                    {getAvatarFallback(senderName).initials}
                                  </AvatarFallback>
                                </Avatar>
                              )}
                            </div>
                          </div>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </ScrollArea>

                {/* Message Input */}
                <div className="border-t bg-white">
                  {/* Attachment Preview */}
                  {attachedFile && (
                    <div className="p-3 border-b bg-blue-50">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            {attachedFile.type.startsWith('image/') ? (
                              <Image className="w-4 h-4 text-blue-600" />
                            ) : (
                              <File className="w-4 h-4 text-blue-600" />
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900 truncate max-w-48">
                              {attachedFile.name}
                            </p>
                            <p className="text-xs text-gray-500">
                              {(attachedFile.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={removeAttachment}
                          className="text-gray-400 hover:text-red-500"
                        >
                          ×
                        </Button>
                      </div>
                    </div>
                  )}
                  
                  {/* Input Area */}
                  <div className="p-4 border-t bg-white">
                    <form onSubmit={handleSendMessage}>
                      <input
                        ref={fileInputRef}
                        type="file"
                        onChange={handleFileSelect}
                        className="hidden"
                        accept="image/*,.pdf,.doc,.docx,.txt"
                      />
                      
                      {/* Enhanced message input */}
                      <div className="relative bg-gray-50 rounded-xl border border-gray-200 focus-within:border-blue-300 focus-within:ring-2 focus-within:ring-blue-100 transition-all duration-200 shadow-sm hover:shadow-md">
                        <textarea
                          ref={textareaRef}
                          value={messageText}
                          onChange={handleTextareaChange}
                          placeholder="Type your message..."
                          disabled={sendMessageMutation.isPending}
                          rows={2}
                          className="w-full px-4 py-3 pr-20 border-0 bg-transparent resize-none focus:outline-none text-gray-900 placeholder:text-gray-500 text-sm leading-relaxed min-h-[60px] max-h-[120px] overflow-y-auto"
                        />
                        
                        {/* Controls positioned absolutely in bottom right */}
                        <div className="absolute bottom-3 right-3 flex items-center space-x-2">
                          <Button
                            type="button"
                            variant="ghost"
                            onClick={() => fileInputRef.current?.click()}
                            disabled={sendMessageMutation.isPending}
                            className="w-8 h-8 text-gray-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors p-0 flex items-center justify-center"
                          >
                            <Paperclip className="w-4 h-4" />
                          </Button>
                          
                          <Button 
                            type="submit" 
                            disabled={(!messageText.trim() && !attachedFile) || sendMessageMutation.isPending}
                            className="w-8 h-8 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed p-0 flex items-center justify-center"
                          >
                            {sendMessageMutation.isPending ? (
                              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            ) : (
                              <Send className="w-4 h-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </form>
                  </div>
                </div>
              </CardContent>
            </>
          ) : (
            <CardContent className="flex justify-center items-center h-full">
              <div className="text-center">
                <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Select a conversation</h3>
                <p className="text-gray-600">Choose a conversation from the list to start messaging.</p>
              </div>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}