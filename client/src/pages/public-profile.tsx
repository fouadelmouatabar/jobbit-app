import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { ArrowLeft, MapPin, Phone, Mail, Building, Calendar, User as UserIcon } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/components/auth-provider";
import { formatDate } from "@/lib/constants";
import type { User } from "@shared/schema";

export default function PublicProfile() {
  const { id } = useParams();
  const { user: currentUser } = useAuth();

  const { data: user, isLoading, error } = useQuery<User>({
    queryKey: [`/api/users/${id}`],
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Loading profile...</p>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Profile Not Found</h2>
          <p className="text-gray-600 mb-6">The profile you're looking for doesn't exist or has been removed.</p>
          <Link href="/jobs">
            <Button>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Jobs
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // Redirect if user tries to view their own profile
  if (currentUser?.id === user.id) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">This is your profile</h2>
          <p className="text-gray-600 mb-6">You can edit your profile from your dashboard.</p>
          <Link href="/profile">
            <Button>
              Go to My Profile
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  const getCompanyInitials = (companyName: string) => {
    return companyName
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getCompanyColor = (companyName: string) => {
    const colors = [
      'bg-red-500', 'bg-blue-500', 'bg-green-500', 'bg-yellow-500',
      'bg-purple-500', 'bg-pink-500', 'bg-indigo-500', 'bg-teal-500'
    ];
    let hash = 0;
    for (let i = 0; i < companyName.length; i++) {
      hash = companyName.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Button variant="ghost" asChild>
            <Link href="/jobs">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Jobs
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader className="text-center">
                <div className="flex justify-center mb-4">
                  {user.role === 'employer' && user.company ? (
                    <div className={`w-20 h-20 rounded-full ${getCompanyColor(user.company)} flex items-center justify-center text-white text-xl font-bold`}>
                      {getCompanyInitials(user.company)}
                    </div>
                  ) : (
                    <Avatar className="w-20 h-20">
                      <AvatarImage src={user.avatar || undefined} alt={`${user.firstName} ${user.lastName}`} />
                      <AvatarFallback className="text-lg">
                        {getInitials(user.firstName, user.lastName)}
                      </AvatarFallback>
                    </Avatar>
                  )}
                </div>
                <CardTitle className="text-xl">
                  {user.role === 'employer' && user.company ? user.company : `${user.firstName} ${user.lastName}`}
                </CardTitle>
                {user.role === 'employer' && user.company ? (
                  <p className="text-gray-600">
                    {user.firstName} {user.lastName}
                  </p>
                ) : null}
                <Badge variant={user.role === 'employer' ? 'default' : 'secondary'} className="w-fit mx-auto">
                  {user.role === 'employer' ? 'Employer' : 'Job Seeker'}
                </Badge>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center text-sm text-gray-600">
                  <Mail className="mr-2 h-4 w-4" />
                  {user.email}
                </div>
                {user.phone && (
                  <div className="flex items-center text-sm text-gray-600">
                    <Phone className="mr-2 h-4 w-4" />
                    {user.phone}
                  </div>
                )}
                {user.location && (
                  <div className="flex items-center text-sm text-gray-600">
                    <MapPin className="mr-2 h-4 w-4" />
                    {user.location}
                  </div>
                )}
                <div className="flex items-center text-sm text-gray-600">
                  <Calendar className="mr-2 h-4 w-4" />
                  Member since {user.createdAt ? formatDate(user.createdAt) : 'Unknown'}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Details Card */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <UserIcon className="mr-2 h-5 w-5" />
                  {user.role === 'employer' ? 'Company Information' : 'Profile Information'}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {user.role === 'employer' ? (
                  <>
                    {user.company && (
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Company Name</h3>
                        <p className="text-gray-700">{user.company}</p>
                      </div>
                    )}
                    {user.companyDescription && (
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">About Company</h3>
                        <p className="text-gray-700 whitespace-pre-wrap">{user.companyDescription}</p>
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {user.bio && (
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">About</h3>
                        <p className="text-gray-700 whitespace-pre-wrap">{user.bio}</p>
                      </div>
                    )}
                    {user.skills && user.skills.length > 0 && (
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Skills</h3>
                        <div className="flex flex-wrap gap-2">
                          {user.skills.map((skill, index) => (
                            <Badge key={index} variant="outline">
                              {skill}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    {user.experience && (
                      <div>
                        <h3 className="font-semibold text-gray-900 mb-2">Experience</h3>
                        <p className="text-gray-700 whitespace-pre-wrap">{user.experience}</p>
                      </div>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}