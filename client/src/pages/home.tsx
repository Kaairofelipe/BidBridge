import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import Header from "@/components/header";
import Sidebar from "@/components/sidebar";
import ProjectCard from "@/components/project-card";
import ContractorCard from "@/components/contractor-card";
import PostProjectModal from "@/components/post-project-modal";
import { useQuery } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useState } from "react";

export default function Home() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [showPostModal, setShowPostModal] = useState(false);

  const { data: projects, isLoading: projectsLoading, error: projectsError } = useQuery({
    queryKey: ["/api/projects"],
    retry: false,
  });

  const { data: contractors, isLoading: contractorsLoading } = useQuery({
    queryKey: ["/api/contractors"],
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
    if (projectsError && isUnauthorizedError(projectsError as Error)) {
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
  }, [projectsError, toast]);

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

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <Sidebar />

          {/* Main Content */}
          <div className="lg:col-span-3">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-bold text-foreground">Active Projects</h2>
                <p className="text-muted-foreground mt-1">Browse renovation projects in your area</p>
              </div>
              <div className="flex items-center space-x-3">
                <select 
                  className="border border-border rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
                  data-testid="select-sort"
                >
                  <option value="newest">Sort by: Newest</option>
                  <option value="budget-high">Sort by: Budget (High to Low)</option>
                  <option value="budget-low">Sort by: Budget (Low to High)</option>
                  <option value="deadline">Sort by: Deadline</option>
                </select>
              </div>
            </div>

            {/* Projects List */}
            <div className="space-y-6 mb-12">
              {projectsLoading ? (
                <div className="space-y-6">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="bg-card rounded-xl shadow-sm border border-border p-6 animate-pulse">
                      <div className="h-4 bg-muted rounded w-3/4 mb-4"></div>
                      <div className="h-3 bg-muted rounded w-full mb-2"></div>
                      <div className="h-3 bg-muted rounded w-2/3"></div>
                    </div>
                  ))}
                </div>
              ) : projects && projects.length > 0 ? (
                projects.map((project: any) => (
                  <ProjectCard key={project.id} project={project} />
                ))
              ) : (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">No projects available at the moment.</p>
                </div>
              )}
            </div>

            {/* Featured Contractors Section */}
            <div className="mt-12">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-foreground">Featured Contractors</h2>
                <a href="/contractors" className="text-primary hover:text-primary/80 text-sm font-medium">
                  View All Contractors
                </a>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {contractorsLoading ? (
                  [1, 2, 3].map((i) => (
                    <div key={i} className="bg-card rounded-xl shadow-sm border border-border p-6 animate-pulse">
                      <div className="flex items-center space-x-4 mb-4">
                        <div className="w-12 h-12 bg-muted rounded-full"></div>
                        <div className="flex-1">
                          <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                          <div className="h-3 bg-muted rounded w-1/2"></div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : contractors && contractors.length > 0 ? (
                  contractors.slice(0, 3).map((contractor: any) => (
                    <ContractorCard key={contractor.id} contractor={contractor} />
                  ))
                ) : (
                  <div className="col-span-3 text-center py-8">
                    <p className="text-muted-foreground">No contractors available.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6">
        <Button
          onClick={() => setShowPostModal(true)}
          className="w-14 h-14 rounded-full shadow-lg bg-primary hover:bg-primary/90"
          data-testid="button-floating-post"
        >
          <Plus className="w-6 h-6" />
        </Button>
      </div>

      {/* Post Project Modal */}
      <PostProjectModal 
        open={showPostModal} 
        onOpenChange={setShowPostModal}
      />
    </div>
  );
}
