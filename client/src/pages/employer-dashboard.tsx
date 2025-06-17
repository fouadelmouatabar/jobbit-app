import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/components/auth-provider";
import { Link, useLocation } from "wouter";
import { Job, Application } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { JobSeekerProfileModal } from "@/components/job-seeker-profile-modal";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { 
  Plus, 
  Briefcase, 
  Users, 
  Clock, 
  MapPin, 
  Eye,
  Edit,
  Trash2,
  MoreVertical,
  Building,
  Calendar,
  UserCheck,
  UserX,
  TrendingUp,
  FileText,
  CheckCircle,
  XCircle,
  ToggleLeft,
  ToggleRight,
  MessageCircle
} from "lucide-react";
import { formatSalary, formatRelativeTime } from "@/lib/constants";

interface ApplicationWithJob extends Application {
  job?: Job;
}

export default function EmployerDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState("all");
  const [jobToDelete, setJobToDelete] = useState<Job | null>(null);
  const [selectedJobForApplications, setSelectedJobForApplications] = useState<Job | null>(null);
  const [showApplicationsModal, setShowApplicationsModal] = useState(false);
  const [applicationStatusFilter, setApplicationStatusFilter] = useState("all");
  const [selectedJobSeekerId, setSelectedJobSeekerId] = useState<number | null>(null);
  const [showJobSeekerModal, setShowJobSeekerModal] = useState(false);

  // Redirect if not authenticated or not an employer
  if (!user || user.role !== "employer") {
    setLocation("/login");
    return null;
  }

  const { data: jobs = [], isLoading: jobsLoading } = useQuery<Job[]>({
    queryKey: ["/api/employer/jobs"],
  });

  const { data: allApplications = [] } = useQuery<Application[]>({
    queryKey: ["/api/applications/all"],
    queryFn: async () => {
      // Get applications for all employer's jobs
      const applications: Application[] = [];
      for (const job of jobs) {
        try {
          const response = await fetch(`/api/applications/job/${job.id}`, {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          });
          if (response.ok) {
            const jobApplications = await response.json();
            applications.push(...jobApplications.map((app: Application) => ({ ...app, jobId: job.id })));
          }
        } catch (error) {
          console.error(`Failed to fetch applications for job ${job.id}:`, error);
        }
      }
      return applications;
    },
    enabled: jobs.length > 0,
  });

  const deleteJobMutation = useMutation({
    mutationFn: async (jobId: number) => {
      await apiRequest("DELETE", `/api/jobs/${jobId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employer/jobs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/applications/all"] });
      toast({
        title: "Job deleted",
        description: "The job posting has been successfully deleted.",
      });
      setJobToDelete(null);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to delete job",
        description: error.message || "An error occurred while deleting the job.",
        variant: "destructive",
      });
    },
  });

  const updateApplicationMutation = useMutation({
    mutationFn: async ({ applicationId, status }: { applicationId: number; status: string }) => {
      await apiRequest("PUT", `/api/applications/${applicationId}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications/all"] });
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

  const toggleJobStatusMutation = useMutation({
    mutationFn: async ({ jobId, isActive }: { jobId: number; isActive: boolean }) => {
      await apiRequest("PUT", `/api/jobs/${jobId}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employer/jobs"] });
      toast({
        title: "Job status updated",
        description: "The job posting status has been updated.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to update job status",
        description: error.message || "An error occurred while updating the job status.",
        variant: "destructive",
      });
    },
  });

  const filteredJobs = jobs.filter(job => {
    switch (selectedTab) {
      case "active":
        return job.isActive;
      case "inactive":
        return !job.isActive;
      default:
        return true;
    }
  });

  const stats = {
    activeJobs: jobs.filter(job => job.isActive).length,
    totalApplications: allApplications.length,
    pendingApplications: allApplications.filter(app => app.status === "pending").length,
    acceptedApplications: allApplications.filter(app => app.status === "accepted").length,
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

  const handleDeleteJob = (job: Job) => {
    setJobToDelete(job);
  };

  const confirmDeleteJob = () => {
    if (jobToDelete) {
      deleteJobMutation.mutate(jobToDelete.id);
    }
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
      // Create or get existing conversation with the job seeker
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
      // Create or get existing conversation with the job seeker
      const response = await apiRequest("POST", "/api/conversations", {
        otherUserId: application.userId,
        jobId: application.jobId,
      });
      
      const conversation = await response.json();
      
      // Navigate to messages page with the conversation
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

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Employer Dashboard</h1>
          <p className="text-gray-600">Manage your job postings and applications</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Stats Overview */}
          <div className="lg:col-span-1">
            <div className="space-y-4">
              <Card className="shadow-lg border">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Active Jobs</p>
                      <p className="text-3xl font-bold text-primary">{stats.activeJobs}</p>
                    </div>
                    <div className="p-3 bg-blue-100 rounded-full">
                      <Briefcase className="w-6 h-6 text-primary" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="shadow-lg border">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Total Applications</p>
                      <p className="text-3xl font-bold text-green-600">{stats.totalApplications}</p>
                    </div>
                    <div className="p-3 bg-green-100 rounded-full">
                      <Users className="w-6 h-6 text-green-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="shadow-lg border">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Pending Reviews</p>
                      <p className="text-3xl font-bold text-orange-600">{stats.pendingApplications}</p>
                    </div>
                    <div className="p-3 bg-orange-100 rounded-full">
                      <Clock className="w-6 h-6 text-orange-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-lg border">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Hired</p>
                      <p className="text-3xl font-bold text-purple-600">{stats.acceptedApplications}</p>
                    </div>
                    <div className="p-3 bg-purple-100 rounded-full">
                      <TrendingUp className="w-6 h-6 text-purple-600" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Job Listings */}
          <div className="lg:col-span-3">
            <Card className="shadow-lg border">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold">Your Job Postings</CardTitle>
                  <div className="flex space-x-2">
                    <Button
                      variant={selectedTab === "all" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedTab("all")}
                    >
                      All Jobs
                    </Button>
                    <Button
                      variant={selectedTab === "active" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedTab("active")}
                    >
                      Active
                    </Button>
                    <Button
                      variant={selectedTab === "inactive" ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedTab("inactive")}
                    >
                      Inactive
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                {jobsLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse border border-gray-200 rounded-lg p-6">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2 mb-4"></div>
                        <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
                        <div className="h-8 bg-gray-200 rounded w-1/3"></div>
                      </div>
                    ))}
                  </div>
                ) : filteredJobs.length > 0 ? (
                  <div className="space-y-4">
                    {filteredJobs.map((job) => {
                      const jobApplications = allApplications.filter(app => app.jobId === job.id);
                      
                      return (
                        <div key={job.id} className="border border-gray-200 rounded-lg p-6">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-3 mb-2">
                                <Link href={`/jobs/${job.id}`}>
                                  <h4 className="text-lg font-semibold text-gray-900 hover:text-blue-600 cursor-pointer transition-colors">
                                    {job.title}
                                  </h4>
                                </Link>
                                <Badge className={job.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                                  {job.isActive ? "Active" : "Inactive"}
                                </Badge>
                              </div>
                              
                              <div className="flex items-center space-x-6 text-sm text-gray-600 mb-3">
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
                                  {jobApplications.length} Applications
                                </span>
                              </div>
                              
                              <div className="text-lg font-semibold mb-3" style={{ color: 'var(--moroccan-red)' }}>
                                {formatSalary(job.averageSalary)}
                              </div>
                              
                              <p className="text-gray-700 mb-4 line-clamp-2">{job.description}</p>
                              
                              <div className="flex items-center space-x-4 mb-4">
                                <Link href={`/jobs/${job.id}`}>
                                  <Button variant="outline" size="sm">
                                    <Eye className="w-4 h-4 mr-1" />
                                    View Job
                                  </Button>
                                </Link>
                                
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => {
                                    setSelectedJobForApplications(job);
                                    setApplicationStatusFilter("all");
                                    setShowApplicationsModal(true);
                                  }}
                                >
                                  <Users className="w-4 h-4 mr-1" />
                                  View Applications ({jobApplications.length})
                                </Button>


                              </div>

                              {/* Recent Applications */}
                              {jobApplications.length > 0 && (
                                <div className="mt-4 pt-4 border-t border-gray-200">
                                  <h5 className="text-sm font-medium text-gray-900 mb-2">Recent Applications</h5>
                                  <div className="space-y-2">
                                    {jobApplications.slice(0, 3).map((application) => (
                                      <div key={application.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                        <div className="flex items-center space-x-3">
                                          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                                            <Users className="w-4 h-4 text-white" />
                                          </div>
                                          <div>
                                            <Link href={`/profile/${application.userId}`}>
                                              <p className="text-sm font-medium text-gray-900 hover:text-blue-600 hover:underline cursor-pointer transition-colors">
                                                {application.firstName} {application.lastName}
                                              </p>
                                            </Link>
                                            <p className="text-xs text-gray-600">{application.email}</p>
                                          </div>
                                        </div>
                                        <div className="flex items-center space-x-2">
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
                                              CV
                                            </Button>
                                          )}
                                          <Badge className={getStatusColor(application.status!)}>
                                            {application.status}
                                          </Badge>
                                          {application.status === "pending" && (
                                            <DropdownMenu>
                                              <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="sm">
                                                  <MoreVertical className="w-4 h-4" />
                                                </Button>
                                              </DropdownMenuTrigger>
                                              <DropdownMenuContent align="end">

                                                <DropdownMenuItem
                                                  onClick={() => handleUpdateApplicationStatus(application.id, "accepted")}
                                                >
                                                  <UserCheck className="w-4 h-4 mr-2" />
                                                  Accept
                                                </DropdownMenuItem>
                                                <DropdownMenuItem
                                                  onClick={() => handleUpdateApplicationStatus(application.id, "rejected")}
                                                >
                                                  <UserX className="w-4 h-4 mr-2" />
                                                  Reject
                                                </DropdownMenuItem>
                                              </DropdownMenuContent>
                                            </DropdownMenu>
                                          )}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                            
                            <div className="ml-6 text-right">
                              <div className="flex items-center justify-end space-x-3">
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="outline" size="sm">
                                      <MoreVertical className="w-4 h-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem
                                      onClick={() => setLocation(`/employer/edit-job/${job.id}`)}
                                    >
                                      <Edit className="w-4 h-4 mr-2" />
                                      Edit Job
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() => toggleJobStatusMutation.mutate({ 
                                        jobId: job.id, 
                                        isActive: !job.isActive 
                                      })}
                                      disabled={toggleJobStatusMutation.isPending}
                                    >
                                      {job.isActive ? (
                                        <>
                                          <XCircle className="w-4 h-4 mr-2" />
                                          Mark as Inactive
                                        </>
                                      ) : (
                                        <>
                                          <CheckCircle className="w-4 h-4 mr-2" />
                                          Mark as Active
                                        </>
                                      )}
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem
                                      onClick={() => handleDeleteJob(job)}
                                      className="text-red-600 focus:text-red-600"
                                    >
                                      <Trash2 className="w-4 h-4 mr-2" />
                                      Delete Job
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Building className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      {selectedTab === "all" ? "No job postings" : `No ${selectedTab} jobs`}
                    </h3>
                    <p className="text-gray-600 mb-4">
                      {selectedTab === "all" 
                        ? "You haven't posted any jobs yet. Create your first job posting to start hiring." 
                        : `You don't have any ${selectedTab} jobs at the moment.`}
                    </p>

                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Applications Details Modal */}
        <Dialog open={showApplicationsModal} onOpenChange={setShowApplicationsModal}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Applications for "{selectedJobForApplications?.title}"</DialogTitle>
              <DialogDescription>
                Review and manage applications for this position
              </DialogDescription>
            </DialogHeader>
            
            {selectedJobForApplications && (
              <div className="space-y-4">
                {/* Application Status Filters */}
                <div className="flex space-x-2 mb-4">
                  <Button
                    variant={applicationStatusFilter === "all" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setApplicationStatusFilter("all")}
                  >
                    All
                  </Button>
                  <Button
                    variant={applicationStatusFilter === "pending" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setApplicationStatusFilter("pending")}
                  >
                    Pending
                  </Button>

                  <Button
                    variant={applicationStatusFilter === "accepted" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setApplicationStatusFilter("accepted")}
                  >
                    Accepted
                  </Button>
                  <Button
                    variant={applicationStatusFilter === "rejected" ? "default" : "outline"}
                    size="sm"
                    onClick={() => setApplicationStatusFilter("rejected")}
                  >
                    Rejected
                  </Button>
                </div>
                
                {allApplications
                  .filter(app => app.jobId === selectedJobForApplications.id)
                  .filter(app => applicationStatusFilter === "all" || (app.status || "pending") === applicationStatusFilter)
                  .length > 0 ? (
                  <div className="space-y-4">
                    {allApplications
                      .filter(app => app.jobId === selectedJobForApplications.id)
                      .filter(app => applicationStatusFilter === "all" || (app.status || "pending") === applicationStatusFilter)
                      .map((application) => (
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
                                    <p className="text-gray-600">{application.email}</p>
                                    <p className="text-sm text-gray-500">{application.phone}</p>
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
                  <div className="text-center py-8">
                    <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No applications yet</h3>
                    <p className="text-gray-600">This job hasn't received any applications yet.</p>
                  </div>
                )}
              </div>
            )}
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowApplicationsModal(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={!!jobToDelete} onOpenChange={() => setJobToDelete(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Job Posting</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete "{jobToDelete?.title}"? This action cannot be undone and all associated applications will be lost.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setJobToDelete(null)}>
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                onClick={confirmDeleteJob}
                disabled={deleteJobMutation.isPending}
              >
                {deleteJobMutation.isPending ? "Deleting..." : "Delete Job"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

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
