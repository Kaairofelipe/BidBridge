import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/header";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Send, Search, MessageCircle, Clock } from "lucide-react";

export default function Messages() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [messageText, setMessageText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const { data: messages, isLoading: messagesLoading, error: messagesError } = useQuery({
    queryKey: ["/api/messages"],
    retry: false,
  });

  const { data: conversation, isLoading: conversationLoading } = useQuery({
    queryKey: ["/api/conversations", selectedConversation],
    enabled: !!selectedConversation,
    retry: false,
  });

  const sendMessageMutation = useMutation({
    mutationFn: async (data: { receiverId: string; content: string; projectId?: string }) => {
      return await apiRequest("POST", "/api/messages", data);
    },
    onSuccess: () => {
      setMessageText("");
      queryClient.invalidateQueries({ queryKey: ["/api/messages"] });
      queryClient.invalidateQueries({ queryKey: ["/api/conversations", selectedConversation] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Handle unauthorized errors
  useEffect(() => {
    if (messagesError && isUnauthorizedError(messagesError as Error)) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [messagesError, toast]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !selectedConversation) return;

    sendMessageMutation.mutate({
      receiverId: selectedConversation,
      content: messageText.trim(),
    });
  };

  const getUserInitials = (firstName?: string, lastName?: string) => {
    if (firstName && lastName) {
      return `${firstName[0]}${lastName[0]}`.toUpperCase();
    }
    return "U";
  };

  const getUserName = (firstName?: string, lastName?: string) => {
    if (firstName && lastName) {
      return `${firstName} ${lastName}`;
    }
    return "User";
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = (now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString();
    }
  };

  // Group messages by sender for conversation view
  const groupedMessages = conversation?.reduce((groups: any[], message: any, index: number) => {
    const prevMessage = conversation[index - 1];
    const isSameUser = prevMessage && prevMessage.senderId === message.senderId;
    
    if (!isSameUser) {
      groups.push([message]);
    } else {
      groups[groups.length - 1].push(message);
    }
    
    return groups;
  }, []) || [];

  // Get unique conversations from messages
  const conversations = messages?.reduce((convs: any[], message: any) => {
    const otherUserId = message.senderId === user?.id ? message.receiverId : message.senderId;
    const existingConv = convs.find(c => c.userId === otherUserId);
    
    if (!existingConv) {
      convs.push({
        userId: otherUserId,
        user: message.senderId === user?.id ? message.receiver : message.sender,
        lastMessage: message,
        unreadCount: message.status === 'sent' && message.receiverId === user?.id ? 1 : 0,
      });
    } else {
      if (new Date(message.createdAt) > new Date(existingConv.lastMessage.createdAt)) {
        existingConv.lastMessage = message;
      }
      if (message.status === 'sent' && message.receiverId === user?.id) {
        existingConv.unreadCount++;
      }
    }
    
    return convs;
  }, []) || [];

  const filteredConversations = conversations.filter(conv =>
    getUserName(conv.user?.firstName, conv.user?.lastName)
      .toLowerCase()
      .includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Messages</h1>
          <p className="text-lg text-muted-foreground">
            Communicate with contractors and property owners
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-16rem)]">
          {/* Conversations List */}
          <div className="lg:col-span-1">
            <Card className="h-full flex flex-col">
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="flex items-center">
                    <MessageCircle className="w-5 h-5 mr-2" />
                    Conversations
                  </span>
                  <Badge variant="secondary" data-testid="badge-conversation-count">
                    {conversations.length}
                  </Badge>
                </CardTitle>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Search conversations..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                    data-testid="input-search-conversations"
                  />
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto p-0">
                {messagesLoading ? (
                  <div className="p-4 space-y-4">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="flex items-center space-x-3 animate-pulse">
                        <div className="w-10 h-10 bg-muted rounded-full"></div>
                        <div className="flex-1">
                          <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                          <div className="h-3 bg-muted rounded w-1/2"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : filteredConversations.length > 0 ? (
                  <div className="divide-y divide-border">
                    {filteredConversations.map((conv) => (
                      <div
                        key={conv.userId}
                        onClick={() => setSelectedConversation(conv.userId)}
                        className={`p-4 cursor-pointer hover:bg-muted/50 transition-colors ${
                          selectedConversation === conv.userId ? "bg-muted" : ""
                        }`}
                        data-testid={`conversation-${conv.userId}`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="relative">
                            <Avatar className="w-10 h-10">
                              <AvatarImage src={conv.user?.profileImageUrl} />
                              <AvatarFallback>
                                {getUserInitials(conv.user?.firstName, conv.user?.lastName)}
                              </AvatarFallback>
                            </Avatar>
                            {conv.unreadCount > 0 && (
                              <Badge className="absolute -top-2 -right-2 w-5 h-5 p-0 flex items-center justify-center text-xs bg-primary">
                                {conv.unreadCount}
                              </Badge>
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <p className="text-sm font-medium text-foreground truncate">
                                {getUserName(conv.user?.firstName, conv.user?.lastName)}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {formatTime(conv.lastMessage.createdAt)}
                              </p>
                            </div>
                            <p className="text-sm text-muted-foreground truncate">
                              {conv.lastMessage.content}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-8 text-center">
                    <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No conversations yet</p>
                    <p className="text-sm text-muted-foreground mt-2">
                      Start messaging by submitting bids on projects
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Chat Area */}
          <div className="lg:col-span-2">
            <Card className="h-full flex flex-col">
              {selectedConversation ? (
                <>
                  {/* Chat Header */}
                  <CardHeader className="border-b border-border">
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={conversations.find(c => c.userId === selectedConversation)?.user?.profileImageUrl} />
                        <AvatarFallback>
                          {getUserInitials(
                            conversations.find(c => c.userId === selectedConversation)?.user?.firstName,
                            conversations.find(c => c.userId === selectedConversation)?.user?.lastName
                          )}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <h3 className="font-semibold text-foreground" data-testid="text-chat-user-name">
                          {getUserName(
                            conversations.find(c => c.userId === selectedConversation)?.user?.firstName,
                            conversations.find(c => c.userId === selectedConversation)?.user?.lastName
                          )}
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          {conversations.find(c => c.userId === selectedConversation)?.user?.role === 'contractor' 
                            ? 'Contractor' 
                            : 'Property Owner'
                          }
                        </p>
                      </div>
                    </div>
                  </CardHeader>

                  {/* Messages */}
                  <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
                    {conversationLoading ? (
                      <div className="space-y-4">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="flex space-x-3 animate-pulse">
                            <div className="w-8 h-8 bg-muted rounded-full"></div>
                            <div className="flex-1">
                              <div className="h-16 bg-muted rounded-lg"></div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : groupedMessages.length > 0 ? (
                      groupedMessages.map((group, groupIndex) => {
                        const isCurrentUser = group[0].senderId === user?.id;
                        
                        return (
                          <div
                            key={groupIndex}
                            className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
                          >
                            <div className={`flex max-w-xs lg:max-w-md space-x-3 ${isCurrentUser ? 'flex-row-reverse space-x-reverse' : ''}`}>
                              {!isCurrentUser && (
                                <Avatar className="w-8 h-8">
                                  <AvatarImage src={conversations.find(c => c.userId === selectedConversation)?.user?.profileImageUrl} />
                                  <AvatarFallback>
                                    {getUserInitials(
                                      conversations.find(c => c.userId === selectedConversation)?.user?.firstName,
                                      conversations.find(c => c.userId === selectedConversation)?.user?.lastName
                                    )}
                                  </AvatarFallback>
                                </Avatar>
                              )}
                              <div className="space-y-2">
                                {group.map((message: any) => (
                                  <div
                                    key={message.id}
                                    className={`px-4 py-2 rounded-lg ${
                                      isCurrentUser
                                        ? 'bg-primary text-primary-foreground'
                                        : 'bg-muted text-foreground'
                                    }`}
                                    data-testid={`message-${message.id}`}
                                  >
                                    <p className="text-sm">{message.content}</p>
                                  </div>
                                ))}
                                <div className={`flex items-center space-x-2 text-xs text-muted-foreground ${isCurrentUser ? 'justify-end' : ''}`}>
                                  <Clock className="w-3 h-3" />
                                  <span>{formatTime(group[group.length - 1].createdAt)}</span>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground">No messages yet</p>
                        <p className="text-sm text-muted-foreground mt-2">
                          Start the conversation below
                        </p>
                      </div>
                    )}
                  </CardContent>

                  {/* Message Input */}
                  <div className="border-t border-border p-4">
                    <form onSubmit={handleSendMessage} className="flex space-x-3">
                      <Textarea
                        placeholder="Type your message..."
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        className="flex-1 min-h-[40px] max-h-[120px] resize-none"
                        rows={1}
                        data-testid="textarea-message-input"
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && !e.shiftKey) {
                            e.preventDefault();
                            handleSendMessage(e);
                          }
                        }}
                      />
                      <Button
                        type="submit"
                        disabled={!messageText.trim() || sendMessageMutation.isPending}
                        className="bg-primary text-primary-foreground hover:bg-primary/90"
                        data-testid="button-send-message"
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </form>
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center">
                  <div className="text-center">
                    <MessageCircle className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      Select a conversation
                    </h3>
                    <p className="text-muted-foreground">
                      Choose a conversation from the left to start messaging
                    </p>
                  </div>
                </div>
              )}
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
