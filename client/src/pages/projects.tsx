import { useState } from "react";
import Header from "@/components/header";
import Sidebar from "@/components/sidebar";
import ProjectCard from "@/components/project-card";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { List, Grid } from "lucide-react";

export default function Projects() {
  const [filters, setFilters] = useState({
    category: "",
    budgetMin: "",
    budgetMax: "",
    location: "",
    status: "posted",
  });
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");

  const { data: projects, isLoading } = useQuery({
    queryKey: ["/api/projects", filters],
    retry: false,
  });

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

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
                <h2 className="text-2xl font-bold text-foreground">All Projects</h2>
                <p className="text-muted-foreground mt-1">
                  {projects ? `${projects.length} projects found` : "Loading projects..."}
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <Select onValueChange={(value) => handleFilterChange("sort", value)}>
                  <SelectTrigger className="w-48" data-testid="select-project-sort">
                    <SelectValue placeholder="Sort by: Newest" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Sort by: Newest</SelectItem>
                    <SelectItem value="budget-high">Sort by: Budget (High to Low)</SelectItem>
                    <SelectItem value="budget-low">Sort by: Budget (Low to High)</SelectItem>
                    <SelectItem value="deadline">Sort by: Deadline</SelectItem>
                  </SelectContent>
                </Select>
                
                <div className="flex border border-border rounded-lg">
                  <Button
                    variant={viewMode === "list" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("list")}
                    className="rounded-r-none"
                    data-testid="button-view-list"
                  >
                    <List className="w-4 h-4" />
                  </Button>
                  <Button
                    variant={viewMode === "grid" ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode("grid")}
                    className="rounded-l-none"
                    data-testid="button-view-grid"
                  >
                    <Grid className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Filters */}
            <div className="bg-card rounded-xl shadow-sm border border-border p-6 mb-6">
              <h3 className="text-lg font-semibold text-foreground mb-4">Filters</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Category</label>
                  <Select onValueChange={(value) => handleFilterChange("category", value)}>
                    <SelectTrigger data-testid="select-category-filter">
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Categories</SelectItem>
                      <SelectItem value="kitchen">Kitchen Renovation</SelectItem>
                      <SelectItem value="bathroom">Bathroom Remodel</SelectItem>
                      <SelectItem value="flooring">Flooring</SelectItem>
                      <SelectItem value="painting">Painting</SelectItem>
                      <SelectItem value="electrical">Electrical</SelectItem>
                      <SelectItem value="plumbing">Plumbing</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Budget Range</label>
                  <Select onValueChange={(value) => {
                    const [min, max] = value.split("-");
                    handleFilterChange("budgetMin", min);
                    handleFilterChange("budgetMax", max);
                  }}>
                    <SelectTrigger data-testid="select-budget-filter">
                      <SelectValue placeholder="Any Budget" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Any Budget</SelectItem>
                      <SelectItem value="0-5000">Under $5,000</SelectItem>
                      <SelectItem value="5000-15000">$5,000 - $15,000</SelectItem>
                      <SelectItem value="15000-50000">$15,000 - $50,000</SelectItem>
                      <SelectItem value="50000-999999">$50,000+</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Location</label>
                  <Input
                    placeholder="Enter city or zip code"
                    value={filters.location}
                    onChange={(e) => handleFilterChange("location", e.target.value)}
                    data-testid="input-location-filter"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Status</label>
                  <Select value={filters.status} onValueChange={(value) => handleFilterChange("status", value)}>
                    <SelectTrigger data-testid="select-status-filter">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">All Statuses</SelectItem>
                      <SelectItem value="posted">Open for Bids</SelectItem>
                      <SelectItem value="bidding">Bidding</SelectItem>
                      <SelectItem value="awarded">Awarded</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Projects List/Grid */}
            <div className={viewMode === "grid" ? "grid grid-cols-1 md:grid-cols-2 gap-6" : "space-y-6"}>
              {isLoading ? (
                <div className={viewMode === "grid" ? "col-span-2" : ""}>
                  <div className="space-y-6">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className="bg-card rounded-xl shadow-sm border border-border p-6 animate-pulse">
                        <div className="h-4 bg-muted rounded w-3/4 mb-4"></div>
                        <div className="h-3 bg-muted rounded w-full mb-2"></div>
                        <div className="h-3 bg-muted rounded w-2/3"></div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : projects && projects.length > 0 ? (
                projects.map((project: any) => (
                  <ProjectCard key={project.id} project={project} compact={viewMode === "grid"} />
                ))
              ) : (
                <div className={`text-center py-12 ${viewMode === "grid" ? "col-span-2" : ""}`}>
                  <p className="text-muted-foreground">No projects found matching your criteria.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
