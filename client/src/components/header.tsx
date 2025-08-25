import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Plus, ChevronDown, User, LogOut } from "lucide-react";
import { Link, useLocation } from "wouter";
import PostProjectModal from "./post-project-modal";
import { useState } from "react";

export default function Header() {
  const { user } = useAuth();
  const [location] = useLocation();
  const [showPostModal, setShowPostModal] = useState(false);

  const navigation = [
    { name: "Projects", href: "/projects", current: location === "/projects" || location === "/" },
    { name: "Contractors", href: "/contractors", current: location === "/contractors" },
    { name: "Messages", href: "/messages", current: location === "/messages" },
  ];

  const getUserInitials = (user: any) => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName[0]}${user.lastName[0]}`.toUpperCase();
    }
    return user?.email?.[0]?.toUpperCase() || "U";
  };

  const getUserDisplayName = (user: any) => {
    if (user?.firstName && user?.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    return user?.email || "User";
  };

  return (
    <>
      <header className="bg-card shadow-sm border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Link href="/">
                  <h1 className="text-2xl font-bold text-primary cursor-pointer" data-testid="link-logo">
                    RenovateConnect
                  </h1>
                </Link>
              </div>
              <nav className="hidden md:ml-8 md:flex md:space-x-8">
                {navigation.map((item) => (
                  <Link key={item.name} href={item.href}>
                    <a
                      className={`${
                        item.current
                          ? "text-foreground border-b-2 border-primary"
                          : "text-muted-foreground hover:text-foreground"
                      } px-3 py-2 text-sm font-medium transition-colors`}
                      data-testid={`link-nav-${item.name.toLowerCase()}`}
                    >
                      {item.name}
                    </a>
                  </Link>
                ))}
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              <Button 
                onClick={() => setShowPostModal(true)}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid="button-post-project"
              >
                <Plus className="w-4 h-4 mr-2" />
                Post Project
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button 
                    variant="ghost" 
                    className="flex items-center space-x-2 text-foreground hover:text-foreground"
                    data-testid="button-user-menu"
                  >
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={user?.profileImageUrl} alt={getUserDisplayName(user)} />
                      <AvatarFallback>{getUserInitials(user)}</AvatarFallback>
                    </Avatar>
                    <span className="text-sm font-medium hidden sm:block">{getUserDisplayName(user)}</span>
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem data-testid="menu-profile">
                    <User className="w-4 h-4 mr-2" />
                    Profile
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    onClick={() => window.location.href = '/api/logout'}
                    data-testid="menu-logout"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      <PostProjectModal 
        open={showPostModal} 
        onOpenChange={setShowPostModal}
      />
    </>
  );
}
