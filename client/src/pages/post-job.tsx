import { useState, useEffect } from "react";
import { useLocation, useParams } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useAuth } from "@/components/auth-provider";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Save, Briefcase } from "lucide-react";
import { MOROCCAN_CITIES, JOB_CATEGORIES, JOB_TYPES, WORK_ARRANGEMENTS } from "@/lib/constants";

const jobSchema = z.object({
  title: z.string().min(3, "Job title must be at least 3 characters"),
  description: z.string().min(20, "Job description must be at least 20 characters"),
  company: z.string().min(2, "Company name must be at least 2 characters"),
  location: z.string().min(1, "Location is required"),
  category: z.string().min(1, "Category is required"),
  type: z.string().min(1, "Job type is required"),
  workArrangement: z.string().min(1, "Work arrangement is required"),
  averageSalary: z.number().min(1000, "Average salary must be at least 1,000 MAD"),
  skills: z.array(z.string()).min(1, "At least one skill is required"),
  isActive: z.boolean().default(true),
});

type JobForm = z.infer<typeof jobSchema>;

export default function PostJob() {
  const [, setLocation] = useLocation();
  const params = useParams();
  const jobId = params.id ? parseInt(params.id) : null;
  const isEditing = !!jobId;
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [skillInput, setSkillInput] = useState("");

  const form = useForm<JobForm>({
    resolver: zodResolver(jobSchema),
    defaultValues: {
      title: "",
      description: "",
      company: user?.company || "",
      location: "",
      category: "",
      type: "",
      workArrangement: "on-site",
      averageSalary: 10000,
      skills: [],
      isActive: true,
    },
  });

  // Fetch existing job data if editing
  const { data: existingJob, isLoading: loadingJob, error: jobError } = useQuery({
    queryKey: ["/api/jobs", jobId],
    enabled: isEditing && !!jobId,
  });

  // Populate form with existing job data when editing
  useEffect(() => {
    if (existingJob && isEditing) {
      const job = existingJob as any;
      form.reset({
        title: job.title || "",
        description: job.description || "",
        company: job.company || "",
        location: job.location || "",
        category: job.category || "",
        type: job.type || "",
        workArrangement: job.workArrangement || "on-site",
        averageSalary: job.averageSalary || 10000,
        skills: job.skills || [],
        isActive: job.isActive ?? true,
      });
    }
  }, [existingJob, isEditing, form]);

  // Redirect if not authenticated or not an employer
  if (!isAuthenticated || user?.role !== "employer") {
    setLocation("/login");
    return null;
  }

  // Show loading state while fetching job data for editing
  if (isEditing && loadingJob) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Loading job details...</p>
        </div>
      </div>
    );
  }

  // Show error if job not found
  if (isEditing && jobError) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Job Not Found</h1>
            <p className="text-gray-600 mb-6">The job you're trying to edit could not be found.</p>
            <Button onClick={() => setLocation("/employer/dashboard")}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const jobMutation = useMutation({
    mutationFn: async (data: JobForm) => {
      const method = isEditing ? "PUT" : "POST";
      const url = isEditing ? `/api/jobs/${jobId}` : "/api/jobs";
      const response = await apiRequest(method, url, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/employer/jobs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/jobs"] });
      if (isEditing) {
        queryClient.invalidateQueries({ queryKey: ["/api/jobs", jobId] });
      }
      toast({
        title: isEditing ? "Job updated successfully!" : "Job posted successfully!",
        description: isEditing 
          ? "Your job posting has been updated."
          : "Your job posting is now live and visible to job seekers.",
      });
      setLocation("/employer/dashboard");
    },
    onError: (error: any) => {
      toast({
        title: isEditing ? "Failed to update job" : "Failed to post job",
        description: error.message || `An error occurred while ${isEditing ? "updating" : "posting"} the job.`,
        variant: "destructive",
      });
    },
  });

  const skills = form.watch("skills");

  const addSkill = () => {
    if (skillInput.trim() && !skills.includes(skillInput.trim())) {
      form.setValue("skills", [...skills, skillInput.trim()]);
      setSkillInput("");
    }
  };

  const removeSkill = (skillToRemove: string) => {
    form.setValue("skills", skills.filter(skill => skill !== skillToRemove));
  };

  const onSubmit = (data: JobForm) => {
    jobMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => setLocation("/employer/dashboard")}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="text-center">
            <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <Briefcase className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-3xl font-bold text-gray-900 mb-2">
              {isEditing ? "Edit Job Posting" : "Post a New Job"}
            </CardTitle>
            <p className="text-gray-600">
              {isEditing 
                ? "Update your job posting details" 
                : "Create a compelling job posting to attract the best candidates"}
            </p>
          </CardHeader>

          <CardContent className="p-8">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="title">Job Title *</Label>
                  <Input
                    id="title"
                    {...form.register("title")}
                    className="mt-1"
                    placeholder="e.g. Senior Software Engineer"
                  />
                  {form.formState.errors.title && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.title.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="company">Company Name *</Label>
                  <Input
                    id="company"
                    {...form.register("company")}
                    className="mt-1"
                    placeholder="Enter company name"
                  />
                  {form.formState.errors.company && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.company.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="location">Location *</Label>
                  <Select 
                    value={form.watch("location")} 
                    onValueChange={(value) => form.setValue("location", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select location" />
                    </SelectTrigger>
                    <SelectContent>
                      {MOROCCAN_CITIES.map((city) => (
                        <SelectItem key={city} value={city}>
                          {city}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.location && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.location.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="category">Category *</Label>
                  <Select 
                    value={form.watch("category")} 
                    onValueChange={(value) => form.setValue("category", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {JOB_CATEGORIES.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.category && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.category.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="type">Job Type *</Label>
                  <Select 
                    value={form.watch("type")} 
                    onValueChange={(value) => form.setValue("type", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select job type" />
                    </SelectTrigger>
                    <SelectContent>
                      {JOB_TYPES.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.type && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.type.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="workArrangement">Work Arrangement *</Label>
                  <Select 
                    value={form.watch("workArrangement")} 
                    onValueChange={(value) => form.setValue("workArrangement", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select work arrangement" />
                    </SelectTrigger>
                    <SelectContent>
                      {WORK_ARRANGEMENTS.map((arrangement) => (
                        <SelectItem key={arrangement.value} value={arrangement.value}>
                          {arrangement.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {form.formState.errors.workArrangement && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.workArrangement.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="description">Job Description *</Label>
                <Textarea
                  id="description"
                  {...form.register("description")}
                  className="mt-1"
                  rows={8}
                  placeholder="Provide a detailed description of the job role, responsibilities, requirements, and what makes this opportunity exciting..."
                />
                {form.formState.errors.description && (
                  <p className="text-sm text-red-600 mt-1">
                    {form.formState.errors.description.message}
                  </p>
                )}
              </div>

              <div>
                <Label htmlFor="averageSalary">Average Salary (MAD/month) *</Label>
                <Input
                  id="averageSalary"
                  type="number"
                  {...form.register("averageSalary", { valueAsNumber: true })}
                  className="mt-1"
                  placeholder="10000"
                />
                {form.formState.errors.averageSalary && (
                  <p className="text-sm text-red-600 mt-1">
                    {form.formState.errors.averageSalary.message}
                  </p>
                )}
              </div>

              <div>
                <Label>Required Skills *</Label>
                <div className="mt-2 space-y-3">
                  <div className="flex space-x-2">
                    <Input
                      value={skillInput}
                      onChange={(e) => setSkillInput(e.target.value)}
                      placeholder="Enter a skill and press Add"
                      onKeyPress={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addSkill();
                        }
                      }}
                    />
                    <Button type="button" onClick={addSkill} variant="outline">
                      Add
                    </Button>
                  </div>
                  
                  {skills.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {skills.map((skill) => (
                        <div
                          key={skill}
                          className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm flex items-center space-x-2"
                        >
                          <span>{skill}</span>
                          <button
                            type="button"
                            onClick={() => removeSkill(skill)}
                            className="text-blue-600 hover:text-blue-800"
                          >
                            ×
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                {form.formState.errors.skills && (
                  <p className="text-sm text-red-600 mt-1">
                    {form.formState.errors.skills.message}
                  </p>
                )}
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isActive"
                  checked={form.watch("isActive")}
                  onCheckedChange={(checked) => form.setValue("isActive", !!checked)}
                />
                <Label htmlFor="isActive" className="text-sm">
                  Publish this job immediately (job seekers will be able to apply right away)
                </Label>
              </div>

              {jobMutation.error && (
                <Alert variant="destructive">
                  <AlertDescription>
                    {jobMutation.error.message || "Failed to post job"}
                  </AlertDescription>
                </Alert>
              )}

              <div className="flex space-x-4">
                <Button
                  type="submit"
                  className="flex-1 bg-primary text-white hover:bg-blue-700"
                  disabled={jobMutation.isPending}
                >
                  <Save className="w-4 h-4 mr-2" />
                  {jobMutation.isPending 
                    ? (isEditing ? "Updating Job..." : "Posting Job...") 
                    : (isEditing ? "Update Job" : "Post Job")}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="px-6"
                  onClick={() => setLocation("/employer/dashboard")}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}