import { Link } from "wouter";
import { Job } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Clock, Bookmark, Building, Laptop } from "lucide-react";
import { formatSalary, formatRelativeTime } from "@/lib/constants";

interface JobCardProps {
  job: Job;
  onBookmark?: (jobId: number) => void;
  isBookmarked?: boolean;
}

export function JobCard({ job, onBookmark, isBookmarked = false }: JobCardProps) {
  const handleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onBookmark?.(job.id);
  };

  const getCompanyIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case "technology":
        return <Laptop className="text-white text-xl" />;
      case "marketing":
        return <Building className="text-white text-xl" />;
      default:
        return <Building className="text-white text-xl" />;
    }
  };

  const getIconColor = (category: string) => {
    switch (category.toLowerCase()) {
      case "technology":
        return "from-blue-500 to-purple-600";
      case "marketing":
        return "from-pink-500 to-orange-500";
      case "finance":
        return "from-green-500 to-teal-600";
      default:
        return "from-gray-500 to-gray-600";
    }
  };

  return (
    <Card className="bg-white rounded-xl shadow-lg border border-gray-200 card-hover">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className={`w-12 h-12 bg-gradient-to-br ${getIconColor(job.category)} rounded-lg flex items-center justify-center`}>
              {getCompanyIcon(job.category)}
            </div>
            <div>
              <h3 className="font-semibold text-lg text-gray-900">{job.title}</h3>
              <p className="text-gray-600">{job.company}</p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBookmark}
            className={`text-gray-400 hover:text-moroccan-red transition-colors ${
              isBookmarked ? "text-moroccan-red" : ""
            }`}
          >
            <Bookmark className={`w-5 h-5 ${isBookmarked ? "fill-current" : ""}`} />
          </Button>
        </div>

        <div className="flex items-center space-x-4 text-sm text-gray-600 mb-4">
          <span className="flex items-center">
            <MapPin className="w-4 h-4 mr-1" />
            {job.location}
          </span>
          <span className="flex items-center">
            <Clock className="w-4 h-4 mr-1" />
            {job.type}
          </span>
        </div>

        <p className="text-gray-700 mb-4 line-clamp-2">{job.description}</p>

        <div className="flex items-center justify-between mb-4">
          <div className="text-lg font-semibold moroccan-red">
            {formatSalary(job.averageSalary)}
          </div>
          <div className="flex items-center space-x-2">
            {onBookmark && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleBookmark}
                className="p-2"
              >
                <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current text-yellow-500' : ''}`} />
              </Button>
            )}
            <Link href={`/jobs/${job.id}`}>
              <Button className="bg-primary text-white hover:bg-blue-700">
                Apply Now
              </Button>
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-3">
          {job.skills?.slice(0, 3).map((skill) => (
            <Badge
              key={skill}
              variant="secondary"
              className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
            >
              {skill}
            </Badge>
          ))}
          {job.skills && job.skills.length > 3 && (
            <Badge
              variant="secondary"
              className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full"
            >
              +{job.skills.length - 3} more
            </Badge>
          )}
        </div>

        <div className="text-xs text-gray-500">
          Posted {formatRelativeTime(job.createdAt!)}
        </div>
      </CardContent>
    </Card>
  );
}
