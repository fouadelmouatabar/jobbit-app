import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider, useAuth } from "@/components/auth-provider";
import { Navigation } from "@/components/navigation";

import Home from "@/pages/home";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Jobs from "@/pages/jobs";
import JobDetails from "@/pages/job-details";
import ApplyJob from "@/pages/apply-job";
import JobSeekerDashboard from "@/pages/job-seeker-dashboard";
import EmployerDashboard from "@/pages/employer-dashboard";
import JobApplications from "@/pages/job-applications";
import PostJob from "@/pages/post-job";
import Profile from "@/pages/profile";
import PublicProfile from "@/pages/public-profile";
import About from "@/pages/about";
import Contact from "@/pages/contact";
import Messages from "@/pages/messages";
import AllApplications from "@/pages/all-applications";
import AllSavedJobs from "@/pages/all-saved-jobs";
import NotFound from "@/pages/not-found";

// Component that redirects authenticated users based on role
function HomeOrJobs() {
  const { isAuthenticated, user } = useAuth();
  
  if (isAuthenticated && user) {
    if (user.role === "employer") {
      return <EmployerDashboard />;
    } else {
      return <Jobs />;
    }
  }
  
  return <Home />;
}

function Router() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <Switch>
        <Route path="/" component={HomeOrJobs} />
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />
        <Route path="/jobs" component={Jobs} />
        <Route path="/jobs/:id" component={JobDetails} />
        <Route path="/jobs/:id/apply" component={ApplyJob} />
        <Route path="/apply/:id" component={ApplyJob} />
        <Route path="/dashboard" component={JobSeekerDashboard} />
        <Route path="/applications" component={AllApplications} />
        <Route path="/saved-jobs" component={AllSavedJobs} />
        <Route path="/employer/dashboard" component={EmployerDashboard} />
        <Route path="/employer/jobs/:jobId/applications" component={JobApplications} />
        <Route path="/employer/post-job" component={PostJob} />
        <Route path="/employer/edit-job/:id" component={PostJob} />
        <Route path="/settings" component={Profile} />
        <Route path="/company/:id" component={PublicProfile} />
        <Route path="/about" component={About} />
        <Route path="/contact" component={Contact} />
        <Route path="/messages" component={Messages} />
        <Route component={NotFound} />
      </Switch>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="light" storageKey="jobconnect-theme">
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
