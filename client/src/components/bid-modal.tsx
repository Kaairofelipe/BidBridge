import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

interface BidModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  project: any;
}

export default function BidModal({ open, onOpenChange, project }: BidModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    amount: "",
    timeline: "",
    description: "",
  });

  const createBidMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", `/api/projects/${project.id}/bids`, data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Bid submitted successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/projects", project.id, "bids"] });
      onOpenChange(false);
      setFormData({
        amount: "",
        timeline: "",
        description: "",
      });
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
        description: "Failed to submit bid. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const bidData = {
      amount: parseInt(formData.amount),
      timeline: formData.timeline,
      description: formData.description,
    };
    
    createBidMutation.mutate(bidData);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const formatBudget = (min: number, max: number) => {
    if (min && max) {
      return `$${min.toLocaleString()} - $${max.toLocaleString()}`;
    } else if (min) {
      return `$${min.toLocaleString()}+`;
    } else if (max) {
      return `Up to $${max.toLocaleString()}`;
    }
    return "Budget TBD";
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl" data-testid="modal-submit-bid">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-foreground">Submit Bid</DialogTitle>
        </DialogHeader>
        
        {/* Project Summary */}
        <div className="bg-muted/50 rounded-lg p-4 mb-6">
          <h3 className="font-semibold text-foreground mb-2" data-testid="text-bid-project-title">
            {project.title}
          </h3>
          <p className="text-sm text-muted-foreground mb-2" data-testid="text-bid-project-description">
            {project.description}
          </p>
          <div className="text-sm text-muted-foreground">
            <span className="font-medium">Budget: </span>
            {formatBudget(project.budgetMin, project.budgetMax)}
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="amount" className="text-sm font-medium text-foreground">Your Bid Amount ($)</Label>
            <Input
              id="amount"
              type="number"
              placeholder="15000"
              value={formData.amount}
              onChange={(e) => handleInputChange("amount", e.target.value)}
              required
              data-testid="input-bid-amount"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Enter your total project cost estimate
            </p>
          </div>
          
          <div>
            <Label htmlFor="timeline" className="text-sm font-medium text-foreground">Project Timeline</Label>
            <Input
              id="timeline"
              placeholder="e.g., 2-3 weeks, 1 month"
              value={formData.timeline}
              onChange={(e) => handleInputChange("timeline", e.target.value)}
              required
              data-testid="input-bid-timeline"
            />
            <p className="text-xs text-muted-foreground mt-1">
              How long will the project take to complete?
            </p>
          </div>
          
          <div>
            <Label htmlFor="description" className="text-sm font-medium text-foreground">Proposal Description</Label>
            <Textarea
              id="description"
              rows={4}
              placeholder="Describe your approach, materials, experience, and why you're the best choice for this project..."
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              required
              data-testid="textarea-bid-description"
            />
          </div>
          
          <div className="flex justify-end space-x-3 pt-6 border-t border-border">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel-bid"
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              disabled={createBidMutation.isPending}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid="button-submit-bid"
            >
              {createBidMutation.isPending ? "Submitting..." : "Submit Bid"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
