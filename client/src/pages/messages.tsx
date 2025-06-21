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
  MoreVertical
} from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { formatRelativeTime } from "@/lib/constants";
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
  const messagesEndRef = useRef<HTMLDivElement>(null);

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
    mutationFn: async (data: { content: string }) => {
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
    const urlParams = new URLSearchParams(location.split('?')[1] || '');
    const conversationParam = urlParams.get('conversation');
    
    if (conversationParam && conversations.length > 0) {
      const conversationId = parseInt(conversationParam);
      const conversationExists = conversations.some(conv => conv.id === conversationId);
      
      if (conversationExists) {
        setSelectedConversation(conversationId);
        // Clear URL parameter after selecting conversation to clean up URL
        setTimeout(() => {
          const newUrl = location.split('?')[0];
          window.history.replaceState({}, '', newUrl);
        }, 100);
      }
    }
  }, [location, conversations]);

  // Auto-select first conversation if redirected to messages without specific conversation
  useEffect(() => {
    const urlParams = new URLSearchParams(location.split('?')[1] || '');
    const conversationParam = urlParams.get('conversation');
    
    if (!conversationParam && conversations.length > 0 && !selectedConversation) {
      // Only auto-select if we came from a redirect (check if there are conversations but none selected)
      const hasRecentConversation = conversations.some(conv => {
        const convDate = new Date(conv.createdAt || '');
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
        return convDate > fiveMinutesAgo;
      });
      
      if (hasRecentConversation) {
        setSelectedConversation(conversations[0].id);
      }
    }
  }, [conversations, selectedConversation, location]);

  // Mark messages as read when conversation is selected
  useEffect(() => {
    if (selectedConversation) {
      markAsReadMutation.mutate(selectedConversation);
    }
  }, [selectedConversation]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !selectedConversation) return;
    
    sendMessageMutation.mutate({ content: messageText.trim() });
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
                        <AvatarFallback>
                          {otherUser.role === 'employer' && otherUser.company 
                            ? otherUser.company.split(' ').map(word => word.charAt(0)).join('').toUpperCase().slice(0, 2)
                            : getInitials(`${otherUser.firstName} ${otherUser.lastName}`)
                          }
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
                          <AvatarFallback className="bg-blue-100 text-blue-600">
                            {otherUser.role === 'employer' && otherUser.company 
                              ? otherUser.company.split(' ').map(word => word.charAt(0)).join('').toUpperCase().slice(0, 2)
                              : getInitials(`${otherUser.firstName} ${otherUser.lastName}`)
                            }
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
              
              <CardContent className="p-0 flex flex-col h-[550px] border-t">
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
                    <div className="space-y-3">
                      {messages.map((message) => {
                        const isOwn = message.senderId === user?.id;
                        
                        return (
                          <div
                            key={message.id}
                            className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                          >
                            <div
                              className={`max-w-xs lg:max-w-md px-3 py-2 rounded-2xl ${
                                isOwn
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-gray-100 text-gray-900'
                              }`}
                            >
                              <p className="text-sm leading-relaxed">{message.content}</p>
                              <p className={`text-xs mt-1 ${
                                isOwn ? 'text-blue-100' : 'text-gray-500'
                              }`}>
                                {formatRelativeTime(message.createdAt!)}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </ScrollArea>

                {/* Message Input */}
                <div className="border-t p-4 bg-gray-50">
                  <form onSubmit={handleSendMessage} className="flex space-x-2">
                    <Input
                      value={messageText}
                      onChange={(e) => setMessageText(e.target.value)}
                      placeholder="Type your message..."
                      disabled={sendMessageMutation.isPending}
                      className="flex-1 border-none bg-white shadow-sm focus:ring-2 focus:ring-blue-500"
                    />
                    <Button 
                      type="submit" 
                      disabled={!messageText.trim() || sendMessageMutation.isPending}
                      className="bg-blue-600 hover:bg-blue-700 text-white px-4"
                    >
                      {sendMessageMutation.isPending ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Send className="w-4 h-4" />
                      )}
                    </Button>
                  </form>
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