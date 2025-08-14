import { Card, CardContent } from "@/components/ui/card";

interface LoadingSkeletonProps {
  type?: 'job-card' | 'job-list' | 'profile';
  count?: number;
}

export function LoadingSkeleton({ type = 'job-card', count = 6 }: LoadingSkeletonProps) {
  const renderJobCardSkeleton = () => (
    <Card className="animate-pulse">
      <CardContent className="p-6">
        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
        <div className="h-3 bg-gray-200 rounded w-1/2 mb-4"></div>
        <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
        <div className="h-3 bg-gray-200 rounded w-full mb-4"></div>
        <div className="h-8 bg-gray-200 rounded w-1/3"></div>
      </CardContent>
    </Card>
  );

  const renderJobListSkeleton = () => (
    <div className="animate-pulse border border-gray-200 rounded-lg p-6">
      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
      <div className="h-3 bg-gray-200 rounded w-1/2 mb-4"></div>
      <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
      <div className="h-8 bg-gray-200 rounded w-1/3"></div>
    </div>
  );

  const renderProfileSkeleton = () => (
    <div className="animate-pulse">
      <div className="h-8 bg-gray-200 rounded w-1/2 mb-4"></div>
      <div className="h-4 bg-gray-200 rounded w-full mb-2"></div>
      <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
      <div className="h-6 bg-gray-200 rounded w-1/4"></div>
    </div>
  );

  const renderSkeleton = () => {
    switch (type) {
      case 'job-card':
        return renderJobCardSkeleton();
      case 'job-list':
        return renderJobListSkeleton();
      case 'profile':
        return renderProfileSkeleton();
      default:
        return renderJobCardSkeleton();
    }
  };

  return (
    <>
      {[...Array(count)].map((_, i) => (
        <div key={i}>
          {renderSkeleton()}
        </div>
      ))}
    </>
  );
}