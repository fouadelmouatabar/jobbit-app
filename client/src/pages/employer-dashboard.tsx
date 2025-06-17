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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useToast } from "@/hooks/use-toast";
import { 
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
  TrendingUp,
  FileText,
  ToggleLeft,
  ToggleRight,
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

  // Job actions mutations
  const toggleJobMutation = useMutation({
    mutationFn: async ({ jobId, isActive }: { jobId: number; isActive: boolean }) => {
      return apiRequest("PUT", `/api/jobs/${jobId}`, { isActive });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employer/jobs"] });
      toast({
        title: "Job updated",
        description: "Job status has been updated successfully",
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

  const deleteJobMutation = useMutation({
    mutationFn: async (jobId: number) => {
      return apiRequest("DELETE", `/api/jobs/${jobId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employer/jobs"] });
      setJobToDelete(null);
      toast({
        title: "Job deleted",
        description: "Job posting has been deleted successfully",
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

  // Calculate stats
  const stats = {
    activeJobs: jobs.filter(job => job.isActive).length,
    totalApplications: allApplications.length,
    pendingApplications: allApplications.filter(app => app.status === "pending" || !app.status).length,
    acceptedApplications: allApplications.filter(app => app.status === "accepted").length,
  };

  // Filter jobs based on selected tab
  const filteredJobs = jobs.filter(job => {
    if (selectedTab === "all") return true;
    if (selectedTab === "active") return job.isActive;
    if (selectedTab === "inactive") return !job.isActive;
    return true;
  });

  const handleToggleJob = (job: Job) => {
    toggleJobMutation.mutate({ jobId: job.id, isActive: !job.isActive });
  };

  const handleDeleteJob = (job: Job) => {
    setJobToDelete(job);
  };

  const confirmDeleteJob = () => {
    if (jobToDelete) {
      deleteJobMutation.mutate(jobToDelete.id);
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
                                  <Building className="w-4 h-4 mr-1" />
                                  {job.type}
                                </span>
                                <span className="flex items-center">
                                  <Calendar className="w-4 h-4 mr-1" />
                                  {job.createdAt ? formatRelativeTime(job.createdAt) : "Unknown"}
                                </span>
                                {job.averageSalary && (
                                  <span className="text-primary font-medium">
                                    {formatSalary(job.averageSalary)}
                                  </span>
                                )}
                              </div>

                              <div className="flex items-center space-x-4 mb-4">
                                <Link href={`/jobs/${job.id}`}>
                                  <Button variant="outline" size="sm">
                                    <Eye className="w-4 h-4 mr-1" />
                                    View Job
                                  </Button>
                                </Link>
                                
                                <Link href={`/jobs/${job.id}/applications`}>
                                  <Button variant="outline" size="sm">
                                    <Users className="w-4 h-4 mr-1" />
                                    View Applications ({jobApplications.length})
                                  </Button>
                                </Link>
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
                                            <p className="text-sm font-medium text-gray-900">
                                              {application.firstName} {application.lastName}
                                            </p>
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
                                              <FileText className="w-3 h-3 mr-1" />
                                              CV
                                            </Button>
                                          )}
                                          <Badge 
                                            variant="outline" 
                                            className={
                                              application.status === "accepted" 
                                                ? "bg-green-100 text-green-800 border-green-200" 
                                                : application.status === "rejected"
                                                  ? "bg-red-100 text-red-800 border-red-200"
                                                  : "bg-orange-100 text-orange-800 border-orange-200"
                                            }
                                          >
                                            {application.status || "pending"}
                                          </Badge>
                                        </div>
                                      </div>
                                    ))}
                                    {jobApplications.length > 3 && (
                                      <Link href={`/jobs/${job.id}/applications`}>
                                        <p className="text-sm text-primary hover:underline cursor-pointer text-center pt-2">
                                          View all {jobApplications.length} applications →
                                        </p>
                                      </Link>
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>

                            {/* Job Actions */}
                            <div className="flex items-center space-x-2">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                    <MoreVertical className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <Link href={`/employer/edit-job/${job.id}`}>
                                    <DropdownMenuItem>
                                      <Edit className="w-4 h-4 mr-2" />
                                      Edit Job
                                    </DropdownMenuItem>
                                  </Link>
                                  <DropdownMenuItem onClick={() => handleToggleJob(job)}>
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
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem 
                                    onClick={() => handleDeleteJob(job)}
                                    className="text-red-600 hover:text-red-800"
                                  >
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Delete Job
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      {selectedTab === "all" 
                        ? "No job postings yet" 
                        : `No ${selectedTab} jobs found`
                      }
                    </h3>
                    <p className="text-gray-600 mb-6">
                      {selectedTab === "all" 
                        ? "Create your first job posting to start hiring talented candidates." 
                        : `You don't have any ${selectedTab} job postings at the moment.`
                      }
                    </p>
                    {selectedTab === "all" && (
                      <Link href="/employer/post-job">
                        <Button>
                          <Briefcase className="w-4 h-4 mr-2" />
                          Post Your First Job
                        </Button>
                      </Link>
                    )}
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