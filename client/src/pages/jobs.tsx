import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Job } from "@shared/schema";
import { JobGrid } from "@/components/job-grid";
import { JobFilters } from "@/components/job-filters";
import { useAuth } from "@/components/auth-provider";
import { apiRequest } from "@/lib/queryClient";

export default function Jobs() {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  
  // Initialize filters from URL parameters
  const getInitialFilters = () => {
    const params = new URLSearchParams(window.location.search);
    return {
      search: params.get('search') || "",
      location: params.get('location') || "All Cities",
      category: params.get('category') || "All Categories",
      salaryRange: params.get('salaryRange') || "Any Salary",
    };
  };
  
  const [filters, setFilters] = useState(getInitialFilters);
  const [sortBy, setSortBy] = useState("recent");
  
  // Update filters when URL changes
  useEffect(() => {
    const handlePopState = () => {
      setFilters(getInitialFilters());
    };
    
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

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
  const { data: userApplications } = useQuery<Array<{ jobId: number; [key: string]: any }>>({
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
            initialFilters={filters}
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
            
            <JobGrid
              jobs={sortedJobs}
              isLoading={isLoading}
              userApplications={userApplications as Array<{ jobId: number; [key: string]: any }>}
              bookmarkedJobIds={bookmarkedJobIds}
              onBookmark={(jobId) => bookmarkMutation.mutate(jobId)}
              showBookmark={isAuthenticated && user?.role === 'job_seeker'}
              emptyStateMessage="Try adjusting your search criteria to find more opportunities."
            />
          </div>
        </div>
      </div>
    </div>
  );
}
