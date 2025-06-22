import { Link, useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Job } from "@shared/schema";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  MapPin, 
  Clock, 
  Building, 
  DollarSign, 
  Calendar,
  Users,
  CheckCircle,
  ArrowLeft,
  Bookmark,
  Monitor
} from "lucide-react";
import { formatRelativeTime, formatCurrency } from "@/lib/utils";
import { WORK_ARRANGEMENTS } from "@/lib/constants";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function JobDetails() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { data: job, isLoading } = useQuery<Job>({
    queryKey: [`/api/jobs/${id}`],
    enabled: !!id,
  });

  // Fetch user bookmarks
  const { data: bookmarkedJobIds = [] } = useQuery<number[]>({
    queryKey: ["/api/bookmarks"],
    enabled: isAuthenticated,
  });

  // Fetch user applications
  const { data: userApplications } = useQuery({
    queryKey: ['/api/applications/user'],
    enabled: isAuthenticated && user?.role === 'job_seeker',
  });

  const isBookmarked = bookmarkedJobIds.includes(parseInt(id || "0"));
  const hasAlreadyApplied = userApplications && Array.isArray(userApplications) ? 
    userApplications.some((app: any) => app.jobId === parseInt(id!)) : false;

  // Bookmark mutation
  const bookmarkMutation = useMutation({
    mutationFn: async (jobId: number) => {
      const response = await apiRequest("POST", "/api/bookmarks", { jobId });
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookmarks"] });
      toast({
        title: data.bookmarked ? "Job Saved" : "Job Unsaved",
        description: data.bookmarked ? "Job has been saved to your bookmarks" : "Job has been removed from your bookmarks",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update bookmark. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleBookmark = () => {
    if (!isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please login to save jobs",
        variant: "destructive",
      });
      return;
    }
    bookmarkMutation.mutate(parseInt(id || "0"));
  };

  const getCompanyInitials = (companyName: string) => {
    return companyName
      .split(' ')
      .map(word => word.charAt(0).toUpperCase())
      .slice(0, 2)
      .join('');
  };

  const getAvatarColor = (companyName: string) => {
    const colors = [
      'bg-blue-500',
      'bg-green-500', 
      'bg-purple-500',
      'bg-orange-500',
      'bg-pink-500',
      'bg-indigo-500',
      'bg-teal-500',
      'bg-red-500'
    ];
    
    let hash = 0;
    for (let i = 0; i < companyName.length; i++) {
      hash = companyName.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  const getWorkArrangementLabel = (workArrangement: string) => {
    const arrangement = WORK_ARRANGEMENTS.find(arr => arr.value === workArrangement);
    return arrangement?.label || workArrangement;
  };

  if (isLoading) {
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
            <p className="text-gray-600 mb-4">The job you're looking for doesn't exist.</p>
            <Link href="/jobs">
              <Button>Browse Jobs</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const canApply = isAuthenticated && user?.role === "job_seeker";
  const canEmployerApply = isAuthenticated && user?.role === "employer";
  const isJobOwner = isAuthenticated && user?.id === job.employerId;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Link href={isJobOwner ? "/employer/dashboard" : "/jobs"}>
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              {isJobOwner ? "Back to Dashboard" : "Back to Jobs"}
            </Button>
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl font-bold text-gray-900 mb-2">
                      {job.title}
                    </CardTitle>
                    <div className="flex items-center space-x-4 text-gray-600 mb-4">
                      <span className="flex items-center">
                        <Building className="w-4 h-4 mr-1" />
                        {canApply && job.employerId ? (
                          <Link href={`/profile/${job.employerId}`} className="hover:text-blue-600 hover:underline">
                            {job.company}
                          </Link>
                        ) : (
                          job.company
                        )}
                      </span>
                      <span className="flex items-center">
                        <MapPin className="w-4 h-4 mr-1" />
                        {job.location}
                      </span>
                      <span className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        {job.type}
                      </span>
                    </div>
                    <div className="flex items-center space-x-4 mb-4">
                      <span className="text-2xl font-bold moroccan-red">
                        {formatCurrency(job.averageSalary)}
                      </span>
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        {job.isActive ? "Active" : "Closed"}
                      </Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Job Description</h3>
                  <div className="prose max-w-none">
                    <p className="text-gray-700 whitespace-pre-wrap">{job.description}</p>
                  </div>
                </div>

                {job.requirements && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Requirements</h3>
                      <div className="prose max-w-none">
                        <p className="text-gray-700 whitespace-pre-wrap">{job.requirements}</p>
                      </div>
                    </div>
                  </>
                )}

                {job.benefits && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">Benefits</h3>
                      <div className="prose max-w-none">
                        <p className="text-gray-700 whitespace-pre-wrap">{job.benefits}</p>
                      </div>
                    </div>
                  </>
                )}

                <Separator />

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Job Details</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center">
                      <Calendar className="w-5 h-5 text-gray-400 mr-3" />
                      <div>
                        <p className="text-sm text-gray-600">Posted</p>
                        <p className="font-medium">{formatRelativeTime(job.createdAt!)}</p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <Users className="w-5 h-5 text-gray-400 mr-3" />
                      <div>
                        <p className="text-sm text-gray-600">Job Type</p>
                        <p className="font-medium">{job.type}</p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <Monitor className="w-5 h-5 text-gray-400 mr-3" />
                      <div>
                        <p className="text-sm text-gray-600">Work Arrangement</p>
                        <p className="font-medium">{getWorkArrangementLabel(job.workArrangement || "on-site")}</p>
                      </div>
                    </div>
                    <div className="flex items-center">
                      <Building className="w-5 h-5 text-gray-400 mr-3" />
                      <div>
                        <p className="text-sm text-gray-600">Category</p>
                        <p className="font-medium">{job.category}</p>
                      </div>
                    </div>

                  </div>
                </div>

                <Separator />

                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Tags</h3>
                  <div className="flex flex-wrap gap-2">
                    {job.skills?.map((skill) => (
                      <Badge
                        key={skill}
                        variant="outline"
                        className="px-3 py-1 bg-blue-50 text-blue-700 border-blue-200"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {isJobOwner && (
              <Card>
                <CardHeader>
                  <CardTitle>Manage Job</CardTitle>
                </CardHeader>
                <CardContent>
                  <Button 
                    className="w-full mb-3"
                    onClick={() => setLocation(`/post-job/${job?.id}`)}
                  >
                    Edit Job
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => setLocation(`/employer/jobs/${job?.id}/applications`)}
                  >
                    View Applications
                  </Button>
                </CardContent>
              </Card>
            )}
            
            {!isJobOwner && (
              <Card>
                <CardHeader>
                  <CardTitle>
                    {isAuthenticated && user?.role === "employer" ? "Apply for this Job" : "Apply for this Job"}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {hasAlreadyApplied ? (
                    <>
                      <p className="text-sm text-gray-600">
                        You have already applied to this job.
                      </p>
                      <div className="space-y-2">
                        <Button disabled className="w-full bg-green-100 text-green-800 border-green-200">
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Application Submitted
                        </Button>
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={handleBookmark}
                          disabled={bookmarkMutation.isPending}
                        >
                          <Bookmark className={`w-4 h-4 mr-2 ${isBookmarked ? 'fill-current text-gray-800' : ''}`} />
                          {bookmarkMutation.isPending 
                            ? "Saving..." 
                            : isBookmarked 
                              ? "Saved" 
                              : "Save Job"
                          }
                        </Button>
                      </div>
                    </>
                  ) : canApply ? (
                    <>
                      <p className="text-sm text-gray-600">
                        Ready to take the next step in your career?
                      </p>
                      <div className="space-y-2">
                        <Link href={`/jobs/${job.id}/apply`}>
                          <Button className="w-full bg-primary text-white hover:bg-blue-700">
                            Apply Now
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={handleBookmark}
                          disabled={bookmarkMutation.isPending}
                        >
                          <Bookmark className={`w-4 h-4 mr-2 ${isBookmarked ? 'fill-current text-gray-800' : ''}`} />
                          {bookmarkMutation.isPending 
                            ? "Saving..." 
                            : isBookmarked 
                              ? "Saved" 
                              : "Save Job"
                          }
                        </Button>
                      </div>
                    </>
                  ) : canEmployerApply ? (
                    <>
                      <p className="text-sm text-gray-600">
                        Interested in this job posting? You can apply as well.
                      </p>
                      <div className="space-y-2">
                        <Link href={`/jobs/${job.id}/apply`}>
                          <Button className="w-full bg-primary text-white hover:bg-blue-700">
                            Apply Now
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={handleBookmark}
                          disabled={bookmarkMutation.isPending}
                        >
                          <Bookmark className={`w-4 h-4 mr-2 ${isBookmarked ? 'fill-current text-gray-800' : ''}`} />
                          {bookmarkMutation.isPending 
                            ? "Saving..." 
                            : isBookmarked 
                              ? "Saved" 
                              : "Save Job"
                          }
                        </Button>
                      </div>
                    </>
                  ) : !isAuthenticated ? (
                    <>
                      <p className="text-sm text-gray-600">
                        Please sign in to apply for this job.
                      </p>
                      <div className="space-y-2">
                        <Link href="/login">
                          <Button className="w-full bg-primary text-white hover:bg-blue-700">
                            Sign In to Apply
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          className="w-full"
                          onClick={handleBookmark}
                        >
                          <Bookmark className="w-4 h-4 mr-2" />
                          Save Job
                        </Button>
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="text-sm text-gray-600">
                        Please sign in to apply for this job.
                      </p>
                      <div className="space-y-2">
                        <Button disabled className="w-full">
                          Cannot Apply
                        </Button>
                        {isAuthenticated && (
                          <Button
                            variant="outline"
                            className="w-full"
                            onClick={handleBookmark}
                            disabled={bookmarkMutation.isPending}
                          >
                            <Bookmark className={`w-4 h-4 mr-2 ${isBookmarked ? 'fill-current text-gray-800' : ''}`} />
                            {bookmarkMutation.isPending 
                              ? "Saving..." 
                              : isBookmarked 
                                ? "Saved" 
                                : "Save Job"
                            }
                          </Button>
                        )}
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Company Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-4">
                  <Avatar className="w-16 h-16">
                    <AvatarImage src={job.employerAvatar} alt={job.company} />
                    <AvatarFallback className={`${getAvatarColor(job.company)} text-white font-semibold text-lg`}>
                      {getCompanyInitials(job.company)}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    {canApply && job.employerId ? (
                      <Link href={`/company/${job.employerId}`}>
                        <h4 className="font-medium text-gray-900 text-lg hover:text-blue-600 hover:underline cursor-pointer transition-colors">
                          {job.company}
                        </h4>
                      </Link>
                    ) : (
                      <h4 className="font-medium text-gray-900 text-lg">{job.company}</h4>
                    )}
                    <p className="text-sm text-gray-600 mt-1">
                      {job.location}
                    </p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center text-sm">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>Verified Company</span>
                  </div>
                  <div className="flex items-center text-sm">
                    <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                    <span>Active Hiring</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
