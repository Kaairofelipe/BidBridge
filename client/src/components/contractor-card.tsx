import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin, Hammer, Star, MessageCircle } from "lucide-react";
import { Link } from "wouter";

interface ContractorCardProps {
  contractor: any;
}

export default function ContractorCard({ contractor }: ContractorCardProps) {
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

  return (
    <Card className="overflow-hidden hover:shadow-md transition-shadow" data-testid={`card-contractor-${contractor.id}`}>
      <CardContent className="p-6">
        <div className="flex items-center space-x-4 mb-4">
          <Avatar className="w-12 h-12">
            <AvatarImage src={contractor.profileImageUrl} alt={getUserName(contractor.firstName, contractor.lastName, contractor.businessName)} />
            <AvatarFallback>{getUserInitials(contractor.firstName, contractor.lastName)}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <Link href={`/contractors/${contractor.id}`}>
              <h3 className="text-lg font-semibold text-foreground hover:text-primary cursor-pointer" data-testid={`text-contractor-name-${contractor.id}`}>
                {getUserName(contractor.firstName, contractor.lastName, contractor.businessName)}
              </h3>
            </Link>
            <p className="text-sm text-muted-foreground" data-testid={`text-contractor-specialty-${contractor.id}`}>
              {contractor.specialties?.[0] || "General Contractor"}
            </p>
            <div className="flex items-center mt-1">
              <div className="flex">
                {renderStars(contractor.rating || 0)}
              </div>
              <span className="text-sm text-muted-foreground ml-2" data-testid={`text-contractor-rating-${contractor.id}`}>
                {((contractor.rating || 0) / 10).toFixed(1)} ({contractor.reviewCount || 0} reviews)
              </span>
            </div>
          </div>
        </div>
        
        {contractor.portfolioItems && contractor.portfolioItems.length > 0 && (
          <div className="grid grid-cols-2 gap-2 mb-4">
            {contractor.portfolioItems.slice(0, 2).map((item: any, index: number) => (
              <img 
                key={index}
                src={item.images?.[0] || "/placeholder-image.jpg"} 
                alt={item.title}
                className="w-full h-20 rounded-lg object-cover"
                data-testid={`img-portfolio-${contractor.id}-${index}`}
              />
            ))}
          </div>
        )}
        
        <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
          <span className="flex items-center">
            <MapPin className="w-4 h-4 mr-1" />
            {contractor.location || "Location not specified"}
          </span>
          <span className="flex items-center">
            <Hammer className="w-4 h-4 mr-1" />
            {contractor.experience || 0} years exp.
          </span>
        </div>
        
        <div className="flex space-x-2">
          <Link href={`/contractors/${contractor.id}`}>
            <Button 
              variant="outline" 
              className="flex-1"
              data-testid={`button-view-profile-${contractor.id}`}
            >
              View Profile
            </Button>
          </Link>
          <Button 
            className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
            data-testid={`button-message-${contractor.id}`}
          >
            <MessageCircle className="w-4 h-4 mr-1" />
            Message
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
