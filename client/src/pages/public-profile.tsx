import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { ArrowLeft, MapPin, Phone, Mail, Building, Calendar, User as UserIcon, Globe, Users, Award } from "lucide-react";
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

        {user.role === 'employer' ? (
          <div className="space-y-8">
            {/* Company Header Card */}
            <Card className="border-0 shadow-lg bg-gradient-to-r from-red-50 to-orange-50">
              <CardContent className="p-8">
                <div className="flex flex-col md:flex-row items-center md:items-start space-y-6 md:space-y-0 md:space-x-8">
                  <div className="flex-shrink-0">
                    <div className={`w-24 h-24 rounded-2xl ${getCompanyColor(user.company || '')} flex items-center justify-center text-white text-2xl font-bold shadow-lg`}>
                      {getCompanyInitials(user.company || '')}
                    </div>
                  </div>
                  <div className="flex-1 text-center md:text-left">
                    <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                      {user.company}
                    </h1>
                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-gray-600 mb-4">
                      {user.location && (
                        <div className="flex items-center">
                          <MapPin className="mr-2 h-5 w-5 text-red-500" />
                          <span className="font-medium">{user.location}</span>
                        </div>
                      )}
                      <div className="flex items-center">
                        <Calendar className="mr-2 h-5 w-5 text-red-500" />
                        <span>Est. {user.createdAt ? formatDate(user.createdAt) : 'Unknown'}</span>
                      </div>
                    </div>
                    <Badge className="bg-red-600 hover:bg-red-700 text-white px-4 py-1">
                      <Building className="mr-2 h-4 w-4" />
                      Employer
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Contact Information */}
              <Card className="shadow-md hover:shadow-lg transition-shadow">
                <CardHeader className="pb-4">
                  <CardTitle className="flex items-center text-lg">
                    <Mail className="mr-2 h-5 w-5 text-red-500" />
                    Contact Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                    <Mail className="mr-3 h-5 w-5 text-gray-500" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-medium text-gray-900">{user.email}</p>
                    </div>
                  </div>
                  {user.phone && (
                    <div className="flex items-center p-3 bg-gray-50 rounded-lg">
                      <Phone className="mr-3 h-5 w-5 text-gray-500" />
                      <div>
                        <p className="text-sm text-gray-500">Phone</p>
                        <p className="font-medium text-gray-900">{user.phone}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Company Details */}
              <div className="lg:col-span-2">
                <Card className="shadow-md hover:shadow-lg transition-shadow h-full">
                  <CardHeader className="pb-4">
                    <CardTitle className="flex items-center text-lg">
                      <Building className="mr-2 h-5 w-5 text-red-500" />
                      About {user.company}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    {user.companyDescription ? (
                      <div className="prose prose-gray max-w-none">
                        <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                          {user.companyDescription}
                        </p>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Building className="mx-auto h-12 w-12 text-gray-300 mb-4" />
                        <p className="text-gray-500">No company description available</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <Card>
                <CardHeader className="text-center">
                  <div className="flex justify-center mb-4">
                    <Avatar className="w-20 h-20">
                      <AvatarImage src={user.avatar || undefined} alt={`${user.firstName} ${user.lastName}`} />
                      <AvatarFallback className="text-lg">
                        {getInitials(user.firstName, user.lastName)}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                  <CardTitle className="text-xl">
                    {`${user.firstName} ${user.lastName}`}
                  </CardTitle>
                  <Badge variant="secondary" className="w-fit mx-auto">
                    Job Seeker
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

            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <UserIcon className="mr-2 h-5 w-5" />
                    Profile Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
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
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}