import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/components/auth-provider";
import { Link, useLocation, useRoute } from "wouter";
import { Job, Application } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { JobSeekerProfileModal } from "@/components/job-seeker-profile-modal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
  Filter,
  FileText,
  MessageCircle,
  MoreVertical,
  Clock,
  CheckCircle,
  XCircle,
  Mail,
  Phone,
  User,
} from "lucide-react";
import { formatRelativeTime } from "@/lib/constants";

export default function JobApplications() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [match, params] = useRoute("/jobs/:id/applications");
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedJobSeekerId, setSelectedJobSeekerId] = useState<number | null>(null);
  const [showJobSeekerModal, setShowJobSeekerModal] = useState(false);

  const jobId = params?.id ? parseInt(params.id) : null;

  // Redirect if not authenticated or not an employer
  if (!user || user.role !== "employer") {
    setLocation("/login");
    return null;
  }

  if (!jobId) {
    setLocation("/employer/dashboard");
    return null;
  }

  const { data: job, isLoading: jobLoading } = useQuery<Job>({
    queryKey: ["/api/jobs", jobId],
  });

  const { data: applications = [], isLoading: applicationsLoading } = useQuery<Application[]>({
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
        return "bg-green-100 text-green-800 border-green-200";
      case "rejected":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-orange-100 text-orange-800 border-orange-200";
    }
  };

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const filteredApplications = applications.filter(app => {
    if (statusFilter === "all") return true;
    return app.status === statusFilter;
  });

  if (jobLoading || applicationsLoading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2 mb-8"></div>
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="bg-white rounded-lg p-6 border">
                  <div className="h-6 bg-gray-200 rounded w-1/4 mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                  <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Job Not Found</h2>
          <p className="text-gray-600 mb-4">The job you're looking for doesn't exist.</p>
          <Link href="/employer/dashboard">
            <Button>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center mb-4">
            <Link href="/employer/dashboard">
              <Button variant="ghost" size="sm" className="mr-4">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
          </div>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Applications for {job.title}</h1>
              <p className="text-gray-600 flex items-center">
                <Users className="w-4 h-4 mr-2" />
                {applications.length} {applications.length === 1 ? 'application' : 'applications'} received
              </p>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-[180px]">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Applications</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="accepted">Accepted</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </div>

        {/* Job Info Card */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{job.title}</h3>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span>{job.location}</span>
                  <span>•</span>
                  <span>{job.type}</span>
                  <span>•</span>
                  <span>{job.category}</span>
                  {job.averageSalary && (
                    <>
                      <span>•</span>
                      <span>{job.averageSalary.toLocaleString()} MAD/month</span>
                    </>
                  )}
                </div>
              </div>
              <Badge className={job.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                {job.isActive ? "Active" : "Inactive"}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Applications */}
        {filteredApplications.length === 0 ? (
          <Card>
            <CardContent className="p-12 text-center">
              <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {statusFilter === "all" ? "No Applications Yet" : `No ${statusFilter} Applications`}
              </h3>
              <p className="text-gray-600">
                {statusFilter === "all" 
                  ? "Applications will appear here once job seekers apply for this position."
                  : `No applications with ${statusFilter} status found.`
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-6">
            {filteredApplications.map((application) => (
              <Card key={application.id} className="shadow-sm hover:shadow-md transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start space-x-4">
                      <Avatar className="h-12 w-12">
                        <AvatarFallback className="bg-blue-100 text-blue-600">
                          {getInitials(application.firstName || "", application.lastName || "")}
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
                        <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                          <div className="flex items-center">
                            <Mail className="w-4 h-4 mr-1" />
                            {application.email}
                          </div>
                          {application.phone && (
                            <div className="flex items-center">
                              <Phone className="w-4 h-4 mr-1" />
                              {application.phone}
                            </div>
                          )}
                        </div>
                        <p className="text-sm text-gray-500 mt-1">
                          Applied {application.createdAt ? formatRelativeTime(application.createdAt) : "Unknown"}
                        </p>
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

                  {/* Cover Letter */}
                  {application.coverLetter && (
                    <div className="mb-4">
                      <h5 className="font-medium text-gray-900 mb-2">Cover Letter</h5>
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-gray-700 whitespace-pre-wrap">{application.coverLetter}</p>
                      </div>
                    </div>
                  )}

                  {/* Portfolio */}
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

                  {/* Action buttons */}
                  <div className="flex justify-start space-x-3 pt-4 border-t">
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
                        <FileText className="w-4 h-4 mr-2" />
                        Download CV
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleContactJobSeeker(application)}
                    >
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Contact
                    </Button>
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