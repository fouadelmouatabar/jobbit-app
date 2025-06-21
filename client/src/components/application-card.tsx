import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Building2, DollarSign, User } from "lucide-react";
import { formatRelativeTime, formatCurrency } from "@/lib/utils";
import { Link } from "wouter";

interface ApplicationCardProps {
  application: {
    id: number;
    status: string | null;
    createdAt: Date | string | null;
    job?: {
      id: number;
      title: string;
      location: string;
      type: string;
      workArrangement: string;
      averageSalary?: number | null;
      company?: string;
      employerId?: number;
    };
    firstName?: string;
    lastName?: string;
    email?: string;
    phone?: string;
    cvUrl?: string | null;
  };
  showJobInfo?: boolean;
  showApplicantInfo?: boolean;
  actions?: React.ReactNode;
  onViewProfile?: () => void;
}

export function ApplicationCard({ 
  application, 
  showJobInfo = false, 
  showApplicantInfo = false,
  actions,
  onViewProfile
}: ApplicationCardProps) {
  const getStatusColor = (status: string | null) => {
    switch (status) {
      case 'accepted': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'pending': 
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            {showJobInfo && application.job && (
              <div className="mb-3">
                <Link href={`/jobs/${application.job.id}`}>
                  <h3 className="font-semibold text-gray-900 hover:text-blue-600 cursor-pointer transition-colors">
                    {application.job.title}
                  </h3>
                </Link>
                <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                  <div className="flex items-center">
                    <Building2 className="w-4 h-4 mr-1" />
                    {application.job.company}
                  </div>
                  <div className="flex items-center">
                    <MapPin className="w-4 h-4 mr-1" />
                    {application.job.location}
                  </div>
                  <span className="text-gray-400">•</span>
                  <span>{application.job.type}</span>
                  <span className="text-gray-400">•</span>
                  <span>{application.job.workArrangement}</span>
                </div>
                {application.job.averageSalary && (
                  <div className="flex items-center mt-2">
                    <DollarSign className="w-4 h-4 mr-1 text-primary" />
                    <span className="font-medium text-primary text-sm">
                      {formatCurrency(application.job.averageSalary)}
                    </span>
                  </div>
                )}
              </div>
            )}

            {showApplicantInfo && (
              <div className="mb-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-gray-900">
                    {application.firstName} {application.lastName}
                  </h3>
                  {onViewProfile && (
                    <Button variant="ghost" size="sm" onClick={onViewProfile}>
                      <User className="w-4 h-4 mr-1" />
                      View Profile
                    </Button>
                  )}
                </div>
                <div className="text-sm text-gray-600 mt-1">
                  <div>{application.email}</div>
                  <div>{application.phone}</div>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Badge className={getStatusColor(application.status)}>
                  {application.status === 'pending' ? 'Under Review' : 
                   application.status === 'accepted' ? 'Accepted' : 
                   application.status === 'rejected' ? 'Rejected' : 'Pending'}
                </Badge>
                {application.createdAt && (
                  <div className="flex items-center text-sm text-gray-500">
                    <Calendar className="w-4 h-4 mr-1" />
                    Applied {formatDate(application.createdAt)}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {actions && (
          <div className="mt-4 pt-4 border-t border-gray-100">
            <div className="flex justify-start space-x-2">
              {actions}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}