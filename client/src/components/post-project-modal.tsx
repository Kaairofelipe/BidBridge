import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { CloudUpload } from "lucide-react";

interface PostProjectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function PostProjectModal({ open, onOpenChange }: PostProjectModalProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    title: "",
    category: "",
    description: "",
    budgetMin: "",
    budgetMax: "",
    location: "",
    deadline: "",
  });

  const createProjectMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/projects", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Project posted successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/projects"] });
      onOpenChange(false);
      setFormData({
        title: "",
        category: "",
        description: "",
        budgetMin: "",
        budgetMax: "",
        location: "",
        deadline: "",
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
        description: "Failed to post project. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const projectData = {
      ...formData,
      budgetMin: formData.budgetMin ? parseInt(formData.budgetMin) : undefined,
      budgetMax: formData.budgetMax ? parseInt(formData.budgetMax) : undefined,
      deadline: formData.deadline ? new Date(formData.deadline).toISOString() : undefined,
      status: "posted",
    };
    
    createProjectMutation.mutate(projectData);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="modal-post-project">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold text-foreground">Post New Project</DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="title" className="text-sm font-medium text-foreground">Project Title</Label>
            <Input
              id="title"
              placeholder="e.g., Kitchen Renovation - Modern Update"
              value={formData.title}
              onChange={(e) => handleInputChange("title", e.target.value)}
              required
              data-testid="input-project-title"
            />
          </div>
          
          <div>
            <Label htmlFor="category" className="text-sm font-medium text-foreground">Category</Label>
            <Select onValueChange={(value) => handleInputChange("category", value)} required>
              <SelectTrigger data-testid="select-project-category">
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="kitchen">Kitchen Renovation</SelectItem>
                <SelectItem value="bathroom">Bathroom Remodel</SelectItem>
                <SelectItem value="flooring">Flooring</SelectItem>
                <SelectItem value="painting">Painting</SelectItem>
                <SelectItem value="electrical">Electrical</SelectItem>
                <SelectItem value="plumbing">Plumbing</SelectItem>
                <SelectItem value="roofing">Roofing</SelectItem>
                <SelectItem value="hvac">HVAC</SelectItem>
                <SelectItem value="landscaping">Landscaping</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
          
          <div>
            <Label htmlFor="description" className="text-sm font-medium text-foreground">Project Description</Label>
            <Textarea
              id="description"
              rows={4}
              placeholder="Describe your project in detail..."
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              required
              data-testid="textarea-project-description"
            />
          </div>
          
          <div>
            <Label htmlFor="location" className="text-sm font-medium text-foreground">Location</Label>
            <Input
              id="location"
              placeholder="e.g., San Francisco, CA"
              value={formData.location}
              onChange={(e) => handleInputChange("location", e.target.value)}
              required
              data-testid="input-project-location"
            />
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="budgetMin" className="text-sm font-medium text-foreground">Minimum Budget ($)</Label>
              <Input
                id="budgetMin"
                type="number"
                placeholder="5000"
                value={formData.budgetMin}
                onChange={(e) => handleInputChange("budgetMin", e.target.value)}
                data-testid="input-budget-min"
              />
            </div>
            <div>
              <Label htmlFor="budgetMax" className="text-sm font-medium text-foreground">Maximum Budget ($)</Label>
              <Input
                id="budgetMax"
                type="number"
                placeholder="15000"
                value={formData.budgetMax}
                onChange={(e) => handleInputChange("budgetMax", e.target.value)}
                data-testid="input-budget-max"
              />
            </div>
          </div>
          
          <div>
            <Label htmlFor="deadline" className="text-sm font-medium text-foreground">Project Deadline</Label>
            <Input
              id="deadline"
              type="date"
              value={formData.deadline}
              onChange={(e) => handleInputChange("deadline", e.target.value)}
              data-testid="input-project-deadline"
            />
          </div>
          
          <div>
            <Label className="text-sm font-medium text-foreground">Project Photos</Label>
            <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
              <CloudUpload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-muted-foreground">Drop files here or click to upload</p>
              <p className="text-sm text-muted-foreground mt-1">PNG, JPG, GIF up to 10MB</p>
            </div>
          </div>
          
          <div className="flex justify-end space-x-3 pt-6 border-t border-border">
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel-project"
            >
              Cancel
            </Button>
            <Button 
              type="submit"
              disabled={createProjectMutation.isPending}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              data-testid="button-submit-project"
            >
              {createProjectMutation.isPending ? "Posting..." : "Post Project"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
