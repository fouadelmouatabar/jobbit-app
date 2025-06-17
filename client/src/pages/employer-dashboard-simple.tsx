import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/components/auth-provider";
import { Link, useLocation } from "wouter";
import { Job } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  Calendar,
  TrendingUp
} from "lucide-react";
import { formatSalary, formatRelativeTime } from "@/lib/constants";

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

  const deleteJobMutation = useMutation({
    mutationFn: async (jobId: number) => {
      await apiRequest("DELETE", `/api/jobs/${jobId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employer/jobs"] });
      toast({
        title: "Success",
        description: "Job deleted successfully",
      });
      setJobToDelete(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete job",
        variant: "destructive",
      });
    },
  });

  const toggleJobStatusMutation = useMutation({
    mutationFn: async ({ jobId, isActive }: { jobId: number; isActive: boolean }) => {
      return apiRequest("PUT", `/api/jobs/${jobId}`, { isActive });
    },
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

  const filteredJobs = jobs.filter(job => {
    if (selectedTab === "active") return job.isActive;
    if (selectedTab === "inactive") return !job.isActive;
    return true;
  });

  const stats = {
    activeJobs: jobs.filter(job => job.isActive).length,
    totalApplications: 0, // Simplified to avoid API loops
    pendingApplications: 0,
    acceptedApplications: 0,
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
                      <p className="text-sm text-gray-600">Total Jobs</p>
                      <p className="text-3xl font-bold text-green-600">{jobs.length}</p>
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
                      <p className="text-sm text-gray-600">Inactive Jobs</p>
                      <p className="text-3xl font-bold text-orange-600">{jobs.filter(j => !j.isActive).length}</p>
                    </div>
                    <div className="p-3 bg-orange-100 rounded-full">
                      <Clock className="w-6 h-6 text-orange-600" />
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
                    {filteredJobs.map((job) => (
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
                              
                              <Link href={`/jobs/${job.id}/applications`}>
                                <Button variant="outline" size="sm">
                                  <Users className="w-4 h-4 mr-1" />
                                  View Applications
                                </Button>
                              </Link>
                            </div>
                          </div>

                          <div className="ml-4">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreVertical className="w-4 h-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => setLocation(`/post-job?id=${job.id}`)}>
                                  <Edit className="w-4 h-4 mr-2" />
                                  Edit Job
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => toggleJobStatusMutation.mutate({ 
                                    jobId: job.id, 
                                    isActive: !job.isActive 
                                  })}
                                >
                                  {job.isActive ? (
                                    <>
                                      <Clock className="w-4 h-4 mr-2" />
                                      Mark as Inactive
                                    </>
                                  ) : (
                                    <>
                                      <TrendingUp className="w-4 h-4 mr-2" />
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
                    <Briefcase className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      {selectedTab === "all" ? "No jobs posted yet" : `No ${selectedTab} jobs`}
                    </h3>
                    <p className="text-gray-600 mb-6">
                      {selectedTab === "all" 
                        ? "Get started by posting your first job to attract qualified candidates."
                        : `You don't have any ${selectedTab} jobs at the moment.`
                      }
                    </p>
                    {selectedTab === "all" && (
                      <Link href="/post-job">
                        <Button>
                          <Plus className="w-4 h-4 mr-2" />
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

        {/* Delete Job Dialog */}
        <Dialog open={!!jobToDelete} onOpenChange={() => setJobToDelete(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Job</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete "{jobToDelete?.title}"? This action cannot be undone and will remove all associated applications.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button variant="outline" onClick={() => setJobToDelete(null)}>
                Cancel
              </Button>
              <Button variant="destructive" onClick={confirmDeleteJob}>
                Delete Job
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}