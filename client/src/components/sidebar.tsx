import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search } from "lucide-react";
import PostProjectModal from "./post-project-modal";
import { useState } from "react";
import { Link } from "wouter";

export default function Sidebar() {
  const [showPostModal, setShowPostModal] = useState(false);

  return (
    <>
      <div className="lg:col-span-1">
        <Card className="mb-6">
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Button 
                onClick={() => setShowPostModal(true)}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-new-project"
              >
                <Plus className="w-4 h-4 mr-2" />
                New Project
              </Button>
              <Link href="/contractors">
                <Button 
                  variant="outline"
                  className="w-full"
                  data-testid="button-find-contractors"
                >
                  <Search className="w-4 h-4 mr-2" />
                  Find Contractors
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <h3 className="text-lg font-semibold text-foreground mb-4">Filter Projects</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Category</label>
                <Select>
                  <SelectTrigger data-testid="select-sidebar-category">
                    <SelectValue placeholder="All Categories" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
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
                <Select>
                  <SelectTrigger data-testid="select-sidebar-budget">
                    <SelectValue placeholder="Any Budget" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="any">Any Budget</SelectItem>
                    <SelectItem value="under-5k">Under $5,000</SelectItem>
                    <SelectItem value="5k-15k">$5,000 - $15,000</SelectItem>
                    <SelectItem value="15k-50k">$15,000 - $50,000</SelectItem>
                    <SelectItem value="over-50k">$50,000+</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium text-foreground mb-2">Location</label>
                <Input 
                  type="text" 
                  placeholder="Enter city or zip code"
                  data-testid="input-sidebar-location"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <PostProjectModal 
        open={showPostModal} 
        onOpenChange={setShowPostModal}
      />
    </>
  );
}
