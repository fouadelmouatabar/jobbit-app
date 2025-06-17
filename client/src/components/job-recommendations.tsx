import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { LoadingSkeleton } from "@/components/loading-skeleton";
import { EmptyState } from "@/components/empty-state";
import { 
  Lightbulb, 
  MapPin, 
  Building, 
  Clock, 
  TrendingUp,
  Star,
  ChevronRight,
  Eye
} from "lucide-react";
import { formatSalary, formatRelativeTime } from "@/lib/constants";

interface JobMatch {
  job: {
    id: number;
    title: string;
    company: string;
    location: string;
    type: string;
    workArrangement: string;
    averageSalary: number | null;
    category: string;
    skills: string[];
    createdAt: string;
    isActive: boolean;
  };
  score: number;
  reasons: string[];
}

export function JobRecommendations() {
  const [showAll, setShowAll] = useState(false);

  const { data: recommendations = [], isLoading } = useQuery<JobMatch[]>({
    queryKey: ["/api/jobs/recommendations"],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const getScoreColor = (score: number) => {
    if (score >= 0.8) return "text-green-600 bg-green-100";
    if (score >= 0.6) return "text-blue-600 bg-blue-100";
    if (score >= 0.4) return "text-orange-600 bg-orange-100";
    return "text-gray-600 bg-gray-100";
  };

  const getScoreLabel = (score: number) => {
    if (score >= 0.8) return "Excellent Match";
    if (score >= 0.6) return "Good Match";
    if (score >= 0.4) return "Fair Match";
    return "Basic Match";
  };

  const displayedRecommendations = showAll ? recommendations : recommendations.slice(0, 6);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Lightbulb className="w-5 h-5 mr-2 text-yellow-500" />
            Recommended Jobs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <LoadingSkeleton type="job-card" count={3} />
        </CardContent>
      </Card>
    );
  }

  if (recommendations.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Lightbulb className="w-5 h-5 mr-2 text-yellow-500" />
            Recommended Jobs
          </CardTitle>
        </CardHeader>
        <CardContent>
          <EmptyState
            icon={TrendingUp}
            title="No recommendations yet"
            description="Complete your profile with skills and preferences to get personalized job recommendations."
          />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center">
            <Lightbulb className="w-5 h-5 mr-2 text-yellow-500" />
            Recommended Jobs
            <Badge variant="secondary" className="ml-2">
              {recommendations.length} matches
            </Badge>
          </CardTitle>
          {recommendations.length > 6 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAll(!showAll)}
            >
              {showAll ? "Show Less" : `View All (${recommendations.length})`}
              <ChevronRight className={`w-4 h-4 ml-1 transition-transform ${showAll ? 'rotate-90' : ''}`} />
            </Button>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {displayedRecommendations.map((match) => (
            <div
              key={match.job.id}
              className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-sm transition-all"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <Link href={`/jobs/${match.job.id}`}>
                      <h4 className="text-lg font-semibold text-gray-900 hover:text-blue-600 cursor-pointer transition-colors">
                        {match.job.title}
                      </h4>
                    </Link>
                    <div className="flex items-center space-x-2">
                      <Badge className={`text-xs px-2 py-1 ${getScoreColor(match.score)}`}>
                        <Star className="w-3 h-3 mr-1" />
                        {Math.round(match.score * 100)}% match
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                    <span className="flex items-center">
                      <Building className="w-4 h-4 mr-1" />
                      {match.job.company}
                    </span>
                    <span className="flex items-center">
                      <MapPin className="w-4 h-4 mr-1" />
                      {match.job.location}
                    </span>
                    <Badge variant="outline" className="text-xs">
                      {match.job.type}
                    </Badge>
                    {match.job.averageSalary && (
                      <span className="font-medium text-green-600">
                        {formatSalary(match.job.averageSalary)}
                      </span>
                    )}
                  </div>

                  {/* Match Reasons */}
                  <div className="mb-3">
                    <p className="text-sm font-medium text-gray-700 mb-1">
                      Why this job matches you:
                    </p>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {match.reasons.map((reason, index) => (
                        <li key={index} className="flex items-start">
                          <span className="text-blue-500 mr-2">•</span>
                          {reason}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Skills */}
                  {match.job.skills && match.job.skills.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                      {match.job.skills.slice(0, 4).map((skill) => (
                        <Badge
                          key={skill}
                          variant="outline"
                          className="text-xs px-2 py-1 bg-blue-50 text-blue-700 border-blue-200"
                        >
                          {skill}
                        </Badge>
                      ))}
                      {match.job.skills.length > 4 && (
                        <Badge variant="outline" className="text-xs px-2 py-1">
                          +{match.job.skills.length - 4} more
                        </Badge>
                      )}
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <div className="flex items-center text-xs text-gray-500">
                      <Clock className="w-3 h-3 mr-1" />
                      Posted {formatRelativeTime(match.job.createdAt)}
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <Link href={`/jobs/${match.job.id}`}>
                        <Button variant="outline" size="sm">
                          <Eye className="w-4 h-4 mr-1" />
                          View Details
                        </Button>
                      </Link>
                      <Link href={`/jobs/${match.job.id}/apply`}>
                        <Button size="sm" className="bg-primary text-white hover:bg-blue-700">
                          Apply Now
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {recommendations.length > 0 && (
          <div className="mt-6 text-center">
            <Link href="/jobs">
              <Button variant="outline">
                Browse All Jobs
                <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}