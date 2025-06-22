import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/components/auth-provider";
import { Link, useLocation, useRouter } from "wouter";
import { Application, Job } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getAvatarFallback } from "@/lib/utils";
import { 
  Send, 
  Eye, 
  Heart, 
  MapPin, 
  Mail, 
  Phone, 
  UserPen,
  Clock,
  CheckCircle,
  XCircle,
  Trash2,
  Undo2,
  MessageCircle,
  Bookmark
} from "lucide-react";
import { formatRelativeTime, formatCurrency } from "@/lib/utils";
import { WORK_ARRANGEMENTS } from "@/lib/constants";
import { useState, useEffect, useRef, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";

interface ApplicationWithJob extends Application {
  job?: Job;
}

export default function JobSeekerDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [applicationStatusFilter, setApplicationStatusFilter] = useState<string>("all");
  const [applicationsPage, setApplicationsPage] = useState(1);
  const [savedJobsPage, setSavedJobsPage] = useState(1);
  const [displayedApplications, setDisplayedApplications] = useState(3);
  const [displayedSavedJobs, setDisplayedSavedJobs] = useState(3);
  const { toast } = useToast();
  
  const applicationsObserverRef = useRef<HTMLDivElement>(null);
  const savedJobsObserverRef = useRef<HTMLDivElement>(null);
  const ITEMS_PER_LOAD = 3;

  // Redirect if not authenticated or not a job seeker
  if (!user || user.role !== "job_seeker") {
    setLocation("/login");
    return null;
  }



  const getWorkArrangementLabel = (workArrangement: string) => {
    const arrangement = WORK_ARRANGEMENTS.find(arr => arr.value === workArrangement);
    return arrangement?.label || workArrangement;
  };

  const { data: applications = [], isLoading: applicationsLoading } = useQuery<Application[]>({
    queryKey: ["/api/applications/user"],
  });

  // Fetch user bookmarks
  const { data: bookmarkedJobIds = [] } = useQuery<number[]>({
    queryKey: ["/api/bookmarks"],
  });

  // Fetch bookmarked jobs
  const { data: bookmarkedJobs = [], isLoading: bookmarksLoading } = useQuery<Job[]>({
    queryKey: ["/api/bookmarks/jobs", bookmarkedJobIds],
    queryFn: async () => {
      if (!bookmarkedJobIds.length) return [];
      
      const jobs = await Promise.all(
        bookmarkedJobIds.map(async (jobId) => {
          try {
            const response = await fetch(`/api/jobs/${jobId}`);
            if (response.ok) {
              return response.json();
            }
            return null;
          } catch (error) {
            return null;
          }
        })
      );
      
      return jobs.filter(job => job !== null);
    },
    enabled: bookmarkedJobIds.length > 0,
  });

  // Fetch job details for applications
  const applicationsWithJobs = useQuery<ApplicationWithJob[]>({
    queryKey: ["/api/applications/user/jobs", applications],
    queryFn: async () => {
      if (!applications.length) return [];
      
      const applicationsWithJobs = await Promise.all(
        applications.map(async (app) => {
          try {
            const response = await fetch(`/api/jobs/${app.jobId}`);
            if (response.ok) {
              const job = await response.json();
              return { ...app, job };
            }
          } catch (error) {
            console.error("Failed to fetch job details:", error);
          }
          return app;
        })
      );
      return applicationsWithJobs;
    },
    enabled: applications.length > 0,
  });

  // Fetch saved jobs count
  const { data: savedJobIds = [] } = useQuery<number[]>({
    queryKey: ["/api/bookmarks"],
  });

  // Fetch saved jobs details
  const savedJobsQuery = useQuery<Job[]>({
    queryKey: ["/api/saved-jobs", savedJobIds],
    queryFn: async () => {
      if (!savedJobIds.length) return [];
      
      const savedJobs = await Promise.all(
        savedJobIds.map(async (jobId) => {
          try {
            const response = await fetch(`/api/jobs/${jobId}`);
            if (response.ok) {
              return await response.json();
            }
          } catch (error) {
            console.error("Failed to fetch saved job details:", error);
          }
          return null;
        })
      );
      return savedJobs.filter(job => job !== null);
    },
    enabled: savedJobIds.length > 0,
  });

  const getInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "reviewed":
        return "bg-blue-100 text-blue-800";
      case "accepted":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "Under Review";
      case "reviewed":
        return "Reviewed";
      case "accepted":
        return "Accepted";
      case "rejected":
        return "Rejected";
      default:
        return status;
    }
  };

  // Mutation for deleting application
  const deleteApplicationMutation = useMutation({
    mutationFn: async (applicationId: number) => {
      return await apiRequest("DELETE", `/api/applications/${applicationId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications/user"] });
      toast({
        title: "Application deleted",
        description: "Your application has been successfully removed.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: "Failed to delete application. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Mutation for undoing application (withdrawing it)
  const undoApplicationMutation = useMutation({
    mutationFn: async (applicationId: number) => {
      return await apiRequest("DELETE", `/api/applications/${applicationId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications/user"] });
      toast({
        title: "Application withdrawn",
        description: "Your application has been successfully withdrawn.",
      });
    },
    onError: (error: any) => {
      console.error("Undo application error:", error);
      toast({
        title: "Error",
        description: error?.message || "Failed to withdraw application. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Mutation for creating conversation with employer
  const createConversationMutation = useMutation({
    mutationFn: async ({ employerId, jobId }: { employerId: number; jobId?: number }) => {
      return await apiRequest("POST", "/api/conversations", {
        otherUserId: employerId,
        jobId
      });
    },
    onSuccess: (conversation: any) => {
      toast({
        title: "Conversation started",
        description: "Redirecting to messages...",
      });
      // Navigate to messages page with conversation ID
      setLocation(`/messages?conversation=${conversation.id}`);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: "Failed to start conversation. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleContactEmployer = (application: ApplicationWithJob) => {
    if (application.job?.employerId) {
      createConversationMutation.mutate({
        employerId: application.job.employerId,
        jobId: application.job.id
      });
    }
  };

  // Mutation for removing bookmark
  const removeBookmarkMutation = useMutation({
    mutationFn: async (jobId: number) => {
      return await apiRequest("POST", "/api/bookmarks", { jobId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookmarks"] });
      toast({
        title: "Job removed",
        description: "Job has been removed from your saved jobs",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove job. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleRemoveBookmark = (jobId: number) => {
    removeBookmarkMutation.mutate(jobId);
  };

  // Get filtered and sorted applications
  const getFilteredApplications = () => {
    if (!applicationsWithJobs.data) return [];
    return applicationsWithJobs.data
      .filter(application => {
        if (applicationStatusFilter === "all") return true;
        return application.status === applicationStatusFilter;
      })
      .sort((a, b) => {
        const dateA = new Date(a.createdAt || 0);
        const dateB = new Date(b.createdAt || 0);
        return dateB.getTime() - dateA.getTime();
      });
  };

  const filteredApplications = getFilteredApplications();

  // Infinite scroll for applications
  const loadMoreApplications = useCallback(() => {
    if (displayedApplications < filteredApplications.length) {
      setDisplayedApplications(prev => Math.min(prev + ITEMS_PER_LOAD, filteredApplications.length));
    }
  }, [displayedApplications, filteredApplications.length]);

  // Infinite scroll for saved jobs
  const loadMoreSavedJobs = useCallback(() => {
    if (displayedSavedJobs < savedJobsQuery.data.length) {
      setDisplayedSavedJobs(prev => Math.min(prev + ITEMS_PER_LOAD, savedJobsQuery.data.length));
    }
  }, [displayedSavedJobs, savedJobsQuery.data?.length]);

  // Reset displayed items when filter changes
  useEffect(() => {
    setDisplayedApplications(3);
  }, [applicationStatusFilter]);

  // Intersection Observer for applications
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && displayedApplications < filteredApplications.length) {
          loadMoreApplications();
        }
      },
      { threshold: 0.1 }
    );

    if (applicationsObserverRef.current) {
      observer.observe(applicationsObserverRef.current);
    }

    return () => observer.disconnect();
  }, [loadMoreApplications, displayedApplications, filteredApplications.length]);

  // Intersection Observer for saved jobs
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && savedJobsQuery.data && displayedSavedJobs < savedJobsQuery.data.length) {
          loadMoreSavedJobs();
        }
      },
      { threshold: 0.1 }
    );

    if (savedJobsObserverRef.current) {
      observer.observe(savedJobsObserverRef.current);
    }

    return () => observer.disconnect();
  }, [loadMoreSavedJobs, displayedSavedJobs, savedJobsQuery.data?.length]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user.firstName}!
          </h1>
          <p className="text-gray-600">Track your applications and discover new opportunities</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Summary */}
          <div className="lg:col-span-1">
            <Card className="shadow-lg border">
              <CardContent className="p-6 relative">
                <Link href="/settings">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="absolute top-4 right-4 h-8 w-8 p-0 hover:bg-gray-100"
                  >
                    <UserPen className="w-4 h-4" />
                  </Button>
                </Link>
                <div className="text-center mb-6">
                  <Avatar className="w-20 h-20 mx-auto mb-4">
                    <AvatarImage src={user.avatar} alt={`${user.firstName} ${user.lastName}`} />
                    <AvatarFallback className={`${getAvatarFallback(`${user.firstName} ${user.lastName}`).className} text-2xl`}>
                      {getAvatarFallback(`${user.firstName} ${user.lastName}`).initials}
                    </AvatarFallback>
                  </Avatar>
                  <h3 className="text-xl font-semibold text-gray-900">{`${user.firstName} ${user.lastName}`}</h3>
                  <p className="text-gray-600">{user.bio || "Job Seeker"}</p>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="w-4 h-4 mr-3 text-gray-400" />
                    <span>{user.location || "Location not specified"}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Mail className="w-4 h-4 mr-3 text-gray-400" />
                    <span>{user.email}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Phone className="w-4 h-4 mr-3 text-gray-400" />
                    <span>{user.phone || "Phone not specified"}</span>
                  </div>
                </div>
                
                {user.skills && user.skills.length > 0 && (
                  <div className="mt-6">
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">Top Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {user.skills.slice(0, 6).map((skill) => (
                        <Badge key={skill} variant="secondary" className="bg-blue-100 text-blue-800 text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Dashboard Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="bg-blue-50">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-3 bg-blue-100 rounded-full">
                      <Send className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm text-gray-600">Applications</p>
                      <p className="text-2xl font-bold text-blue-600">{applications.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-green-50">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-3 bg-green-100 rounded-full">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm text-gray-600">Accepted</p>
                      <p className="text-2xl font-bold text-green-600">{applications.filter(app => app.status === "accepted").length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-purple-50">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-3 bg-purple-100 rounded-full">
                      <Heart className="w-6 h-6 text-purple-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm text-gray-600">Saved Jobs</p>
                      <p className="text-2xl font-bold text-purple-600">{bookmarkedJobs.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Applications */}
            <Card className="shadow-lg border">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">My Applications</CardTitle>
                
                {/* Application Status Filters */}
                <div className="flex flex-wrap gap-2 mt-4">
                  <Button
                    variant={applicationStatusFilter === "all" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setApplicationStatusFilter("all")}
                  >
                    All Applications
                  </Button>
                  <Button
                    variant={applicationStatusFilter === "pending" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setApplicationStatusFilter("pending")}
                  >
                    <Clock className="w-3 h-3 mr-1" />
                    Under Review
                  </Button>
                  <Button
                    variant={applicationStatusFilter === "accepted" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setApplicationStatusFilter("accepted")}
                  >
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Accepted
                  </Button>
                  <Button
                    variant={applicationStatusFilter === "rejected" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setApplicationStatusFilter("rejected")}
                  >
                    <XCircle className="w-3 h-3 mr-1" />
                    Rejected
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {applicationsLoading || applicationsWithJobs.isLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse p-4 bg-gray-50 rounded-lg">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : filteredApplications.length > 0 ? (
                  <div className="space-y-4">
                    {filteredApplications.slice(0, displayedApplications).map((application) => (
                          <div key={application.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                            <div className="flex items-center space-x-4">
                              <Avatar className="w-10 h-10">
                                <AvatarImage src={application.job?.employerAvatar} alt={application.job?.company} />
                                <AvatarFallback className={`${getAvatarFallback(application.job?.company || "Unknown").className} font-semibold text-sm`}>
                                  {getAvatarFallback(application.job?.company || "Unknown").initials}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <div className="flex items-center gap-2 mb-1">
                                  {application.job ? (
                                    <Link href={`/jobs/${application.job.id}`}>
                                      <h4 className="font-semibold text-gray-900 hover:text-blue-600 cursor-pointer transition-colors">
                                        {application.job.title}
                                      </h4>
                                    </Link>
                                  ) : (
                                    <h4 className="font-semibold text-gray-900">
                                      Job Title Not Available
                                    </h4>
                                  )}
                                  <Badge className={getStatusColor(application.status || "pending")}>
                                    {getStatusText(application.status || "pending")}
                                  </Badge>
                                </div>
                                {application.job?.employerId ? (
                                  <Link href={`/profile/${application.job.employerId}`}>
                                    <p className="text-sm text-gray-600 hover:text-blue-600 hover:underline cursor-pointer transition-colors">
                                      {application.job.company}
                                    </p>
                                  </Link>
                                ) : (
                                  <p className="text-sm text-gray-600">
                                    {application.job?.company || "Company Not Available"}
                                  </p>
                                )}
                                {application.job && (
                                  <p className="text-xs text-gray-500 mt-1">
                                    {application.job.location} • {application.job.type} • {getWorkArrangementLabel(application.job.workArrangement)}
                                  </p>
                                )}
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-semibold text-sm" style={{ color: 'var(--moroccan-red)' }}>
                                {application.job?.averageSalary ? formatCurrency(application.job.averageSalary) : "Salary not specified"}
                              </p>
                              
                              {/* Action buttons based on application status */}
                              {application.status === "rejected" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="mt-2 text-xs h-6 px-2 text-red-600 border-red-200 hover:bg-red-50"
                                  onClick={() => deleteApplicationMutation.mutate(application.id)}
                                  disabled={deleteApplicationMutation.isPending}
                                >
                                  <Trash2 className="w-3 h-3 mr-1" />
                                  Delete
                                </Button>
                              )}
                              
                              {application.status === "pending" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="mt-2 text-xs h-6 px-2 text-gray-600 border-gray-200 hover:bg-gray-50"
                                  onClick={() => undoApplicationMutation.mutate(application.id)}
                                  disabled={undoApplicationMutation.isPending}
                                >
                                  <Undo2 className="w-3 h-3 mr-1" />
                                  Undo Application
                                </Button>
                              )}
                              
                              {application.status === "accepted" && (
                                <Button
                                  variant="outline"
                                  size="sm"
                                  className="mt-2 text-xs h-6 px-2 text-blue-600 border-blue-200 hover:bg-blue-50"
                                  onClick={() => handleContactEmployer(application)}
                                  disabled={createConversationMutation.isPending}
                                >
                                  <MessageCircle className="w-3 h-3 mr-1" />
                                  Contact Employer
                                </Button>
                              )}
                              
                              <p className="text-sm text-gray-500 mt-1">
                                {application.createdAt ? formatRelativeTime(application.createdAt) : "Unknown"}
                              </p>
                            </div>
                          </div>
                    ))}
                    
                    {/* Infinite scroll trigger */}
                    {displayedApplications < filteredApplications.length && (
                      <div ref={applicationsObserverRef} className="h-1" />
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    {applicationStatusFilter === "pending" ? (
                      <>
                        <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No applications under review</h3>
                        <p className="text-gray-600">Applications currently being reviewed will appear here.</p>
                      </>
                    ) : applicationStatusFilter === "accepted" ? (
                      <>
                        <CheckCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No accepted applications yet</h3>
                        <p className="text-gray-600">Your accepted job applications will appear here.</p>
                      </>
                    ) : applicationStatusFilter === "rejected" ? (
                      <>
                        <XCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No rejected applications</h3>
                        <p className="text-gray-600">Your rejected job applications will appear here.</p>
                      </>
                    ) : (
                      <>
                        <Send className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No applications yet</h3>
                        <p className="text-gray-600 mb-4">Start applying to jobs to see them here.</p>
                        <Link href="/jobs">
                          <Button className="bg-primary text-white hover:bg-blue-700">
                            Browse Jobs
                          </Button>
                        </Link>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Send className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No applications yet</h3>
                    <p className="text-gray-600 mb-4">Start applying to jobs to see them here.</p>
                    <Link href="/jobs">
                      <Button className="bg-primary text-white hover:bg-blue-700">
                        Browse Jobs
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Saved Jobs Section */}
            <Card className="shadow-lg border">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center">
                  <Heart className="w-5 h-5 mr-2" />
                  Saved Jobs
                </CardTitle>
              </CardHeader>
              <CardContent>
                {savedJobsQuery.isLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse p-4 bg-gray-50 rounded-lg">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : savedJobsQuery.data && savedJobsQuery.data.length > 0 ? (
                  <div className="space-y-4">
                    {(showAllSavedJobs ? savedJobsQuery.data : savedJobsQuery.data.slice(0, 3)).map((job) => (
                      <div key={job.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-4">
                          <Avatar className="w-10 h-10">
                            <AvatarImage src={job.employerAvatar} alt={job.company} />
                            <AvatarFallback className={`${getAvatarFallback(job.company).className} font-semibold text-sm`}>
                              {getAvatarFallback(job.company).initials}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <Link href={`/jobs/${job.id}`}>
                              <h4 className="font-semibold text-gray-900 hover:text-blue-600 cursor-pointer transition-colors">
                                {job.title}
                              </h4>
                            </Link>
                            <p className="text-sm text-gray-600">
                              {job.company}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              {job.location} • {job.type} • {getWorkArrangementLabel(job.workArrangement)}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => handleRemoveBookmark(job.id)}
                            className="text-black hover:bg-gray-100 p-2"
                          >
                            <Bookmark className="w-4 h-4 fill-current" />
                          </Button>
                          <p className="text-sm text-gray-500 mt-1">
                            {job.createdAt ? formatRelativeTime(job.createdAt) : "Unknown"}
                          </p>
                        </div>
                      </div>
                    ))}
                    
                    {/* Show More button for saved jobs */}
                    {!showAllSavedJobs && savedJobsQuery.data.length > 3 && (
                      <div className="text-center pt-4">
                        <Link href="/saved-jobs">
                          <Button
                            variant="outline"
                            className="text-primary border-primary hover:bg-primary hover:text-white"
                          >
                            Show More ({savedJobsQuery.data.length - 3} more)
                          </Button>
                        </Link>
                      </div>
                    )}
                    
                    {/* Show Less button */}
                    {showAllSavedJobs && savedJobsQuery.data.length > 3 && (
                      <div className="text-center pt-4">
                        <Button
                          variant="outline"
                          onClick={() => setShowAllSavedJobs(false)}
                          className="text-gray-600 border-gray-300 hover:bg-gray-100"
                        >
                          Show Less
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Heart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No saved jobs yet</h3>
                    <p className="text-gray-600 mb-4">Start saving jobs you're interested in to see them here.</p>
                    <Link href="/jobs">
                      <Button className="bg-primary text-white hover:bg-blue-700">
                        Browse Jobs
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>


          </div>
        </div>
      </div>
    </div>
  );
}
