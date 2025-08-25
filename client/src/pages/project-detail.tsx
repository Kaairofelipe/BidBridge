import { useEffect, useState } from "react";
import { useParams } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/header";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BidModal from "@/components/bid-modal";
import { 
  MapPin, 
  Calendar, 
  DollarSign, 
  Clock, 
  Heart, 
  MessageCircle, 
  Star,
  CheckCircle,
  XCircle,
  Eye
} from "lucide-react";

export default function ProjectDetail() {
  const params = useParams();
  const projectId = params.id;
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const queryClient = useQueryClient();
  const [showBidModal, setShowBidModal] = useState(false);

  const { data: project, isLoading: projectLoading, error: projectError } = useQuery({
    queryKey: ["/api/projects", projectId],
    enabled: !!projectId,
    retry: false,
  });

  const { data: bids, isLoading: bidsLoading } = useQuery({
    queryKey: ["/api/projects", projectId, "bids"],
    enabled: !!projectId,
    retry: false,
  });

  const updateBidStatusMutation = useMutation({
    mutationFn: async ({ bidId, status }: { bidId: string; status: 'accepted' | 'rejected' }) => {
      return await apiRequest("PUT", `/api/bids/${bidId}/status`, { status });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Bid status updated successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/projects", projectId, "bids"] });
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
        description: "Failed to update bid status. Please try again.",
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
    if (projectError && isUnauthorizedError(projectError as Error)) {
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
  }, [projectError, toast]);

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

  if (!project) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">Project Not Found</h1>
            <p className="text-muted-foreground">The project you're looking for doesn't exist.</p>
          </div>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "posted":
        return "bg-accent/10 text-accent";
      case "bidding":
        return "bg-accent/10 text-accent";
      case "awarded":
        return "bg-primary/10 text-primary";
      case "in_progress":
        return "bg-blue-100 text-blue-700";
      case "completed":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "posted":
        return "Open for Bids";
      case "bidding":
        return "Bidding";
      case "awarded":
        return "Awarded";
      case "in_progress":
        return "In Progress";
      case "completed":
        return "Completed";
      default:
        return "Draft";
    }
  };

  const formatBudget = (min: number, max: number) => {
    const formatAmount = (amount: number) => {
      if (amount >= 1000) {
        return `$${(amount / 1000).toFixed(0)}k`;
      }
      return `$${amount.toLocaleString()}`;
    };
    
    if (min && max) {
      return `${formatAmount(min)} - ${formatAmount(max)}`;
    } else if (min) {
      return `${formatAmount(min)}+`;
    } else if (max) {
      return `Up to ${formatAmount(max)}`;
    }
    return "Budget TBD";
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

  const isProjectOwner = user?.id === project.ownerId;
  const canBid = user?.role === 'contractor' && !isProjectOwner && 
                 ['posted', 'bidding'].includes(project.status);

  return (
    <>
      <div className="min-h-screen bg-background">
        <Header />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Project Header */}
          <div className="mb-8">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <h1 className="text-3xl font-bold text-foreground" data-testid="text-project-title">
                    {project.title}
                  </h1>
                  <Badge className={getStatusColor(project.status || "posted")}>
                    {getStatusText(project.status || "posted")}
                  </Badge>
                </div>
                <div className="flex items-center space-x-6 text-muted-foreground">
                  <span className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    {project.location}
                  </span>
                  <span className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    Posted {new Date(project.createdAt).toLocaleDateString()}
                  </span>
                  {project.deadline && (
                    <span className="flex items-center">
                      <Clock className="w-4 h-4 mr-1" />
                      Deadline: {new Date(project.deadline).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex space-x-3">
                <Button variant="outline" data-testid="button-save-project">
                  <Heart className="w-4 h-4 mr-2" />
                  Save
                </Button>
                {canBid && (
                  <Button 
                    onClick={() => setShowBidModal(true)}
                    className="bg-primary text-primary-foreground hover:bg-primary/90"
                    data-testid="button-submit-bid"
                  >
                    Submit Bid
                  </Button>
                )}
                <Button variant="outline" data-testid="button-message-owner">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Message
                </Button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main Content */}
            <div className="lg:col-span-2">
              <Tabs defaultValue="details" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="details" data-testid="tab-project-details">Details</TabsTrigger>
                  <TabsTrigger value="bids" data-testid="tab-project-bids">
                    Bids ({bids?.length || 0})
                  </TabsTrigger>
                  <TabsTrigger value="activity" data-testid="tab-project-activity">Activity</TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Project Description</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-foreground leading-relaxed mb-6" data-testid="text-project-description">
                        {project.description}
                      </p>
                      
                      {project.images && project.images.length > 0 && (
                        <div className="mb-6">
                          <h4 className="text-lg font-semibold text-foreground mb-3">Project Images</h4>
                          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                            {project.images.map((image: string, index: number) => (
                              <img
                                key={index}
                                src={image}
                                alt={`Project image ${index + 1}`}
                                className="w-full h-32 object-cover rounded-lg"
                                data-testid={`img-project-${index}`}
                              />
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                          <h4 className="text-lg font-semibold text-foreground mb-2">Category</h4>
                          <p className="text-muted-foreground capitalize" data-testid="text-project-category">
                            {project.category}
                          </p>
                        </div>
                        <div>
                          <h4 className="text-lg font-semibold text-foreground mb-2">Budget Range</h4>
                          <p className="text-muted-foreground" data-testid="text-project-budget">
                            {formatBudget(project.budgetMin, project.budgetMax)}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="bids" className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Submitted Bids</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {bidsLoading ? (
                        <div className="space-y-4">
                          {[1, 2, 3].map((i) => (
                            <div key={i} className="border border-border rounded-lg p-4 animate-pulse">
                              <div className="flex items-center space-x-4 mb-4">
                                <div className="w-10 h-10 bg-muted rounded-full"></div>
                                <div className="flex-1">
                                  <div className="h-4 bg-muted rounded w-1/4 mb-2"></div>
                                  <div className="h-3 bg-muted rounded w-1/3"></div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : bids && bids.length > 0 ? (
                        <div className="space-y-4">
                          {bids.map((bid: any) => (
                            <div 
                              key={bid.id} 
                              className="border border-border rounded-lg p-4 hover:shadow-sm transition-shadow"
                              data-testid={`bid-${bid.id}`}
                            >
                              <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center space-x-4">
                                  <Avatar className="w-10 h-10">
                                    <AvatarImage src={bid.contractor?.profileImageUrl} />
                                    <AvatarFallback>
                                      {getUserInitials(bid.contractor?.firstName, bid.contractor?.lastName)}
                                    </AvatarFallback>
                                  </Avatar>
                                  <div>
                                    <h4 className="font-semibold text-foreground" data-testid={`text-bid-contractor-${bid.id}`}>
                                      {getUserName(bid.contractor?.firstName, bid.contractor?.lastName)}
                                    </h4>
                                    <p className="text-sm text-muted-foreground">
                                      {bid.contractor?.specialties?.[0] || "Contractor"}
                                    </p>
                                    <div className="flex items-center mt-1">
                                      <div className="flex text-yellow-400">
                                        {[1, 2, 3, 4, 5].map((star) => (
                                          <Star 
                                            key={star} 
                                            className={`w-3 h-3 ${
                                              star <= (bid.contractor?.rating || 0) / 10 
                                                ? 'fill-current' 
                                                : ''
                                            }`} 
                                          />
                                        ))}
                                      </div>
                                      <span className="text-xs text-muted-foreground ml-2">
                                        {((bid.contractor?.rating || 0) / 10).toFixed(1)} 
                                        ({bid.contractor?.reviewCount || 0} reviews)
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <div className="text-2xl font-bold text-primary" data-testid={`text-bid-amount-${bid.id}`}>
                                    ${bid.amount.toLocaleString()}
                                  </div>
                                  <p className="text-sm text-muted-foreground" data-testid={`text-bid-timeline-${bid.id}`}>
                                    {bid.timeline}
                                  </p>
                                </div>
                              </div>
                              
                              <p className="text-foreground mb-4" data-testid={`text-bid-description-${bid.id}`}>
                                {bid.description}
                              </p>
                              
                              <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                                  <span>Submitted {new Date(bid.createdAt).toLocaleDateString()}</span>
                                  <Badge 
                                    variant={bid.status === 'accepted' ? 'default' : 
                                           bid.status === 'rejected' ? 'destructive' : 'secondary'}
                                  >
                                    {bid.status}
                                  </Badge>
                                </div>
                                
                                {isProjectOwner && bid.status === 'pending' && (
                                  <div className="flex space-x-2">
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => updateBidStatusMutation.mutate({ bidId: bid.id, status: 'rejected' })}
                                      disabled={updateBidStatusMutation.isPending}
                                      data-testid={`button-reject-bid-${bid.id}`}
                                    >
                                      <XCircle className="w-4 h-4 mr-1" />
                                      Reject
                                    </Button>
                                    <Button
                                      size="sm"
                                      onClick={() => updateBidStatusMutation.mutate({ bidId: bid.id, status: 'accepted' })}
                                      disabled={updateBidStatusMutation.isPending}
                                      className="bg-accent text-accent-foreground hover:bg-accent/90"
                                      data-testid={`button-accept-bid-${bid.id}`}
                                    >
                                      <CheckCircle className="w-4 h-4 mr-1" />
                                      Accept
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <Eye className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                          <p className="text-muted-foreground">No bids submitted yet</p>
                          <p className="text-sm text-muted-foreground mt-2">
                            Be the first to submit a bid for this project
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="activity" className="mt-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Project Activity</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-2 h-2 bg-primary rounded-full"></div>
                          <div>
                            <p className="text-sm text-foreground">
                              Project created by {getUserName(project.owner?.firstName, project.owner?.lastName)}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(project.createdAt).toLocaleString()}
                            </p>
                          </div>
                        </div>
                        
                        {bids && bids.map((bid: any) => (
                          <div key={bid.id} className="flex items-center space-x-3">
                            <div className="w-2 h-2 bg-accent rounded-full"></div>
                            <div>
                              <p className="text-sm text-foreground">
                                New bid submitted by {getUserName(bid.contractor?.firstName, bid.contractor?.lastName)}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {new Date(bid.createdAt).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              {/* Project Owner Card */}
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Project Owner</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center space-x-3 mb-4">
                    <Avatar className="w-12 h-12">
                      <AvatarImage src={project.owner?.profileImageUrl} />
                      <AvatarFallback>
                        {getUserInitials(project.owner?.firstName, project.owner?.lastName)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <h4 className="font-semibold text-foreground" data-testid="text-owner-name">
                        {getUserName(project.owner?.firstName, project.owner?.lastName)}
                      </h4>
                      <p className="text-sm text-muted-foreground">Property Owner</p>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full" data-testid="button-contact-owner">
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Contact Owner
                  </Button>
                </CardContent>
              </Card>

              {/* Project Stats */}
              <Card>
                <CardHeader>
                  <CardTitle>Project Stats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Total Bids</span>
                    <span className="font-semibold text-foreground" data-testid="text-total-bids">
                      {bids?.length || 0}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Average Bid</span>
                    <span className="font-semibold text-foreground" data-testid="text-average-bid">
                      {bids && bids.length > 0 
                        ? `$${Math.round(bids.reduce((sum: number, bid: any) => sum + bid.amount, 0) / bids.length).toLocaleString()}`
                        : "N/A"
                      }
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Budget Range</span>
                    <span className="font-semibold text-foreground">
                      {formatBudget(project.budgetMin, project.budgetMax)}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      <BidModal 
        open={showBidModal}
        onOpenChange={setShowBidModal}
        project={project}
      />
    </>
  );
}
