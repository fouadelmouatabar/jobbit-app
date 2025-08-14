import { JobCard } from "@/components/job-card";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import { EmptyState } from "@/components/empty-state";
import { Building } from "lucide-react";
import { Job } from "@shared/schema";

interface JobGridProps {
  jobs: Job[];
  isLoading: boolean;
  userApplications?: Array<{ jobId: number; [key: string]: any }>;
  bookmarkedJobIds?: number[];
  onBookmark?: (jobId: number) => void;
  showBookmark?: boolean;
  emptyStateMessage?: string;
  showEmptyAction?: boolean;
}

export function JobGrid({ 
  jobs, 
  isLoading, 
  userApplications = [], 
  bookmarkedJobIds = [], 
  onBookmark,
  showBookmark = true,
  emptyStateMessage = "No jobs available at the moment.",
  showEmptyAction = true
}: JobGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <LoadingSkeleton type="job-card" count={6} />
      </div>
    );
  }

  if (jobs.length === 0) {
    return (
      <EmptyState
        icon={Building}
        title="No jobs found"
        description={emptyStateMessage}
        actionText={showEmptyAction ? "Browse All Jobs" : undefined}
        actionHref={showEmptyAction ? "/jobs" : undefined}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {jobs.map((job) => {
        const hasApplied = userApplications.some((app: any) => app.jobId === job.id);
        
        return (
          <JobCard 
            key={job.id} 
            job={job} 
            onBookmark={showBookmark ? onBookmark : undefined}
            isBookmarked={bookmarkedJobIds.includes(job.id)}
            hasApplied={hasApplied}
          />
        );
      })}
    </div>
  );
}