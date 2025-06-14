import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/components/auth-provider";
import { Link, useLocation } from "wouter";
import { Job, Application } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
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
  EyeOff,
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
  Settings,
  Power,
  PowerOff
} from "lucide-react";
import { formatSalary, formatRelativeTime, MOROCCAN_CITIES, JOB_CATEGORIES, JOB_TYPES } from "@/lib/constants";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertJobSchema } from "@shared/schema";
import { z } from "zod";

interface ApplicationWithJob extends Application {
  job?: Job;
}

type EditJobForm = z.infer<typeof insertJobSchema>;

export default function EmployerDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState("all");
  const [jobToDelete, setJobToDelete] = useState<Job | null>(null);
  const [selectedJobForApplications, setSelectedJobForApplications] = useState<Job | null>(null);
  const [showApplicationsModal, setShowApplicationsModal] = useState(false);
  const [editingJob, setEditingJob] = useState<Job | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);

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

  // Toggle job status mutation
  const toggleJobStatusMutation = useMutation({
    mutationFn: async ({ jobId, isActive }: { jobId: number; isActive: boolean }) => {
      const response = await apiRequest("PUT", `/api/jobs/${jobId}`, { isActive });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employer/jobs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
      toast({
        title: "Job status updated",
        description: "The job status has been changed successfully.",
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

  // Edit job form setup
  const editForm = useForm<EditJobForm>({
    resolver: zodResolver(insertJobSchema),
    defaultValues: {
      title: "",
      description: "",
      company: "",
      location: "",
      category: "",
      type: "",
      salaryMin: null,
      salaryMax: null,
      skills: [],
    },
  });

  // Reset form when editing job changes
  React.useEffect(() => {
    if (editingJob) {
      editForm.reset({
        title: editingJob.title,
        description: editingJob.description,
        company: editingJob.company,
        location: editingJob.location,
        category: editingJob.category,
        type: editingJob.type,
        salaryMin: editingJob.salaryMin,
        salaryMax: editingJob.salaryMax,
        skills: editingJob.skills || [],
      });
    }
  }, [editingJob, editForm]);

  // Edit job mutation
  const editJobMutation = useMutation({
    mutationFn: async (data: EditJobForm) => {
      if (!editingJob) throw new Error("No job selected for editing");
      const response = await apiRequest("PUT", `/api/jobs/${editingJob.id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employer/jobs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
      setEditingJob(null);
      setShowEditModal(false);
      toast({
        title: "Job updated successfully",
        description: "The job has been updated with the new information.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to update job",
        description: error.message || "An error occurred while updating the job.",
        variant: "destructive",
      });
    },
  });

  const onEditSubmit = (data: EditJobForm) => {
    editJobMutation.mutate(data);
  };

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

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Employer Dashboard</h1>
            <p className="text-gray-600">Manage your job postings and applications</p>
          </div>
          <Link href="/employer/post-job">
            <Button className="bg-primary text-white hover:bg-blue-700">
              <Plus className="w-4 h-4 mr-2" />
              Post New Job
            </Button>
          </Link>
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
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center space-x-3">
                                  <h4 className="text-lg font-semibold text-gray-900">{job.title}</h4>
                                  <Badge className={job.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                                    {job.isActive ? "Active" : "Inactive"}
                                  </Badge>
                                </div>
                                
                                {/* Job Actions Dropdown */}
                                <DropdownMenu>
                                  <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                                      <MoreVertical className="h-4 w-4" />
                                    </Button>
                                  </DropdownMenuTrigger>
                                  <DropdownMenuContent align="end">
                                    <DropdownMenuItem
                                      onClick={() => {
                                        toggleJobStatusMutation.mutate({
                                          jobId: job.id,
                                          isActive: !job.isActive
                                        });
                                      }}
                                      disabled={toggleJobStatusMutation.isPending}
                                    >
                                      {job.isActive ? (
                                        <>
                                          <PowerOff className="w-4 h-4 mr-2" />
                                          Mark as Inactive
                                        </>
                                      ) : (
                                        <>
                                          <Power className="w-4 h-4 mr-2" />
                                          Mark as Active
                                        </>
                                      )}
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() => {
                                        setEditingJob(job);
                                        setShowEditModal(true);
                                      }}
                                    >
                                      <Edit className="w-4 h-4 mr-2" />
                                      Edit Job
                                    </DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() => setJobToDelete(job)}
                                      className="text-red-600 focus:text-red-600"
                                    >
                                      <Trash2 className="w-4 h-4 mr-2" />
                                      Delete Job
                                    </DropdownMenuItem>
                                  </DropdownMenuContent>
                                </DropdownMenu>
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
                                                  onClick={() => handleUpdateApplicationStatus(application.id, "reviewed")}
                                                >
                                                  <Eye className="w-4 h-4 mr-2" />
                                                  Mark as Reviewed
                                                </DropdownMenuItem>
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
                            
                            <div className="ml-6 flex items-start justify-between">
                              <div className="text-right">
                                <div className="text-lg font-semibold moroccan-red mb-2">
                                  {formatSalary(job.salaryMin ?? undefined, job.salaryMax ?? undefined)}
                                </div>
                              </div>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" size="sm">
                                    <MoreVertical className="w-4 h-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem onClick={() => setEditingJob(job)}>
                                    <Edit className="w-4 h-4 mr-2" />
                                    Edit Job
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => deleteJobMutation.mutate(job.id)}>
                                    <Trash2 className="w-4 h-4 mr-2" />
                                    Delete Job
                                  </DropdownMenuItem>
                                  <DropdownMenuSeparator />
                                  <DropdownMenuItem onClick={() => {
                                    setSelectedJobForApplications(job);
                                    setShowApplicationsModal(true);
                                  }}>
                                    <Users className="w-4 h-4 mr-2" />
                                    View Applications
                                  </DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => 
                                    toggleJobStatusMutation.mutate({ 
                                      jobId: job.id, 
                                      isActive: !job.isActive 
                                    })
                                  }>
                                    {job.isActive ? (
                                      <>
                                        <EyeOff className="w-4 h-4 mr-2" />
                                        Mark as Inactive
                                      </>
                                    ) : (
                                      <>
                                        <Eye className="w-4 h-4 mr-2" />
                                        Mark as Active
                                      </>
                                    )}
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
                    <Building className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No job postings</h3>
                    <p className="text-gray-600 mb-4">
                      {selectedTab === "all" 
                        ? "You haven't posted any jobs yet. Create your first job posting to start hiring." 
                        : `No ${selectedTab} jobs found.`}
                    </p>
                    <Link href="/employer/post-job">
                      <Button className="bg-primary text-white hover:bg-blue-700">
                        <Plus className="w-4 h-4 mr-2" />
                        Post Your First Job
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

      {/* Applications Details Modal */}
      {selectedJobForApplications && (
        <Dialog open={showApplicationsModal} onOpenChange={setShowApplicationsModal}>
          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Applications for "{selectedJobForApplications?.title}"</DialogTitle>
              <DialogDescription>
                Review and manage applications for this position
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              {allApplications.filter(app => app.jobId === selectedJobForApplications.id).length > 0 ? (
                <div className="space-y-4">
                  {allApplications
                    .filter(app => app.jobId === selectedJobForApplications.id)
                    .map((application) => (
                      <Card key={application.id} className="border">
                          <CardContent className="p-6">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center space-x-4 mb-4">
                                  <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                                    <Users className="w-6 h-6 text-white" />
                                  </div>
                                  <div>
                                    <h4 className="text-lg font-semibold text-gray-900">
                                      {application.firstName} {application.lastName}
                                    </h4>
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
                                <Badge className={getStatusColor(application.status || "pending")}>
                                  {application.status || "pending"}
                                </Badge>
                                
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
                                  
                                  {application.status === "pending" && (
                                    <DropdownMenu>
                                      <DropdownMenuTrigger asChild>
                                        <Button variant="outline" size="sm">
                                          Actions
                                          <MoreVertical className="w-4 h-4 ml-1" />
                                        </Button>
                                      </DropdownMenuTrigger>
                                      <DropdownMenuContent align="end">
                                        <DropdownMenuItem
                                          onClick={() => handleUpdateApplicationStatus(application.id, "reviewed")}
                                        >
                                          <Eye className="w-4 h-4 mr-2" />
                                          Mark as Reviewed
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() => handleUpdateApplicationStatus(application.id, "accepted")}
                                        >
                                          Accept Application
                                        </DropdownMenuItem>
                                        <DropdownMenuItem
                                          onClick={() => handleUpdateApplicationStatus(application.id, "rejected")}
                                        >
                                          Reject Application
                                        </DropdownMenuItem>
                                      </DropdownMenuContent>
                                    </DropdownMenu>
                                  )}
                                </div>
                                
                                <p className="text-sm text-gray-500">
                                  Applied {application.createdAt ? formatRelativeTime(application.createdAt) : "Unknown"}
                                </p>
                              </div>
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
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowApplicationsModal(false)}>
                Close
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Delete Confirmation Dialog */}
      {jobToDelete && (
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
      )}

      {/* Edit Job Modal */}
      {editingJob && (
        <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Edit Job: {editingJob.title}</DialogTitle>
              <DialogDescription>
                Update the job details below to modify the job posting.
              </DialogDescription>
            </DialogHeader>
            
            <Form {...editForm}>
              <form onSubmit={editForm.handleSubmit(onEditSubmit)} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={editForm.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Job Title</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Senior Frontend Developer" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={editForm.control}
                    name="company"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Company</FormLabel>
                        <FormControl>
                          <Input placeholder="Company name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={editForm.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Job Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe the role, responsibilities, and requirements..."
                          className="min-h-[120px]"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={editForm.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Location</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select location" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {MOROCCAN_CITIES.map((city) => (
                              <SelectItem key={city} value={city}>
                                {city}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={editForm.control}
                    name="category"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Category</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {JOB_CATEGORIES.map((category) => (
                              <SelectItem key={category} value={category}>
                                {category}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <FormField
                    control={editForm.control}
                    name="type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Job Type</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {JOB_TYPES.map((type) => (
                              <SelectItem key={type} value={type}>
                                {type}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={editForm.control}
                    name="salaryMin"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Min Salary (MAD)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="8000"
                            value={field.value || ""}
                            onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : null)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={editForm.control}
                    name="salaryMax"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Max Salary (MAD)</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="15000"
                            value={field.value || ""}
                            onChange={(e) => field.onChange(e.target.value ? Number(e.target.value) : null)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setShowEditModal(false);
                      setEditingJob(null);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit"
                    disabled={editJobMutation.isPending}
                  >
                    {editJobMutation.isPending ? "Updating..." : "Update Job"}
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      )}
      </div>
    </div>
  );
}
