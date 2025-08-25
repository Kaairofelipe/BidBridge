import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin, Calendar, DollarSign, Heart } from "lucide-react";
import { Link } from "wouter";
import BidModal from "./bid-modal";
import { useState } from "react";

interface ProjectCardProps {
  project: any;
  compact?: boolean;
}

export default function ProjectCard({ project, compact = false }: ProjectCardProps) {
  const [showBidModal, setShowBidModal] = useState(false);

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
    return "Project Owner";
  };

  return (
    <>
      <Card className="overflow-hidden hover:shadow-md transition-shadow" data-testid={`card-project-${project.id}`}>
        <CardContent className="p-6">
          <div className={`flex justify-between items-start mb-4 ${compact ? "flex-col space-y-3" : ""}`}>
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <Link href={`/projects/${project.id}`}>
                  <h3 className="text-xl font-semibold text-foreground hover:text-primary cursor-pointer" data-testid={`text-project-title-${project.id}`}>
                    {project.title}
                  </h3>
                </Link>
                <Badge className={getStatusColor(project.status || "posted")}>
                  {getStatusText(project.status || "posted")}
                </Badge>
              </div>
              <p className="text-muted-foreground text-sm mb-3 line-clamp-2" data-testid={`text-project-description-${project.id}`}>
                {project.description}
              </p>
              <div className="flex items-center space-x-6 text-sm text-muted-foreground">
                <span className="flex items-center">
                  <MapPin className="w-4 h-4 mr-1" />
                  {project.location}
                </span>
                {project.deadline && (
                  <span className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    Deadline: {new Date(project.deadline).toLocaleDateString()}
                  </span>
                )}
                <span className="flex items-center">
                  <DollarSign className="w-4 h-4 mr-1" />
                  Budget: {formatBudget(project.budgetMin, project.budgetMax)}
                </span>
              </div>
            </div>
            {!compact && project.images && project.images.length > 0 && (
              <div className="ml-4">
                <img 
                  src={project.images[0]} 
                  alt={project.title} 
                  className="w-24 h-16 rounded-lg object-cover"
                  data-testid={`img-project-${project.id}`}
                />
              </div>
            )}
          </div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Avatar className="w-8 h-8">
                  <AvatarImage src={project.owner?.profileImageUrl} alt={getUserName(project.owner?.firstName, project.owner?.lastName)} />
                  <AvatarFallback>{getUserInitials(project.owner?.firstName, project.owner?.lastName)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium text-foreground" data-testid={`text-owner-name-${project.id}`}>
                    {getUserName(project.owner?.firstName, project.owner?.lastName)}
                  </p>
                  <p className="text-xs text-muted-foreground">Property Owner</p>
                </div>
              </div>
              <div className="text-sm text-muted-foreground">
                <span className="font-medium" data-testid={`text-bid-count-${project.id}`}>0 bids</span> received
              </div>
            </div>
            <div className="flex space-x-2">
              <Button 
                variant="outline" 
                size="sm"
                data-testid={`button-save-${project.id}`}
              >
                <Heart className="w-4 h-4 mr-1" />
                Save
              </Button>
              <Button 
                size="sm"
                onClick={() => setShowBidModal(true)}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid={`button-submit-bid-${project.id}`}
              >
                Submit Bid
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <BidModal 
        open={showBidModal}
        onOpenChange={setShowBidModal}
        project={project}
      />
    </>
  );
}
