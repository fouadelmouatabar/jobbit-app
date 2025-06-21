import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mail, Phone, MapPin, User, MessageCircle } from "lucide-react";
import { User as UserType } from "@shared/schema";
import { LoadingSpinner } from "@/components/loading-spinner";
import { getAvatarFallback } from "@/lib/utils";

interface JobSeekerProfileModalProps {
  userId: number | null;
  isOpen: boolean;
  onClose: () => void;
  onStartConversation?: (userId: number) => void;
}

export function JobSeekerProfileModal({ 
  userId, 
  isOpen, 
  onClose, 
  onStartConversation 
}: JobSeekerProfileModalProps) {
  const { data: user, isLoading, error } = useQuery<UserType>({
    queryKey: ['/api/users', userId],
    queryFn: async () => {
      if (!userId) return null;
      console.log('Fetching user profile for userId:', userId);
      const response = await fetch(`/api/users/${userId}`);
      console.log('Response status:', response.status);
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Failed to fetch user:', errorText);
        throw new Error('Failed to fetch user');
      }
      const userData = await response.json();
      console.log('User data received:', userData);
      return userData;
    },
    enabled: !!userId && isOpen,
  });

  const getInitials = (firstName: string, lastName: string) => {
    return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
  };

  if (!userId) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Job Seeker Profile</DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex justify-center py-8">
            <LoadingSpinner />
          </div>
        ) : user ? (
          <div className="space-y-6">
            {/* Profile Header */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-start space-x-4">
                  <Avatar className="h-20 w-20">
                    <AvatarImage src={user.avatar || undefined} />
                    <AvatarFallback className="text-lg bg-blue-100 text-blue-600">
                      {getInitials(user.firstName, user.lastName)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      {user.firstName} {user.lastName}
                    </h2>
                    <div className="space-y-2">
                      <div className="flex items-center text-gray-600">
                        <Mail className="w-4 h-4 mr-2" />
                        {user.email}
                      </div>
                      {user.phone && (
                        <div className="flex items-center text-gray-600">
                          <Phone className="w-4 h-4 mr-2" />
                          {user.phone}
                        </div>
                      )}
                      {user.location && (
                        <div className="flex items-center text-gray-600">
                          <MapPin className="w-4 h-4 mr-2" />
                          {user.location}
                        </div>
                      )}
                    </div>
                  </div>
                  {onStartConversation && (
                    <Button 
                      onClick={() => onStartConversation(user.id)}
                      className="btn-primary"
                    >
                      <MessageCircle className="w-4 h-4 mr-2" />
                      Message
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Bio Section */}
            {user.bio && (
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3 flex items-center">
                    <User className="w-5 h-5 mr-2 text-blue-600" />
                    About
                  </h3>
                  <p className="text-gray-700 leading-relaxed">{user.bio}</p>
                </CardContent>
              </Card>
            )}

            {/* Skills Section */}
            {user.skills && user.skills.length > 0 && (
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    Skills
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {user.skills.map((skill, index) => (
                      <Badge key={index} variant="secondary" className="bg-blue-50 text-blue-700">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Experience Section */}
            {user.experience && (
              <Card>
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    Experience
                  </h3>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {user.experience}
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500">Profile not found</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}