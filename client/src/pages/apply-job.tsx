import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useState } from "react";
import { Job } from "@shared/schema";
import { useAuth } from "@/components/auth-provider";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Send, Save, Upload, FileText } from "lucide-react";

const applicationSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phone: z.string().min(10, "Phone number must be at least 10 characters"),
  coverLetter: z.string().optional(),
  portfolioUrl: z.string().url("Invalid URL").optional().or(z.literal("")),
  cvUrl: z.string().optional(),
  agreeToTerms: z.boolean().refine(val => val === true, "You must agree to the terms"),
});

type ApplicationForm = z.infer<typeof applicationSchema>;

export default function ApplyJob() {
  const { id } = useParams();
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvPreview, setCvPreview] = useState<string>("");

  const { data: job, isLoading: jobLoading } = useQuery<Job>({
    queryKey: [`/api/jobs/${id}`],
    enabled: !!id,
  });

  // Check if user has already applied to this job
  const { data: userApplications } = useQuery({
    queryKey: ['/api/applications/user'],
    enabled: isAuthenticated,
  });

  const form = useForm<ApplicationForm>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
      phone: user?.phone || "",
      coverLetter: "",
      portfolioUrl: "",
      cvUrl: "",
      agreeToTerms: false,
    },
  });

  const applicationMutation = useMutation({
    mutationFn: async (data: ApplicationForm) => {
      const response = await apiRequest("POST", "/api/applications", {
        ...data,
        jobId: parseInt(id!),
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/applications/user"] });
      toast({
        title: "Application submitted!",
        description: "Your application has been successfully submitted.",
      });
      setLocation("/dashboard");
    },
    onError: (error: any) => {
      toast({
        title: "Application failed",
        description: error.message || "Failed to submit application",
        variant: "destructive",
      });
    },
  });

  const handleCvUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      // Check file type
      const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Invalid file type",
          description: "Please upload a PDF or Word document",
          variant: "destructive",
        });
        return;
      }

      // Check file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File too large",
          description: "Please upload a file smaller than 5MB",
          variant: "destructive",
        });
        return;
      }

      setCvFile(file);
      setCvPreview(file.name);

      // Convert to base64
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        form.setValue("cvUrl", base64);
      };
      reader.readAsDataURL(file);
    }
  };

  const hasAlreadyApplied = userApplications && Array.isArray(userApplications) ? 
    userApplications.some((app: any) => app.jobId === parseInt(id!)) : false;

  // Redirect if not authenticated or not a job seeker
  if (!isAuthenticated || user?.role !== "job_seeker") {
    setLocation("/login");
    return null;
  }

  if (jobLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Job Not Found</h1>
            <p className="text-gray-600 mb-4">The job you're trying to apply for doesn't exist.</p>
            <Button onClick={() => setLocation("/jobs")}>Browse Jobs</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show already applied message if user has already applied
  if (hasAlreadyApplied && job) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="w-5 h-5" />
              Application Already Submitted
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <AlertDescription>
                You have already submitted an application for <strong>{job.title}</strong> at <strong>{job.company}</strong>. 
                You can track your application status in your dashboard.
              </AlertDescription>
            </Alert>
            <div className="flex gap-4">
              <Button
                onClick={() => setLocation('/jobs')}
                variant="outline"
                className="flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Jobs
              </Button>
              <Button
                onClick={() => setLocation('/dashboard')}
                className="flex items-center gap-2"
              >
                View Dashboard
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const onSubmit = (data: ApplicationForm) => {
    applicationMutation.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Button 
            variant="ghost" 
            onClick={() => setLocation(`/jobs/${id}`)}
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Job Details
          </Button>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-gray-900 mb-2">
              Apply for Position
            </CardTitle>
            <p className="text-gray-600">
              {job.title} at {job.company}
            </p>
          </CardHeader>

          <CardContent className="p-8">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="firstName">First Name *</Label>
                  <Input
                    id="firstName"
                    {...form.register("firstName")}
                    className="mt-1"
                    placeholder="Enter your first name"
                  />
                  {form.formState.errors.firstName && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.firstName.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="lastName">Last Name *</Label>
                  <Input
                    id="lastName"
                    {...form.register("lastName")}
                    className="mt-1"
                    placeholder="Enter your last name"
                  />
                  {form.formState.errors.lastName && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.lastName.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    {...form.register("email")}
                    className="mt-1"
                    placeholder="Enter your email"
                  />
                  {form.formState.errors.email && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.email.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label htmlFor="phone">Phone *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    {...form.register("phone")}
                    className="mt-1"
                    placeholder="Enter your phone number"
                  />
                  {form.formState.errors.phone && (
                    <p className="text-sm text-red-600 mt-1">
                      {form.formState.errors.phone.message}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="coverLetter">Cover Letter</Label>
                <Textarea
                  id="coverLetter"
                  {...form.register("coverLetter")}
                  className="mt-1"
                  rows={6}
                  placeholder="Tell us why you're interested in this position and how your skills match our requirements..."
                />
                <p className="text-sm text-gray-500 mt-1">
                  Optional: Explain why you're the perfect fit for this role
                </p>
              </div>

              <div>
                <Label htmlFor="portfolioUrl">Portfolio/LinkedIn URL</Label>
                <Input
                  id="portfolioUrl"
                  type="url"
                  {...form.register("portfolioUrl")}
                  className="mt-1"
                  placeholder="https://..."
                />
                {form.formState.errors.portfolioUrl && (
                  <p className="text-sm text-red-600 mt-1">
                    {form.formState.errors.portfolioUrl.message}
                  </p>
                )}
                <p className="text-sm text-gray-500 mt-1">
                  Optional: Share your portfolio, LinkedIn profile, or personal website
                </p>
              </div>

              <div>
                <Label htmlFor="cv">CV/Resume *</Label>
                <div className="mt-1">
                  <div className="flex items-center justify-center w-full">
                    <label htmlFor="cv" className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 dark:hover:bg-bray-800 dark:bg-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:hover:border-gray-500 dark:hover:bg-gray-600">
                      <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        {cvPreview ? (
                          <>
                            <FileText className="w-8 h-8 mb-4 text-green-500" />
                            <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                              <span className="font-semibold">{cvPreview}</span>
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Click to change file</p>
                          </>
                        ) : (
                          <>
                            <Upload className="w-8 h-8 mb-4 text-gray-500" />
                            <p className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                              <span className="font-semibold">Click to upload</span> your CV/Resume
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">PDF or Word document (MAX. 5MB)</p>
                          </>
                        )}
                      </div>
                      <input
                        id="cv"
                        type="file"
                        className="hidden"
                        accept=".pdf,.doc,.docx"
                        onChange={handleCvUpload}
                      />
                    </label>
                  </div>
                </div>
                <p className="text-sm text-gray-500 mt-1">
                  Upload your CV or resume in PDF or Word format
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="agreeToTerms"
                  checked={form.watch("agreeToTerms")}
                  onCheckedChange={(checked) => form.setValue("agreeToTerms", !!checked)}
                />
                <Label htmlFor="agreeToTerms" className="text-sm">
                  I agree to the Terms of Service and Privacy Policy *
                </Label>
              </div>
              {form.formState.errors.agreeToTerms && (
                <p className="text-sm text-red-600">
                  {form.formState.errors.agreeToTerms.message}
                </p>
              )}

              {applicationMutation.error && (
                <Alert variant="destructive">
                  <AlertDescription>
                    {applicationMutation.error.message || "Failed to submit application"}
                  </AlertDescription>
                </Alert>
              )}

              <div className="flex space-x-4">
                <Button
                  type="submit"
                  className="flex-1 bg-primary text-white hover:bg-blue-700"
                  disabled={applicationMutation.isPending}
                >
                  <Send className="w-4 h-4 mr-2" />
                  {applicationMutation.isPending ? "Submitting..." : "Submit Application"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="px-6"
                  onClick={() => setLocation(`/jobs/${id}`)}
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
