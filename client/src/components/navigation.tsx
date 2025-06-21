import { Link, useLocation } from "wouter";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, LogOut, Settings, Briefcase, Plus, MessageCircle } from "lucide-react";
import { getAvatarFallback } from "@/lib/utils";

export function Navigation() {
  const [location] = useLocation();
  const { user, logout, isAuthenticated } = useAuth();

  const handleLogout = () => {
    logout();
  };

  const getInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase();
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <Link href="/" className="flex-shrink-0">
              <h1 className="text-2xl font-bold text-primary">JobConnect</h1>
            </Link>
            <div className="hidden md:block ml-10">
              <div className="flex items-baseline space-x-8">
                {!isAuthenticated && (
                  <Link href="/">
                    <span className={`px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                      location === "/" 
                        ? "text-primary" 
                        : "text-gray-600 hover:text-primary"
                    }`}>
                      Home
                    </span>
                  </Link>
                )}
                {isAuthenticated && user?.role === "employer" && (
                  <>
                    <Link href="/employer/dashboard">
                      <span className={`px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                        location.startsWith("/employer") 
                          ? "text-primary" 
                          : "text-gray-600 hover:text-primary"
                      }`}>
                        Dashboard
                      </span>
                    </Link>
                    <Link href="/messages">
                      <span className={`px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                        location === "/messages" 
                          ? "text-primary" 
                          : "text-gray-600 hover:text-primary"
                      }`}>
                        Messages
                      </span>
                    </Link>
                  </>
                )}
                {isAuthenticated && user?.role === "job_seeker" && (
                  <>
                    <Link href="/jobs">
                      <span className={`px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                        location === "/jobs" 
                          ? "text-primary" 
                          : "text-gray-600 hover:text-primary"
                      }`}>
                        Find Jobs
                      </span>
                    </Link>
                    <Link href="/dashboard">
                      <span className={`px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                        location === "/dashboard" 
                          ? "text-primary" 
                          : "text-gray-600 hover:text-primary"
                      }`}>
                        Dashboard
                      </span>
                    </Link>
                    <Link href="/messages">
                      <span className={`px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                        location === "/messages" 
                          ? "text-primary" 
                          : "text-gray-600 hover:text-primary"
                      }`}>
                        Messages
                      </span>
                    </Link>
                  </>
                )}
                {isAuthenticated && user?.role === "employer" && (
                  <Link href="/jobs">
                    <span className={`px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                      location === "/jobs" 
                        ? "text-primary" 
                        : "text-gray-600 hover:text-primary"
                    }`}>
                      Browse Jobs
                    </span>
                  </Link>
                )}
                {!isAuthenticated && (
                  <Link href="/jobs">
                    <span className={`px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                      location === "/jobs" 
                        ? "text-primary" 
                        : "text-gray-600 hover:text-primary"
                    }`}>
                      Find Jobs
                    </span>
                  </Link>
                )}
                {!isAuthenticated && (
                  <Link href="/about">
                    <span className={`px-3 py-2 text-sm font-medium transition-colors cursor-pointer ${
                      location === "/about" 
                        ? "text-primary" 
                        : "text-gray-600 hover:text-primary"
                    }`}>
                      About Us
                    </span>
                  </Link>
                )}
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {isAuthenticated && user ? (
              <>
                {user.role === "employer" && (
                  <Link href="/employer/post-job">
                    <Button size="sm" className="bg-primary text-white hover:bg-blue-700 rounded-full">
                      <Plus className="w-4 h-4 mr-2" />
                      Add Job
                    </Button>
                  </Link>
                )}

                <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                    <Avatar className="h-8 w-8">
                      {user.avatar ? (
                        <AvatarImage src={user.avatar} alt={user.role === "employer" ? (user.company || "Company") : `${user.firstName} ${user.lastName}`} />
                      ) : null}
                      <AvatarFallback className={getAvatarFallback(user.role === "employer" ? user.company || "Company" : `${user.firstName} ${user.lastName}`).className}>
                        {getAvatarFallback(user.role === "employer" ? user.company || "Company" : `${user.firstName} ${user.lastName}`).initials}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-72" align="end" forceMount>
                  <div className="flex items-center justify-start gap-3 p-2">
                    <Avatar className="h-12 w-12 rounded-lg">
                      {user.avatar ? (
                        <AvatarImage src={user.avatar} alt={user.role === "employer" ? (user.company || "Company") : `${user.firstName} ${user.lastName}`} />
                      ) : null}
                      <AvatarFallback className={`rounded-lg ${getAvatarFallback(user.role === "employer" ? user.company || "Company" : `${user.firstName} ${user.lastName}`).className}`}>
                        {getAvatarFallback(user.role === "employer" ? user.company || "Company" : `${user.firstName} ${user.lastName}`).initials}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex flex-col space-y-1 leading-none">
                      <p className="font-medium">
                        {user.role === "employer" ? (user.company || "Company") : `${user.firstName} ${user.lastName}`}
                      </p>
                      <p className="w-[240px] truncate text-sm text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <DropdownMenuItem asChild>
                    <Link href="/settings">
                      <span className="flex items-center">
                        <Settings className="mr-2 h-4 w-4" />
                        Settings
                      </span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={handleLogout}>
                    <LogOut className="mr-2 h-4 w-4" />
                    Log out
                  </DropdownMenuItem>
                </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <>
                <Link href="/login">
                  <Button variant="ghost">Sign In</Button>
                </Link>
                <Link href="/register">
                  <Button className="bg-primary text-white hover:bg-blue-700">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
