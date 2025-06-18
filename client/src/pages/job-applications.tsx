import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/components/auth-provider";
import { Link, useLocation, useParams } from "wouter";
import { Job, Application } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { JobSeekerProfileModal } from "@/components/job-seeker-profile-modal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { 
  ArrowLeft,
  Users, 
  MapPin, 
  Calendar,
  FileText,
  Download,
  MoreVertical,
  MessageCircle,
  Clock,
  CheckCircle,
  XCircle
} from "lucide-react";
import { formatRelativeTime, formatSalary } from "@/lib/constants";
import { PageHeader } from "@/components/page-header";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import { EmptyState } from "@/components/empty-state";

export default function JobApplications() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { jobId } = useParams();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [applicationStatusFilter, setApplicationStatusFilter] = useState("all");
  const [selectedJobSeekerId, setSelectedJobSeekerId] = useState<number | null>(null);
  const [showJobSeekerModal, setShowJobSeekerModal] = useState(false);

  // Redirect if not authenticated or not an employer
  if (!user || user.role !== "employer") {
    setLocation("/login");
    return null;
  }

  const { data: job, isLoading: jobLoading } = useQuery<Job>({
    queryKey: ["/api/jobs", jobId],
    queryFn: async () => {
      const response = await fetch(`/api/jobs/${jobId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (!response.ok) {
        throw new Error("Failed to fetch job");
      }
      return response.json();
    },
  });

  const { data: applications = [], isLoading: applicationsLoading } = useQuery<Application[]>({
    queryKey: ["/api/applications/job", jobId],
    queryFn: async () => {
      const response = await fetch(`/api/applications/job/${jobId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (!response.ok) {
        throw new Error("Failed to fetch applications");
      }
      return response.json();
    },
  });

  const updateApplicationMutation = useMutation({
    mutationFn: async ({ applicationId, status }: { applicationId: number; status: string }) => {
      await apiRequest("PUT", `/api/applications/${applicationId}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications/job", jobId] });
      toast({
        title: "Application updated",
        description: "The application status has been updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to update application",
        description: error.message || "An error occurred while updating the application.",
        variant: "destructive",
      });
    },
  });

  const handleUpdateApplicationStatus = (applicationId: number, status: string) => {
    updateApplicationMutation.mutate({ applicationId, status });
  };

  const handleViewJobSeekerProfile = (userId: number) => {
    setSelectedJobSeekerId(userId);
    setShowJobSeekerModal(true);
  };

  const handleStartConversation = async (userId: number) => {
    try {
      const response = await apiRequest("POST", "/api/conversations", {
        otherUserId: userId,
      });
      setLocation("/messages");
      toast({
        title: "Conversation started",
        description: "Redirecting to messages...",
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: "Failed to start conversation. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleContactJobSeeker = async (application: Application) => {
    try {
      const response = await apiRequest("POST", "/api/conversations", {
        otherUserId: application.userId,
        jobId: application.jobId,
      });
      
      const conversation = await response.json();
      
      setLocation(`/messages?conversation=${conversation.id}`);
      
      toast({
        title: "Opening conversation",
        description: `Starting conversation with ${application.firstName} ${application.lastName}`,
      });
    } catch (error: any) {
      toast({
        title: "Failed to start conversation",
        description: error.message || "Unable to create conversation with the job seeker.",
        variant: "destructive",
      });
    }
  };

  const downloadCV = (cvUrl: string, applicantName: string) => {
    const link = document.createElement('a');
    link.href = cvUrl;
    link.download = `CV_${applicantName.replace(/\s+/g, '_')}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: "Download started",
      description: `Downloading CV for ${applicantName}`,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "accepted":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="w-4 h-4" />;
      case "accepted":
        return <CheckCircle className="w-4 h-4" />;
      case "rejected":
        return <XCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const filteredApplications = applications
    .filter(app => 
      applicationStatusFilter === "all" || (app.status || "pending") === applicationStatusFilter
    )
    .sort((a, b) => {
      // Sort by creation date (most recent first)
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return dateB - dateA;
    });

  if (jobLoading || applicationsLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <LoadingSkeleton type="job-list" count={5} />
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <EmptyState
            icon={FileText}
            title="Job not found"
            description="The job you're looking for doesn't exist or you don't have permission to view it."
            actionText="Back to Dashboard"
            onAction={() => setLocation("/employer/dashboard")}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Button 
          variant="ghost" 
          className="mb-6"
          onClick={() => setLocation("/employer/dashboard")}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>

        {/* Job Information Header */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div>
                <Link href={`/jobs/${job.id}`}>
                  <CardTitle className="text-2xl mb-2 hover:text-blue-600 cursor-pointer transition-colors">
                    {job.title}
                  </CardTitle>
                </Link>
                <div className="flex items-center space-x-6 text-sm text-gray-600">
                  <span className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    {job.location}
                  </span>
                  <span className="flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    Posted {formatRelativeTime(job.createdAt!)}
                  </span>
                  <span className="flex items-center">
                    <Users className="w-4 h-4 mr-1" />
                    {applications.length} Applications
                  </span>
                </div>
                {job.averageSalary && (
                  <div className="text-lg font-semibold mt-2" style={{ color: 'var(--moroccan-red)' }}>
                    {formatSalary(job.averageSalary)}
                  </div>
                )}
              </div>
              <Badge className={job.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                {job.isActive ? "Active" : "Inactive"}
              </Badge>
            </div>
          </CardHeader>
        </Card>

        <PageHeader
          title="Applications"
          description={`Manage applications for "${job.title}"`}
        >
          {/* Status Filter Buttons */}
          <div className="flex space-x-2">
            <Button
              variant={applicationStatusFilter === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => setApplicationStatusFilter("all")}
            >
              All ({applications.length})
            </Button>
            <Button
              variant={applicationStatusFilter === "pending" ? "default" : "outline"}
              size="sm"
              onClick={() => setApplicationStatusFilter("pending")}
            >
              Pending ({applications.filter(app => (app.status || "pending") === "pending").length})
            </Button>
            <Button
              variant={applicationStatusFilter === "accepted" ? "default" : "outline"}
              size="sm"
              onClick={() => setApplicationStatusFilter("accepted")}
            >
              Accepted ({applications.filter(app => app.status === "accepted").length})
            </Button>
            <Button
              variant={applicationStatusFilter === "rejected" ? "default" : "outline"}
              size="sm"
              onClick={() => setApplicationStatusFilter("rejected")}
            >
              Rejected ({applications.filter(app => app.status === "rejected").length})
            </Button>
          </div>
        </PageHeader>

        {/* Applications List */}
        {filteredApplications.length > 0 ? (
          <div className="space-y-6">
            {filteredApplications.map((application) => (
              <Card key={application.id} className="shadow-sm">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                            <Users className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <div className="flex items-center space-x-3">
                              <Button
                                variant="ghost"
                                className="p-0 h-auto text-lg font-semibold text-gray-900 hover:text-blue-600 hover:underline cursor-pointer transition-colors"
                                onClick={() => handleViewJobSeekerProfile(application.userId)}
                              >
                                {application.firstName} {application.lastName}
                              </Button>
                              <Badge className={getStatusColor(application.status || "pending")}>
                                <div className="flex items-center">
                                  {getStatusIcon(application.status || "pending")}
                                  <span className="ml-1 capitalize">{application.status || "pending"}</span>
                                </div>
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-500">
                              Applied {formatRelativeTime(application.createdAt!)}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          {application.cvUrl && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => downloadCV(application.cvUrl!, `${application.firstName}_${application.lastName}`)}
                            >
                              <Download className="w-4 h-4 mr-1" />
                              Download CV
                            </Button>
                          )}
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleContactJobSeeker(application)}
                          >
                            <MessageCircle className="w-4 h-4 mr-1" />
                            Contact
                          </Button>
                          
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="outline" size="sm">
                                <MoreVertical className="w-4 h-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              {application.status !== "accepted" && (
                                <DropdownMenuItem
                                  onClick={() => handleUpdateApplicationStatus(application.id, "accepted")}
                                  disabled={updateApplicationMutation.isPending}
                                >
                                  <CheckCircle className="w-4 h-4 mr-2 text-green-600" />
                                  Accept Application
                                </DropdownMenuItem>
                              )}
                              {application.status !== "rejected" && (
                                <DropdownMenuItem
                                  onClick={() => handleUpdateApplicationStatus(application.id, "rejected")}
                                  disabled={updateApplicationMutation.isPending}
                                >
                                  <XCircle className="w-4 h-4 mr-2 text-red-600" />
                                  Reject Application
                                </DropdownMenuItem>
                              )}
                              {application.status !== "pending" && (
                                <DropdownMenuItem
                                  onClick={() => handleUpdateApplicationStatus(application.id, "pending")}
                                  disabled={updateApplicationMutation.isPending}
                                >
                                  <Clock className="w-4 h-4 mr-2 text-yellow-600" />
                                  Mark as Pending
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                      
                      {application.coverLetter && (
                        <div className="mb-4">
                          <h5 className="font-medium text-gray-900 mb-2">Cover Letter</h5>
                          <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">
                            {application.coverLetter}
                          </p>
                        </div>
                      )}
                      
                      {application.portfolioUrl && (
                        <div className="mb-4">
                          <h5 className="font-medium text-gray-900 mb-2">Portfolio</h5>
                          <a 
                            href={application.portfolioUrl} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-800 underline"
                          >
                            {application.portfolioUrl}
                          </a>
                        </div>
                      )}

                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Users}
            title={applicationStatusFilter === "all" ? "No applications yet" : `No ${applicationStatusFilter} applications`}
            description={applicationStatusFilter === "all" 
              ? "No one has applied for this position yet. Share your job posting to attract candidates."
              : `There are no ${applicationStatusFilter} applications for this position.`
            }
            actionText="Back to Dashboard"
            onAction={() => setLocation("/employer/dashboard")}
          />
        )}
      </div>

      {/* Job Seeker Profile Modal */}
      <JobSeekerProfileModal
        userId={selectedJobSeekerId}
        isOpen={showJobSeekerModal}
        onClose={() => {
          setShowJobSeekerModal(false);
          setSelectedJobSeekerId(null);
        }}
        onStartConversation={handleStartConversation}
      />
    </div>
  );
}