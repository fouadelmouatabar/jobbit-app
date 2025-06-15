import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/components/auth-provider";
import { Link, useLocation } from "wouter";
import { Application, Job } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Send, 
  Eye, 
  Heart, 
  MapPin, 
  Mail, 
  Briefcase, 
  UserPen,
  Clock,
  CheckCircle,
  XCircle
} from "lucide-react";
import { formatRelativeTime } from "@/lib/constants";

interface ApplicationWithJob extends Application {
  job?: Job;
}

export default function JobSeekerDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect if not authenticated or not a job seeker
  if (!user || user.role !== "job_seeker") {
    setLocation("/login");
    return null;
  }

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

  const { data: applications = [], isLoading: applicationsLoading } = useQuery<Application[]>({
    queryKey: ["/api/applications/user"],
  });

  // Fetch user bookmarks
  const { data: bookmarkedJobIds = [] } = useQuery<number[]>({
    queryKey: ["/api/bookmarks"],
  });

  // Fetch bookmarked jobs
  const { data: bookmarkedJobs = [], isLoading: bookmarksLoading } = useQuery<Job[]>({
    queryKey: ["/api/bookmarks/jobs", bookmarkedJobIds],
    queryFn: async () => {
      if (!bookmarkedJobIds.length) return [];
      
      const jobs = await Promise.all(
        bookmarkedJobIds.map(async (jobId) => {
          try {
            const response = await fetch(`/api/jobs/${jobId}`);
            if (response.ok) {
              return response.json();
            }
            return null;
          } catch (error) {
            return null;
          }
        })
      );
      
      return jobs.filter(job => job !== null);
    },
    enabled: bookmarkedJobIds.length > 0,
  });

  // Fetch job details for applications
  const applicationsWithJobs = useQuery<ApplicationWithJob[]>({
    queryKey: ["/api/applications/user/jobs", applications],
    queryFn: async () => {
      if (!applications.length) return [];
      
      const applicationsWithJobs = await Promise.all(
        applications.map(async (app) => {
          try {
            const response = await fetch(`/api/jobs/${app.jobId}`);
            if (response.ok) {
              const job = await response.json();
              return { ...app, job };
            }
          } catch (error) {
            console.error("Failed to fetch job details:", error);
          }
          return app;
        })
      );
      return applicationsWithJobs;
    },
    enabled: applications.length > 0,
  });

  // Fetch saved jobs count
  const { data: savedJobIds = [] } = useQuery<number[]>({
    queryKey: ["/api/bookmarks"],
  });

  // Fetch saved jobs details
  const savedJobsQuery = useQuery<Job[]>({
    queryKey: ["/api/saved-jobs", savedJobIds],
    queryFn: async () => {
      if (!savedJobIds.length) return [];
      
      const savedJobs = await Promise.all(
        savedJobIds.map(async (jobId) => {
          try {
            const response = await fetch(`/api/jobs/${jobId}`);
            if (response.ok) {
              return await response.json();
            }
          } catch (error) {
            console.error("Failed to fetch saved job details:", error);
          }
          return null;
        })
      );
      return savedJobs.filter(job => job !== null);
    },
    enabled: savedJobIds.length > 0,
  });

  const getInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase();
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

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "Under Review";
      case "reviewed":
        return "Reviewed";
      case "accepted":
        return "Accepted";
      case "rejected":
        return "Rejected";
      default:
        return status;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            Welcome back, {user.firstName}!
          </h1>
          <p className="text-gray-600">Track your applications and discover new opportunities</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Summary */}
          <div className="lg:col-span-1">
            <Card className="shadow-lg border">
              <CardContent className="p-6 relative">
                <Link href="/profile">
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="absolute top-4 right-4 h-8 w-8 p-0 hover:bg-gray-100"
                  >
                    <UserPen className="w-4 h-4" />
                  </Button>
                </Link>
                <div className="text-center mb-6">
                  <Avatar className="w-20 h-20 mx-auto mb-4">
                    <AvatarFallback className="bg-primary text-white text-2xl">
                      {getInitials(`${user.firstName} ${user.lastName}`)}
                    </AvatarFallback>
                  </Avatar>
                  <h3 className="text-xl font-semibold text-gray-900">{`${user.firstName} ${user.lastName}`}</h3>
                  <p className="text-gray-600">{user.bio || "Job Seeker"}</p>
                </div>
                
                <div className="space-y-4">
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="w-4 h-4 mr-3 text-gray-400" />
                    <span>{user.location || "Location not specified"}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Mail className="w-4 h-4 mr-3 text-gray-400" />
                    <span>{user.email}</span>
                  </div>
                  <div className="flex items-center text-sm text-gray-600">
                    <Briefcase className="w-4 h-4 mr-3 text-gray-400" />
                    <span>{user.experience || "Experience not specified"}</span>
                  </div>
                </div>
                
                {user.skills && user.skills.length > 0 && (
                  <div className="mt-6">
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">Top Skills</h4>
                    <div className="flex flex-wrap gap-2">
                      {user.skills.slice(0, 6).map((skill) => (
                        <Badge key={skill} variant="secondary" className="bg-blue-100 text-blue-800 text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Dashboard Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card className="bg-blue-50">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-3 bg-blue-100 rounded-full">
                      <Send className="w-6 h-6 text-blue-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm text-gray-600">Applications</p>
                      <p className="text-2xl font-bold text-blue-600">{applications.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-green-50">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-3 bg-green-100 rounded-full">
                      <Heart className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm text-gray-600">Saved Jobs</p>
                      <p className="text-2xl font-bold text-green-600">{bookmarkedJobs.length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-purple-50">
                <CardContent className="p-6">
                  <div className="flex items-center">
                    <div className="p-3 bg-purple-100 rounded-full">
                      <CheckCircle className="w-6 h-6 text-purple-600" />
                    </div>
                    <div className="ml-4">
                      <p className="text-sm text-gray-600">Accepted</p>
                      <p className="text-2xl font-bold text-purple-600">{applications.filter(app => app.status === "accepted").length}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Applications */}
            <Card className="shadow-lg border">
              <CardHeader>
                <CardTitle className="text-lg font-semibold">Recent Applications</CardTitle>
              </CardHeader>
              <CardContent>
                {applicationsLoading || applicationsWithJobs.isLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse p-4 bg-gray-50 rounded-lg">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : applicationsWithJobs.data && applicationsWithJobs.data.length > 0 ? (
                  <div className="space-y-4">
                    {applicationsWithJobs.data.map((application) => (
                      <div key={application.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-4">
                          <Avatar className="w-10 h-10">
                            <AvatarFallback className={`${getAvatarColor(application.job?.company || "Unknown")} text-white font-semibold text-sm`}>
                              {getCompanyInitials(application.job?.company || "UK")}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            {application.job ? (
                              <Link href={`/jobs/${application.job.id}`}>
                                <h4 className="font-semibold text-gray-900 hover:text-blue-600 cursor-pointer transition-colors">
                                  {application.job.title}
                                </h4>
                              </Link>
                            ) : (
                              <h4 className="font-semibold text-gray-900">
                                Job Title Not Available
                              </h4>
                            )}
                            <p className="text-sm text-gray-600">
                              {application.job?.company || "Company Not Available"}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge className={getStatusColor(application.status || "pending")}>
                            {getStatusText(application.status || "pending")}
                          </Badge>
                          <p className="text-sm text-gray-500 mt-1">
                            {application.createdAt ? formatRelativeTime(application.createdAt) : "Unknown"}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Send className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No applications yet</h3>
                    <p className="text-gray-600 mb-4">Start applying to jobs to see them here.</p>
                    <Link href="/jobs">
                      <Button className="bg-primary text-white hover:bg-blue-700">
                        Browse Jobs
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Saved Jobs Section */}
            <Card className="shadow-lg border">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center">
                  <Heart className="w-5 h-5 mr-2" />
                  Saved Jobs
                </CardTitle>
              </CardHeader>
              <CardContent>
                {savedJobsQuery.isLoading ? (
                  <div className="space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="animate-pulse p-4 bg-gray-50 rounded-lg">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : savedJobsQuery.data && savedJobsQuery.data.length > 0 ? (
                  <div className="space-y-4">
                    {savedJobsQuery.data.map((job) => (
                      <div key={job.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                        <div className="flex items-center space-x-4">
                          <Avatar className="w-10 h-10">
                            <AvatarFallback className={`${getAvatarColor(job.company)} text-white font-semibold text-sm`}>
                              {getCompanyInitials(job.company)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <Link href={`/jobs/${job.id}`}>
                              <h4 className="font-semibold text-gray-900 hover:text-blue-600 cursor-pointer transition-colors">
                                {job.title}
                              </h4>
                            </Link>
                            <p className="text-sm text-gray-600">
                              {job.company} • {job.location}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Link href={`/jobs/${job.id}`}>
                            <Button variant="outline" size="sm">
                              View Job
                            </Button>
                          </Link>
                          <p className="text-sm text-gray-500 mt-1">
                            {job.createdAt ? formatRelativeTime(job.createdAt) : "Unknown"}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <Heart className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No saved jobs yet</h3>
                    <p className="text-gray-600 mb-4">Start saving jobs you're interested in to see them here.</p>
                    <Link href="/jobs">
                      <Button className="bg-primary text-white hover:bg-blue-700">
                        Browse Jobs
                      </Button>
                    </Link>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Accepted Applications */}
            <Card className="shadow-lg border">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-green-600">Accepted Applications</CardTitle>
              </CardHeader>
              <CardContent>
                {applicationsLoading || applicationsWithJobs.isLoading ? (
                  <div className="space-y-4">
                    {[...Array(2)].map((_, i) => (
                      <div key={i} className="animate-pulse p-4 bg-gray-50 rounded-lg">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : applicationsWithJobs.data && applicationsWithJobs.data.filter(app => app.status === "accepted").length > 0 ? (
                  <div className="space-y-4">
                    {applicationsWithJobs.data.filter(app => app.status === "accepted").map((application) => (
                      <div key={application.id} className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
                        <div className="flex items-center space-x-4">
                          <Avatar className="w-10 h-10">
                            <AvatarFallback className={`${getAvatarColor(application.job?.company || "Unknown")} text-white font-semibold text-sm`}>
                              {getCompanyInitials(application.job?.company || "UK")}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            {application.job ? (
                              <Link href={`/jobs/${application.job.id}`}>
                                <h4 className="font-semibold text-gray-900 hover:text-blue-600 cursor-pointer transition-colors">
                                  {application.job.title}
                                </h4>
                              </Link>
                            ) : (
                              <h4 className="font-semibold text-gray-900">
                                Job Title Not Available
                              </h4>
                            )}
                            <p className="text-sm text-gray-600">
                              {application.job?.company || "Company Not Available"}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge className="bg-green-100 text-green-800">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Accepted
                          </Badge>
                          <p className="text-sm text-gray-500 mt-1">
                            {application.createdAt ? formatRelativeTime(application.createdAt) : "Unknown"}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <CheckCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No accepted applications yet</h3>
                    <p className="text-gray-600">Your accepted job applications will appear here.</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Rejected Applications */}
            <Card className="shadow-lg border">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-red-600">Rejected Applications</CardTitle>
              </CardHeader>
              <CardContent>
                {applicationsLoading || applicationsWithJobs.isLoading ? (
                  <div className="space-y-4">
                    {[...Array(2)].map((_, i) => (
                      <div key={i} className="animate-pulse p-4 bg-gray-50 rounded-lg">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : applicationsWithJobs.data && applicationsWithJobs.data.filter(app => app.status === "rejected").length > 0 ? (
                  <div className="space-y-4">
                    {applicationsWithJobs.data.filter(app => app.status === "rejected").map((application) => (
                      <div key={application.id} className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-200">
                        <div className="flex items-center space-x-4">
                          <Avatar className="w-10 h-10">
                            <AvatarFallback className={`${getAvatarColor(application.job?.company || "Unknown")} text-white font-semibold text-sm`}>
                              {getCompanyInitials(application.job?.company || "UK")}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            {application.job ? (
                              <Link href={`/jobs/${application.job.id}`}>
                                <h4 className="font-semibold text-gray-900 hover:text-blue-600 cursor-pointer transition-colors">
                                  {application.job.title}
                                </h4>
                              </Link>
                            ) : (
                              <h4 className="font-semibold text-gray-900">
                                Job Title Not Available
                              </h4>
                            )}
                            <p className="text-sm text-gray-600">
                              {application.job?.company || "Company Not Available"}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge className="bg-red-100 text-red-800">
                            <XCircle className="w-3 h-3 mr-1" />
                            Rejected
                          </Badge>
                          <p className="text-sm text-gray-500 mt-1">
                            {application.createdAt ? formatRelativeTime(application.createdAt) : "Unknown"}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <XCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No rejected applications</h3>
                    <p className="text-gray-600">Your rejected job applications will appear here.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
