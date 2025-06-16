import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Job } from "@shared/schema";
import { JobCard } from "@/components/job-card";
import { JobFilters } from "@/components/job-filters";
import { Card, CardContent } from "@/components/ui/card";
import { Building } from "lucide-react";
import { useAuth } from "@/components/auth-provider";
import { apiRequest } from "@/lib/queryClient";

export default function Jobs() {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({
    search: "",
    location: "All Cities",
    category: "All Categories",
    salaryRange: "Any Salary",
  });
  const [sortBy, setSortBy] = useState("recent");

  const { data: jobs = [], isLoading } = useQuery<Job[]>({
    queryKey: ["/api/jobs", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (filters.search) params.append("search", filters.search);
      if (filters.location !== "All Cities") params.append("location", filters.location);
      if (filters.category !== "All Categories") params.append("category", filters.category);
      if (filters.salaryRange !== "Any Salary") params.append("salaryRange", filters.salaryRange);
      
      const response = await fetch(`/api/jobs?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch jobs");
      return response.json();
    },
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

  // Bookmark mutation
  const bookmarkMutation = useMutation({
    mutationFn: async (jobId: number) => {
      const response = await apiRequest("POST", "/api/bookmarks", { jobId });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/bookmarks"] });
    },
  });

  const sortedJobs = [...jobs].sort((a, b) => {
    switch (sortBy) {
      case "salary-high":
        return (b.averageSalary || 0) - (a.averageSalary || 0);
      case "salary-low":
        return (a.averageSalary || 0) - (b.averageSalary || 0);
      case "relevance":
        // Simple relevance based on title match
        if (filters.search) {
          const aRelevance = a.title.toLowerCase().includes(filters.search.toLowerCase()) ? 1 : 0;
          const bRelevance = b.title.toLowerCase().includes(filters.search.toLowerCase()) ? 1 : 0;
          return bRelevance - aRelevance;
        }
        return 0;
      case "recent":
      default:
        return new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime();
    }
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          {isAuthenticated && user?.role === "employer" ? (
            <>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Browse Job Market</h1>
              <p className="text-gray-600">
                Explore {jobs.length} job postings from other companies in Morocco
              </p>
            </>
          ) : (
            <>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Find Your Perfect Job</h1>
              <p className="text-gray-600">
                Discover {jobs.length} job opportunities in Morocco
              </p>
            </>
          )}
        </div>
        
        <div className="space-y-8">
          <JobFilters
            onFiltersChange={setFilters}
            onSort={setSortBy}
          />
          
          <div className="bg-white rounded-xl shadow-lg border p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                {isAuthenticated && user?.role === "employer" 
                  ? `${sortedJobs.length} Job Posting${sortedJobs.length !== 1 ? "s" : ""} in Market`
                  : `${sortedJobs.length} Job${sortedJobs.length !== 1 ? "s" : ""} Found`
                }
              </h2>
            </div>
            
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-1/2 mb-4"></div>
                      <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded w-full mb-4"></div>
                      <div className="h-8 bg-gray-200 rounded w-1/3"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : sortedJobs.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {sortedJobs.map((job) => {
                  const hasApplied = userApplications && Array.isArray(userApplications) ? 
                    userApplications.some((app: any) => app.jobId === job.id) : false;
                  
                  return (
                    <JobCard 
                      key={job.id} 
                      job={job} 
                      onBookmark={(jobId) => bookmarkMutation.mutate(jobId)}
                      isBookmarked={bookmarkedJobIds.includes(job.id)}
                      hasApplied={hasApplied}
                    />
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-12">
                <Building className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No jobs found</h3>
                <p className="text-gray-600">
                  Try adjusting your search criteria to find more opportunities.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
