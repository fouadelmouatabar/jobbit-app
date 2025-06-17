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
  Users, 
  Clock, 
  MapPin, 
  ArrowLeft,
  CheckCircle,
  XCircle,
  MoreVertical,
  Building,
  Calendar,
  FileText,
  MessageCircle
} from "lucide-react";
import { formatRelativeTime } from "@/lib/constants";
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
      const response = await fetch(`/api/jobs/${jobId}`);
      if (!response.ok) throw new Error('Failed to fetch job');
      return response.json();
    },
    enabled: !!jobId,
  });

  const { data: applications = [], isLoading: applicationsLoading } = useQuery<Application[]>({
    queryKey: ["/api/applications/job", jobId],
    queryFn: async () => {
      const response = await fetch(`/api/applications/job/${jobId}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });
      if (!response.ok) throw new Error('Failed to fetch applications');
      return response.json();
    },
    enabled: !!jobId,
  });

  const updateApplicationMutation = useMutation({
    mutationFn: async ({ applicationId, status }: { applicationId: number; status: string }) => {
      return apiRequest("PUT", `/api/applications/${applicationId}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications/job", jobId] });
      toast({
        title: "Application updated",
        description: "The application status has been updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update application status.",
        variant: "destructive",
      });
    },
  });

  const handleUpdateApplicationStatus = (applicationId: number, status: string) => {
    updateApplicationMutation.mutate({ applicationId, status });
  };

  const handleViewJobSeekerProfile = (userId: number) => {
    console.log('Opening job seeker profile for userId:', userId);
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

  const filteredApplications = applications.filter(app => 
    applicationStatusFilter === "all" || (app.status || "pending") === applicationStatusFilter
  );

  if (jobLoading || applicationsLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <LoadingSkeleton type="job-list" count={3} />
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <EmptyState
            icon={Building}
            title="Job not found"
            description="The job you're looking for doesn't exist or has been removed."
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
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={() => setLocation("/employer/dashboard")}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>

          <PageHeader
            title={`Applications for "${job.title}"`}
            description="Review and manage applications for this position"
          />
        </div>

        {/* Job Information Card */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4 text-sm text-gray-600 mb-4">
              <span className="flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                {job.location}
              </span>
              <span className="flex items-center">
                <Building className="w-4 h-4 mr-1" />
                {job.type}
              </span>
              <span className="flex items-center">
                <Calendar className="w-4 h-4 mr-1" />
                Posted {formatRelativeTime(job.createdAt!)}
              </span>
            </div>
            
            <p className="text-gray-700 mb-4">{job.description}</p>
            
            {job.skills && job.skills.length > 0 && (
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Required Skills</h4>
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((skill) => (
                    <Badge key={skill} variant="outline" className="px-3 py-1 bg-blue-50 text-blue-700 border-blue-200">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Application Status Filters */}
        <div className="flex space-x-2 mb-6">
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

        {/* Applications List */}
        {filteredApplications.length > 0 ? (
          <div className="space-y-4">
            {filteredApplications.map((application) => (
              <Card key={application.id} className="border">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-4">
                        <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                          <Users className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <Button
                            variant="ghost"
                            className="p-0 h-auto text-lg font-semibold text-gray-900 hover:text-blue-600 hover:underline cursor-pointer transition-colors"
                            onClick={() => handleViewJobSeekerProfile(application.userId)}
                          >
                            {application.firstName} {application.lastName}
                          </Button>
                          <p className="text-sm text-gray-500">Click name to view contact details</p>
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
                    
                    <div className="flex flex-col items-end space-y-2">
                      <div className="flex items-center space-x-2">
                        <Badge className={getStatusColor(application.status || "pending")}>
                          {application.status || "pending"}
                        </Badge>
                        
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            {application.status !== "pending" && (
                              <DropdownMenuItem
                                onClick={() => handleUpdateApplicationStatus(application.id, "pending")}
                              >
                                <Clock className="w-4 h-4 mr-2" />
                                Mark as Pending
                              </DropdownMenuItem>
                            )}
                            {application.status !== "accepted" && (
                              <DropdownMenuItem
                                onClick={() => handleUpdateApplicationStatus(application.id, "accepted")}
                              >
                                <CheckCircle className="w-4 h-4 mr-2" />
                                Accept Application
                              </DropdownMenuItem>
                            )}
                            {application.status !== "rejected" && (
                              <DropdownMenuItem
                                onClick={() => handleUpdateApplicationStatus(application.id, "rejected")}
                              >
                                <XCircle className="w-4 h-4 mr-2" />
                                Reject Application
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                      
                      <p className="text-sm text-gray-500">
                        Applied {application.createdAt ? formatRelativeTime(application.createdAt) : "Unknown"}
                      </p>
                    </div>
                  </div>
                  
                  {/* Action buttons at the bottom left */}
                  <div className="flex justify-start space-x-2 pt-4">
                    {application.cvUrl && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const link = document.createElement('a');
                          link.href = application.cvUrl!;
                          link.download = `${application.firstName}_${application.lastName}_CV.pdf`;
                          link.click();
                        }}
                      >
                        <FileText className="w-4 h-4 mr-1" />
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
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Users}
            title="No applications found"
            description={
              applicationStatusFilter === "all" 
                ? "This job hasn't received any applications yet."
                : `No ${applicationStatusFilter} applications found.`
            }
            actionText="Back to Dashboard"
            onAction={() => setLocation("/employer/dashboard")}
          />
        )}

        {/* Job Seeker Profile Modal */}
        <JobSeekerProfileModal
          userId={selectedJobSeekerId}
          isOpen={showJobSeekerModal}
          onClose={() => setShowJobSeekerModal(false)}
          onStartConversation={handleStartConversation}
        />
      </div>
    </div>
  );
}