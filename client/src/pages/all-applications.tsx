import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/components/auth-provider";
import { Link, useLocation } from "wouter";
import { Application, Job } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getAvatarFallback } from "@/lib/utils";
import { 
  ArrowLeft,
  Clock,
  CheckCircle,
  XCircle,
  Trash2,
  Undo2,
  MessageCircle
} from "lucide-react";
import { formatRelativeTime, formatCurrency } from "@/lib/utils";
import { WORK_ARRANGEMENTS } from "@/lib/constants";
import { useState, useEffect, useRef, useCallback } from "react";
import { useToast } from "@/hooks/use-toast";

interface ApplicationWithJob extends Application {
  job?: Job;
}

export default function AllApplications() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [applicationStatusFilter, setApplicationStatusFilter] = useState<string>("all");
  const [displayedApplications, setDisplayedApplications] = useState(6);
  const observerRef = useRef<HTMLDivElement>(null);
  const ITEMS_PER_LOAD = 6;
  const { toast } = useToast();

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
            return { ...app, job: null };
          } catch (error) {
            return { ...app, job: null };
          }
        })
      );
      
      return applicationsWithJobs;
    },
    enabled: applications.length > 0,
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "accepted":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      case "pending":
      default:
        return "bg-yellow-100 text-yellow-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "accepted":
        return "Accepted";
      case "rejected":
        return "Rejected";
      case "pending":
      default:
        return "Under Review";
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
        description: "Your application has been successfully deleted.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to delete application. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Mutation for undoing application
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

  // Reset displayed applications when filter changes
  useEffect(() => {
    setDisplayedApplications(6);
  }, [applicationStatusFilter]);

  // Infinite scroll callback
  const loadMoreApplications = useCallback(() => {
    const filteredApplications = applicationsWithJobs.data
      ?.filter(application => {
        if (applicationStatusFilter === "all") return true;
        return application.status === applicationStatusFilter;
      }) || [];
    
    setDisplayedApplications(prev => Math.min(prev + ITEMS_PER_LOAD, filteredApplications.length));
  }, [applicationsWithJobs.data, applicationStatusFilter, ITEMS_PER_LOAD]);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const filteredApplications = applicationsWithJobs.data
          ?.filter(application => {
            if (applicationStatusFilter === "all") return true;
            return application.status === applicationStatusFilter;
          }) || [];
          
        if (entries[0].isIntersecting && displayedApplications < filteredApplications.length) {
          loadMoreApplications();
        }
      },
      { threshold: 0.1 }
    );

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }

    return () => observer.disconnect();
  }, [loadMoreApplications, displayedApplications, applicationsWithJobs.data, applicationStatusFilter]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <Link href="/dashboard">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">My Applications</h1>
          <p className="text-gray-600">View all your job applications</p>
        </div>

        <Card className="shadow-lg border">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">All Applications</CardTitle>
            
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
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="animate-pulse p-4 bg-gray-50 rounded-lg">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : applicationsWithJobs.data && applicationsWithJobs.data.length > 0 ? (
              (() => {
                const filteredApplications = applicationsWithJobs.data
                  .filter(application => {
                    if (applicationStatusFilter === "all") return true;
                    return application.status === applicationStatusFilter;
                  })
                  .sort((a, b) => {
                    const dateA = new Date(a.createdAt || 0);
                    const dateB = new Date(b.createdAt || 0);
                    return dateB.getTime() - dateA.getTime();
                  });

                const displayedApplicationsList = filteredApplications.slice(0, displayedApplications);

                return filteredApplications.length > 0 ? (
                  <div className="space-y-4">
                    {displayedApplicationsList.map((application) => (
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
                      <div ref={observerRef} className="h-1 mt-8" />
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
                );
              })()
            ) : (
              <div className="text-center py-8">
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
      </div>
    </div>
  );
}