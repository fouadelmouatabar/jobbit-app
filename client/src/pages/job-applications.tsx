import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/components/auth-provider";
import { Link, useLocation, useRoute } from "wouter";
import { Job, Application } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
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
  Clock,
  CheckCircle,
  XCircle,
  MoreVertical,
  FileText,
  MessageCircle,
  Filter
} from "lucide-react";
import { formatRelativeTime } from "@/lib/constants";

export default function JobApplications() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/jobs/:jobId/applications");
  const jobId = match && params ? parseInt(params.jobId) : null;
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedJobSeekerId, setSelectedJobSeekerId] = useState<number | null>(null);
  const [showJobSeekerModal, setShowJobSeekerModal] = useState(false);

  // Redirect if not authenticated or not an employer
  if (!user || user.role !== "employer") {
    setLocation("/login");
    return null;
  }

  if (!jobId) {
    setLocation("/employer/dashboard");
    return null;
  }

  const { data: job } = useQuery<Job>({
    queryKey: ["/api/jobs", jobId],
  });

  const { data: applications = [], isLoading } = useQuery<Application[]>({
    queryKey: ["/api/applications/job", jobId],
  });

  const updateApplicationMutation = useMutation({
    mutationFn: async ({ applicationId, status }: { applicationId: number; status: string }) => {
      return apiRequest("PUT", `/api/applications/${applicationId}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications/job", jobId] });
      toast({
        title: "Success",
        description: "Application status updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update application status",
        variant: "destructive",
      });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "accepted":
        return "bg-green-100 text-green-800 border-green-200";
      case "rejected":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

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

  const filteredApplications = applications.filter(app => {
    if (statusFilter === "all") return true;
    return app.status === statusFilter;
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-1/3"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-4 mb-4">
            <Button variant="ghost" onClick={() => setLocation("/employer/dashboard")}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </div>
          <h1 className="text-3xl font-bold text-gray-900">
            Applications for "{job?.title}"
          </h1>
          <p className="text-gray-600">
            {applications.length} total applications
          </p>
        </div>

        {/* Filters */}
        <div className="mb-6">
          <div className="flex items-center space-x-2">
            <Filter className="w-5 h-5 text-gray-500" />
            <span className="text-sm text-gray-700 mr-4">Filter by status:</span>
            <div className="flex space-x-2">
              {["all", "pending", "accepted", "rejected"].map((status) => (
                <Button
                  key={status}
                  variant={statusFilter === status ? "default" : "outline"}
                  size="sm"
                  onClick={() => setStatusFilter(status)}
                >
                  {status === "all" ? "All" : status.charAt(0).toUpperCase() + status.slice(1)}
                  {status !== "all" && (
                    <span className="ml-2 bg-white/20 px-2 py-1 rounded-full text-xs">
                      {applications.filter(app => app.status === status).length}
                    </span>
                  )}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Applications List */}
        {filteredApplications.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {statusFilter === "all" ? "No applications yet" : `No ${statusFilter} applications`}
              </h3>
              <p className="text-gray-600">
                {statusFilter === "all" 
                  ? "When job seekers apply for this position, their applications will appear here."
                  : `No applications with ${statusFilter} status found.`
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {filteredApplications.map((application) => (
              <Card key={application.id} className="shadow-sm border">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-6">
                    <div className="flex items-start space-x-4">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="bg-blue-100 text-blue-600">
                          {getInitials(application.firstName!, application.lastName!)}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <Button
                          variant="ghost"
                          className="p-0 h-auto text-lg font-semibold text-gray-900 hover:text-blue-600 hover:underline cursor-pointer transition-colors"
                          onClick={() => handleViewJobSeekerProfile(application.userId)}
                        >
                          {application.firstName} {application.lastName}
                        </Button>
                        <p className="text-gray-600">{application.email}</p>
                        <p className="text-sm text-gray-500">{application.phone}</p>
                      </div>
                    </div>
                    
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

                  <div className="flex justify-between items-center pt-4 border-t">
                    <div className="flex space-x-2">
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
                    
                    <p className="text-sm text-gray-500">
                      Applied {application.createdAt ? formatRelativeTime(application.createdAt) : "Unknown"}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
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