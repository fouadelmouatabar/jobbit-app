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
import { formatRelativeTime, formatCurrency } from "@/lib/utils";

interface ApplicationWithJob extends Application {
  job?: Job;
}

export default function EmployerDashboard() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState("all");
  const [jobToDelete, setJobToDelete] = useState<Job | null>(null);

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

  // Fetch bookmarked jobs
  const { data: bookmarkedJobIds = [] } = useQuery<number[]>({
    queryKey: ["/api/bookmarks"],
    enabled: isAuthenticated,
  });

  const { data: bookmarkedJobs = [] } = useQuery<Job[]>({
    queryKey: ["/api/jobs"],
    select: (allJobs: Job[]) => allJobs.filter(job => bookmarkedJobIds.includes(job.id)),
    enabled: bookmarkedJobIds.length > 0,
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
                                {formatCurrency(job.averageSalary)}
                              </div>
                              
                              <p className="text-gray-700 mb-4 line-clamp-2">{job.description}</p>
                              
                              <div className="flex items-center space-x-4 mb-4">
                                <Button 
                                  variant="outline" 
                                  size="sm"
                                  onClick={() => setLocation(`/employer/jobs/${job.id}/applications`)}
                                >
                                  <Users className="w-4 h-4 mr-1" />
                                  Applications ({jobApplications.length})
                                </Button>
                              </div>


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

        {/* Saved Jobs Section */}
        <div className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building className="w-5 h-5" />
                Saved Jobs
              </CardTitle>
              <p className="text-sm text-gray-600">Jobs you've bookmarked for reference</p>
            </CardHeader>
            <CardContent>
              {bookmarkedJobs.length > 0 ? (
                <div className="space-y-4">
                  {bookmarkedJobs.map((job) => (
                    <div key={job.id} className="border rounded-lg p-4 hover:bg-gray-50">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="font-semibold text-lg">{job.title}</h3>
                            <Badge variant="outline">{job.type}</Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600 mb-2">
                            <span className="flex items-center gap-1">
                              <Building className="w-4 h-4" />
                              {job.company}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              {job.location}
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-4 h-4" />
                              {formatRelativeTime(job.createdAt!)}
                            </span>
                          </div>
                          <p className="text-gray-700 text-sm line-clamp-2">{job.description}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setLocation(`/jobs/${job.id}`)}
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            View Details
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Building className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No saved jobs</h3>
                  <p className="text-gray-600 mb-4">
                    You haven't saved any jobs yet. Browse the job market to save interesting positions for reference.
                  </p>
                  <Button
                    variant="outline"
                    onClick={() => setLocation("/jobs")}
                  >
                    Browse Jobs
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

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
