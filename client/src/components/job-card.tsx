import { Link } from "wouter";
import { Job } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { MapPin, Clock, Bookmark, Monitor } from "lucide-react";
import { formatRelativeTime, formatCurrency } from "@/lib/utils";
import { WORK_ARRANGEMENTS } from "@/lib/constants";
import { useAuth } from "@/components/auth-provider";

interface JobCardProps {
  job: Job;
  onBookmark?: (jobId: number) => void;
  isBookmarked?: boolean;
  hasApplied?: boolean;
}

export function JobCard({ job, onBookmark, isBookmarked = false, hasApplied = false }: JobCardProps) {
  const { user } = useAuth();
  const canViewCompanyProfile = user?.role === "job_seeker";

  const handleBookmark = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    onBookmark?.(job.id);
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

  return (
    <Card className="bg-white rounded-xl shadow-lg border border-gray-200 card-hover">
      <CardContent className="p-6">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Avatar className="w-12 h-12">
              <AvatarImage src={job.employerAvatar} alt={job.company} />
              <AvatarFallback className={`${getAvatarColor(job.company)} text-white font-semibold`}>
                {getCompanyInitials(job.company)}
              </AvatarFallback>
            </Avatar>
            <div>
              <Link href={`/jobs/${job.id}`}>
                <h3 className="font-semibold text-lg text-gray-900 hover:text-blue-600 cursor-pointer transition-colors">
                  {job.title}
                </h3>
              </Link>
              {canViewCompanyProfile && job.employerId ? (
                <Link href={`/company/${job.employerId}`}>
                  <p className="text-gray-600 hover:text-blue-600 hover:underline cursor-pointer transition-colors">
                    {job.company}
                  </p>
                </Link>
              ) : (
                <p className="text-gray-600">{job.company}</p>
              )}
            </div>
          </div>
          {onBookmark && user?.role !== "employer" && (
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
          )}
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
          <span className="flex items-center">
            <Monitor className="w-4 h-4 mr-1" />
            {getWorkArrangementLabel(job.workArrangement || "on-site")}
          </span>
        </div>

        <p className="text-gray-700 mb-4 line-clamp-2">{job.description}</p>

        <div className="flex items-center justify-between mb-4">
          <div className="text-lg font-semibold moroccan-red">
            {formatCurrency(job.averageSalary)}
          </div>
          {user?.role === "employer" ? (
            <Link href={`/jobs/${job.id}`}>
              <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white">
                View Details
              </Button>
            </Link>
          ) : hasApplied ? (
            <Button size="sm" disabled className="bg-green-100 text-green-800 border-green-200">
              Applied
            </Button>
          ) : (
            <Link href={`/jobs/${job.id}`}>
              <Button size="sm" className="bg-primary text-white hover:bg-blue-700">
                Apply Now
              </Button>
            </Link>
          )}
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
