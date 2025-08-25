import { useEffect, useState } from "react";
import { useParams } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/header";
import { useQuery } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  MapPin, 
  Calendar, 
  Star, 
  MessageCircle, 
  Hammer,
  Award,
  Clock,
  CheckCircle,
  Eye
} from "lucide-react";

export default function ContractorProfile() {
  const params = useParams();
  const contractorId = params.id;
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  const { data: contractor, isLoading: contractorLoading, error: contractorError } = useQuery({
    queryKey: ["/api/contractors", contractorId],
    enabled: !!contractorId,
    retry: false,
  });

  const { data: portfolio, isLoading: portfolioLoading } = useQuery({
    queryKey: ["/api/contractors", contractorId, "portfolio"],
    enabled: !!contractorId,
    retry: false,
  });

  const { data: reviews, isLoading: reviewsLoading } = useQuery({
    queryKey: ["/api/contractors", contractorId, "reviews"],
    enabled: !!contractorId,
    retry: false,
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
    if (contractorError && isUnauthorizedError(contractorError as Error)) {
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
  }, [contractorError, toast]);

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

  if (!contractor) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">Contractor Not Found</h1>
            <p className="text-muted-foreground">The contractor profile you're looking for doesn't exist.</p>
          </div>
        </div>
      </div>
    );
  }

  const getUserInitials = (firstName?: string, lastName?: string) => {
    if (firstName && lastName) {
      return `${firstName[0]}${lastName[0]}`.toUpperCase();
    }
    return "C";
  };

  const getUserName = (firstName?: string, lastName?: string, businessName?: string) => {
    if (businessName) {
      return businessName;
    }
    if (firstName && lastName) {
      return `${firstName} ${lastName}`;
    }
    return "Contractor";
  };

  const renderStars = (rating: number) => {
    const stars = [];
    const actualRating = rating / 10; // Convert from stored integer format
    
    for (let i = 1; i <= 5; i++) {
      if (i <= actualRating) {
        stars.push(<Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />);
      } else if (i - 0.5 <= actualRating) {
        stars.push(<Star key={i} className="w-4 h-4 fill-yellow-400/50 text-yellow-400" />);
      } else {
        stars.push(<Star key={i} className="w-4 h-4 text-gray-300" />);
      }
    }
    return stars;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Contractor Header */}
        <div className="mb-8">
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center space-x-6">
              <Avatar className="w-24 h-24">
                <AvatarImage src={contractor.profileImageUrl} alt={getUserName(contractor.firstName, contractor.lastName, contractor.businessName)} />
                <AvatarFallback className="text-2xl">
                  {getUserInitials(contractor.firstName, contractor.lastName)}
                </AvatarFallback>
              </Avatar>
              <div>
                <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="text-contractor-name">
                  {getUserName(contractor.firstName, contractor.lastName, contractor.businessName)}
                </h1>
                <div className="flex items-center space-x-4 mb-3">
                  <div className="flex items-center">
                    {renderStars(contractor.rating || 0)}
                    <span className="ml-2 text-lg font-semibold text-foreground" data-testid="text-contractor-rating">
                      {((contractor.rating || 0) / 10).toFixed(1)}
                    </span>
                  </div>
                  <span className="text-muted-foreground" data-testid="text-contractor-reviews">
                    ({contractor.reviewCount || 0} reviews)
                  </span>
                  {contractor.verified && (
                    <Badge className="bg-accent text-accent-foreground">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Verified
                    </Badge>
                  )}
                </div>
                <div className="flex items-center space-x-6 text-muted-foreground">
                  {contractor.location && (
                    <span className="flex items-center">
                      <MapPin className="w-4 h-4 mr-1" />
                      {contractor.location}
                    </span>
                  )}
                  <span className="flex items-center">
                    <Hammer className="w-4 h-4 mr-1" />
                    {contractor.experience || 0} years experience
                  </span>
                  <span className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    Member since {formatDate(contractor.createdAt)}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex space-x-3">
              <Button 
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-message-contractor"
              >
                <MessageCircle className="w-4 h-4 mr-2" />
                Message
              </Button>
            </div>
          </div>

          {/* Specialties */}
          {contractor.specialties && contractor.specialties.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {contractor.specialties.map((specialty: string, index: number) => (
                <Badge key={index} variant="secondary" data-testid={`badge-specialty-${index}`}>
                  {specialty}
                </Badge>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="overview" data-testid="tab-contractor-overview">Overview</TabsTrigger>
                <TabsTrigger value="portfolio" data-testid="tab-contractor-portfolio">
                  Portfolio ({portfolio?.length || 0})
                </TabsTrigger>
                <TabsTrigger value="reviews" data-testid="tab-contractor-reviews">
                  Reviews ({reviews?.length || 0})
                </TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>About</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {contractor.description ? (
                      <p className="text-foreground leading-relaxed" data-testid="text-contractor-description">
                        {contractor.description}
                      </p>
                    ) : (
                      <p className="text-muted-foreground italic">
                        No description provided.
                      </p>
                    )}
                  </CardContent>
                </Card>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                          <Award className="w-6 h-6 text-primary" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-foreground" data-testid="text-contractor-rating-large">
                            {((contractor.rating || 0) / 10).toFixed(1)}
                          </p>
                          <p className="text-sm text-muted-foreground">Average Rating</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-6">
                      <div className="flex items-center space-x-4">
                        <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center">
                          <Clock className="w-6 h-6 text-accent" />
                        </div>
                        <div>
                          <p className="text-2xl font-bold text-foreground" data-testid="text-contractor-experience">
                            {contractor.experience || 0}
                          </p>
                          <p className="text-sm text-muted-foreground">Years Experience</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </TabsContent>

              <TabsContent value="portfolio" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Portfolio</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {portfolioLoading ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {[1, 2, 3, 4].map((i) => (
                          <div key={i} className="animate-pulse">
                            <div className="h-48 bg-muted rounded-lg mb-4"></div>
                            <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                            <div className="h-3 bg-muted rounded w-1/2"></div>
                          </div>
                        ))}
                      </div>
                    ) : portfolio && portfolio.length > 0 ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {portfolio.map((item: any) => (
                          <div key={item.id} className="group cursor-pointer" data-testid={`portfolio-item-${item.id}`}>
                            {item.images && item.images.length > 0 && (
                              <div className="relative overflow-hidden rounded-lg mb-4">
                                <img
                                  src={item.images[0]}
                                  alt={item.title}
                                  className="w-full h-48 object-cover transition-transform group-hover:scale-105"
                                  data-testid={`img-portfolio-${item.id}`}
                                />
                                {item.images.length > 1 && (
                                  <Badge className="absolute top-2 right-2 bg-black/50 text-white">
                                    +{item.images.length - 1} more
                                  </Badge>
                                )}
                              </div>
                            )}
                            <h4 className="font-semibold text-foreground mb-2" data-testid={`text-portfolio-title-${item.id}`}>
                              {item.title}
                            </h4>
                            {item.description && (
                              <p className="text-sm text-muted-foreground mb-2 line-clamp-2" data-testid={`text-portfolio-description-${item.id}`}>
                                {item.description}
                              </p>
                            )}
                            <div className="flex items-center justify-between text-sm text-muted-foreground">
                              <Badge variant="outline" className="capitalize">
                                {item.category}
                              </Badge>
                              {item.completedAt && (
                                <span>Completed {formatDate(item.completedAt)}</span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Eye className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No portfolio items yet</p>
                        <p className="text-sm text-muted-foreground mt-2">
                          This contractor hasn't added any portfolio items
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="reviews" className="mt-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Reviews & Ratings</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {reviewsLoading ? (
                      <div className="space-y-6">
                        {[1, 2, 3].map((i) => (
                          <div key={i} className="border-b border-border pb-6 animate-pulse">
                            <div className="flex items-center space-x-3 mb-3">
                              <div className="w-10 h-10 bg-muted rounded-full"></div>
                              <div className="flex-1">
                                <div className="h-4 bg-muted rounded w-1/4 mb-2"></div>
                                <div className="h-3 bg-muted rounded w-1/3"></div>
                              </div>
                            </div>
                            <div className="h-3 bg-muted rounded w-full mb-2"></div>
                            <div className="h-3 bg-muted rounded w-3/4"></div>
                          </div>
                        ))}
                      </div>
                    ) : reviews && reviews.length > 0 ? (
                      <div className="space-y-6">
                        {reviews.map((review: any) => (
                          <div key={review.id} className="border-b border-border pb-6 last:border-b-0" data-testid={`review-${review.id}`}>
                            <div className="flex items-start space-x-4 mb-3">
                              <Avatar className="w-10 h-10">
                                <AvatarImage src={review.reviewer?.profileImageUrl} />
                                <AvatarFallback>
                                  {getUserInitials(review.reviewer?.firstName, review.reviewer?.lastName)}
                                </AvatarFallback>
                              </Avatar>
                              <div className="flex-1">
                                <div className="flex items-center justify-between mb-2">
                                  <h5 className="font-semibold text-foreground" data-testid={`text-reviewer-name-${review.id}`}>
                                    {getUserName(review.reviewer?.firstName, review.reviewer?.lastName)}
                                  </h5>
                                  <span className="text-sm text-muted-foreground">
                                    {formatDate(review.createdAt)}
                                  </span>
                                </div>
                                <div className="flex items-center mb-3">
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <Star
                                      key={star}
                                      className={`w-4 h-4 ${
                                        star <= review.rating
                                          ? 'fill-yellow-400 text-yellow-400'
                                          : 'text-gray-300'
                                      }`}
                                    />
                                  ))}
                                  <span className="ml-2 text-sm font-medium text-foreground" data-testid={`text-review-rating-${review.id}`}>
                                    {review.rating}/5
                                  </span>
                                </div>
                                {review.comment && (
                                  <p className="text-foreground" data-testid={`text-review-comment-${review.id}`}>
                                    {review.comment}
                                  </p>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Star className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No reviews yet</p>
                        <p className="text-sm text-muted-foreground mt-2">
                          This contractor hasn't received any reviews
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Contact Card */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Contact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button 
                  className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                  data-testid="button-send-message"
                >
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Send Message
                </Button>
              </CardContent>
            </Card>

            {/* Stats Card */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle>Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Total Reviews</span>
                  <span className="font-semibold text-foreground" data-testid="text-total-reviews">
                    {contractor.reviewCount || 0}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Portfolio Items</span>
                  <span className="font-semibold text-foreground" data-testid="text-portfolio-count">
                    {portfolio?.length || 0}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Years Experience</span>
                  <span className="font-semibold text-foreground">
                    {contractor.experience || 0}
                  </span>
                </div>
                <Separator />
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Verified</span>
                  <span className="font-semibold text-foreground">
                    {contractor.verified ? (
                      <Badge className="bg-accent text-accent-foreground">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        Yes
                      </Badge>
                    ) : (
                      <Badge variant="secondary">No</Badge>
                    )}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
