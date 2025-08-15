import { useState, useCallback, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/components/auth-provider";
import { Link, useLocation } from "wouter";
import { Job } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getAvatarFallback } from "@/lib/utils";
import { 
  ArrowLeft,
  Heart,
  Bookmark
} from "lucide-react";
import { formatRelativeTime } from "@/lib/utils";
import { WORK_ARRANGEMENTS } from "@/lib/constants";
import { useToast } from "@/hooks/use-toast";

const ITEMS_PER_LOAD = 6;

export default function AllSavedJobs() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [displayedJobs, setDisplayedJobs] = useState(ITEMS_PER_LOAD);
  const observerRef = useRef<HTMLDivElement>(null);

  const { toast } = useToast();

  // Redirect if not authenticated or not a job seeker
  if (!user || user.role !== "job_seeker") {
    setLocation("/login");
    return null;
  }

  const getWorkArrangementLabel = (workArrangement: string) => {
    const arrangement = WORK_ARRANGEMENTS.find(arr => arr.value === workArrangement);
    return arrangement?.label || workArrangement;
  };

  // Mutation for removing bookmark
  const removeBookmarkMutation = useMutation({
    mutationFn: async (jobId: number) => {
      return await apiRequest("POST", "/api/bookmarks", { jobId });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookmarks"] });
      toast({
        title: "Job removed",
        description: "Job has been removed from your saved jobs",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to remove job. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleRemoveBookmark = (jobId: number) => {
    removeBookmarkMutation.mutate(jobId);
  };

  // Fetch user bookmarks
  const { data: bookmarkedJobIds = [] } = useQuery<number[]>({
    queryKey: ["/api/bookmarks"],
  });

  // Fetch saved jobs
  const savedJobsQuery = useQuery<Job[]>({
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

  // Infinite scroll callback
  const loadMoreJobs = useCallback(() => {
    setDisplayedJobs(prev => Math.min(prev + ITEMS_PER_LOAD, savedJobsQuery.data?.length || 0));
  }, [savedJobsQuery.data?.length]);

  // Intersection Observer for infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && savedJobsQuery.data && displayedJobs < savedJobsQuery.data.length) {
          loadMoreJobs();
        }
      },
      { threshold: 0.1 }
    );

    if (observerRef.current && savedJobsQuery.data && displayedJobs < savedJobsQuery.data.length) {
      observer.observe(observerRef.current);
    }

    return () => observer.disconnect();
  }, [loadMoreJobs, displayedJobs, savedJobsQuery.data]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <Link href="/dashboard">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-gray-900">Saved Jobs</h1>
          <p className="text-gray-600">View all your saved jobs</p>
        </div>

        <Card className="shadow-lg border">
          <CardHeader>
            <CardTitle className="text-lg font-semibold flex items-center">
              <Heart className="w-5 h-5 mr-2" />
              All Saved Jobs
            </CardTitle>
          </CardHeader>
          <CardContent>
            {savedJobsQuery.isLoading ? (
              <div className="space-y-4">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="animate-pulse p-4 bg-gray-50 rounded-lg">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            ) : savedJobsQuery.data && savedJobsQuery.data.length > 0 ? (
              <div className="space-y-4">
                {savedJobsQuery.data.slice(0, displayedJobs).map((job) => (
                  <div key={job.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-4">
                      <Avatar className="w-10 h-10">
                        <AvatarImage src={job.employerAvatar || ""} alt={job.company} />
                        <AvatarFallback className={`${getAvatarFallback(job.company || "Company").className} font-semibold text-sm`}>
                          {getAvatarFallback(job.company || "Company").initials}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <Link href={`/jobs/${job.id}`}>
                          <h4 className="font-semibold text-gray-900 hover:text-blue-600 cursor-pointer transition-colors">
                            {job.title}
                          </h4>
                        </Link>
                        <p className="text-sm text-gray-600">
                          {job.company}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {job.location} • {job.type} • {getWorkArrangementLabel(job.workArrangement)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleRemoveBookmark(job.id)}
                        className="text-black hover:bg-gray-100 p-2"
                      >
                        <Bookmark className="w-4 h-4 fill-current" />
                      </Button>
                      <p className="text-sm text-gray-500 mt-1">
                        {job.createdAt ? formatRelativeTime(job.createdAt) : "Unknown"}
                      </p>
                    </div>
                  </div>
                ))}
                
                {/* Show More Button */}
                {savedJobsQuery.data && displayedJobs < savedJobsQuery.data.length && (
                  <div className="text-center pt-4">
                    <Button 
                      variant="outline" 
                      onClick={loadMoreJobs}
                      className="w-full"
                    >
                      Show More ({savedJobsQuery.data.length - displayedJobs} remaining)
                    </Button>
                  </div>
                )}
                
                {/* Intersection Observer Target */}
                <div ref={observerRef} className="h-4" />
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
      </div>
    </div>
  );
}