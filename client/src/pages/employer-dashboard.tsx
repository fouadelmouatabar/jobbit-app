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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { 
  Plus, 
  Briefcase, 
  Users, 
  Clock, 
  MapPin, 
  Edit,
  Trash2,
  MoreVertical,
  Building,
  Calendar,
  TrendingUp,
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

  // Redirect if not authenticated or not an employer
  if (!user || user.role !== "employer") {
    setLocation("/login");
    return null;
  }

  // Fetch employer's jobs
  const { data: employerJobs = [], isLoading: jobsLoading } = useQuery<Job[]>({
    queryKey: ["/api/employer/jobs"],
  });

  // Fetch all applications
  const { data: allApplications = [], isLoading: applicationsLoading } = useQuery<Application[]>({
    queryKey: ["/api/applications"],
  });

  // Delete job mutation
  const deleteJobMutation = useMutation({
    mutationFn: (jobId: number) => apiRequest(`/api/jobs/${jobId}`, "DELETE"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employer/jobs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
      setJobToDelete(null);
      toast({
        title: "Success",
        description: "Job deleted successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete job",
        variant: "destructive",
      });
    },
  });

  // Toggle job status mutation
  const toggleJobStatusMutation = useMutation({
    mutationFn: ({ jobId, isActive }: { jobId: number; isActive: boolean }) =>
      apiRequest(`/api/jobs/${jobId}`, "PUT", { isActive }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employer/jobs"] });
      toast({
        title: "Success",
        description: "Job status updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update job status",
        variant: "destructive",
      });
    },
  });

  // Contact job seeker mutation
  const contactJobSeekerMutation = useMutation({
    mutationFn: ({ jobSeekerId, employerId }: { jobSeekerId: number; employerId: number }) =>
      apiRequest("/api/conversations", "POST", { jobSeekerId, employerId }),
    onSuccess: (conversation: any) => {
      setLocation(`/messages?conversation=${conversation.id}`);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create conversation",
        variant: "destructive",
      });
    },
  });

  const confirmDeleteJob = () => {
    if (jobToDelete) {
      deleteJobMutation.mutate(jobToDelete.id);
    }
  };

  const handleToggleJobStatus = (job: Job) => {
    toggleJobStatusMutation.mutate({
      jobId: job.id,
      isActive: !job.isActive,
    });
  };

  const handleContactJobSeeker = async (application: Application) => {
    if (user && application.userId) {
      contactJobSeekerMutation.mutate({
        jobSeekerId: application.userId,
        employerId: user.id,
      });
    }
  };

  // Filter jobs based on selected tab
  const filteredJobs = employerJobs.filter((job: Job) => {
    if (selectedTab === "all") return true;
    if (selectedTab === "active") return job.isActive;
    if (selectedTab === "inactive") return !job.isActive;
    return true;
  });

  // Calculate stats
  const totalJobs = employerJobs.length;
  const activeJobs = employerJobs.filter((job: Job) => job.isActive).length;
  const totalApplications = allApplications.length;

  if (jobsLoading || applicationsLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-64 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Employer Dashboard</h1>
        <p className="text-gray-600">Manage your job postings and applications</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100 mr-4">
                <Briefcase className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Jobs</p>
                <p className="text-2xl font-bold text-gray-900">{totalJobs}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100 mr-4">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Active Jobs</p>
                <p className="text-2xl font-bold text-gray-900">{activeJobs}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-purple-100 mr-4">
                <Users className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-600">Total Applications</p>
                <p className="text-2xl font-bold text-gray-900">{totalApplications}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Job Management Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Your Job Postings</h2>
          <Link href="/jobs/new">
            <Button className="btn-primary">
              <Plus className="w-4 h-4 mr-2" />
              Add Job
            </Button>
          </Link>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              <button
                onClick={() => setSelectedTab("all")}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  selectedTab === "all"
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                All Jobs ({totalJobs})
              </button>
              <button
                onClick={() => setSelectedTab("active")}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  selectedTab === "active"
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Active ({activeJobs})
              </button>
              <button
                onClick={() => setSelectedTab("inactive")}
                className={`py-4 px-1 border-b-2 font-medium text-sm ${
                  selectedTab === "inactive"
                    ? "border-blue-500 text-blue-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                }`}
              >
                Inactive ({totalJobs - activeJobs})
              </button>
            </nav>
          </div>
          
          <div className="p-6">
            <Card>
              <CardContent className="p-6">
                {filteredJobs.length > 0 ? (
                  <div className="space-y-4">
                    {filteredJobs.map((job: Job) => (
                      <div
                        key={job.id}
                        className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-start space-x-4">
                              <div className="flex-1">
                                <div className="flex items-center space-x-3 mb-2">
                                  <Link href={`/jobs/${job.id}`}>
                                    <h3 className="text-lg font-semibold text-gray-900 hover:text-blue-600 cursor-pointer">
                                      {job.title}
                                    </h3>
                                  </Link>
                                  <Badge variant={job.isActive ? "default" : "secondary"}>
                                    {job.isActive ? "Active" : "Inactive"}
                                  </Badge>
                                </div>
                                
                                <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                                  <div className="flex items-center">
                                    <MapPin className="w-4 h-4 mr-1" />
                                    {job.location}
                                  </div>
                                  <div className="flex items-center">
                                    <Briefcase className="w-4 h-4 mr-1" />
                                    {job.type}
                                  </div>
                                  <div className="flex items-center">
                                    <Calendar className="w-4 h-4 mr-1" />
                                    Posted {job.createdAt ? formatRelativeTime(new Date(job.createdAt)) : "Unknown"}
                                  </div>
                                </div>

                                {job.averageSalary && (
                                  <p className="text-sm font-medium text-green-600 mb-2">
                                    {formatSalary(job.averageSalary)}
                                  </p>
                                )}

                                <p className="text-gray-700 line-clamp-2">{job.description}</p>
                              </div>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-2 ml-4">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem asChild>
                                  <Link href={`/jobs/${job.id}/edit`} className="flex items-center w-full">
                                    <Edit className="w-4 h-4 mr-2" />
                                    Edit Job
                                  </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleToggleJobStatus(job)}
                                >
                                  {job.isActive ? (
                                    <>
                                      <ToggleLeft className="w-4 h-4 mr-2" />
                                      Mark as Inactive
                                    </>
                                  ) : (
                                    <>
                                      <ToggleRight className="w-4 h-4 mr-2" />
                                      Mark as Active
                                    </>
                                  )}
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => setJobToDelete(job)}
                                  className="text-red-600"
                                >
                                  <Trash2 className="w-4 h-4 mr-2" />
                                  Delete Job
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </div>
                      </div>
                    ))}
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
      </div>
    </div>
  );
}