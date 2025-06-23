import React from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/components/auth-provider";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Save, User, Building, MapPin, Camera, Upload, Check, ChevronsUpDown } from "lucide-react";
import { MOROCCAN_CITIES, JOB_CATEGORIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const profileSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  location: z.string().optional(),
  bio: z.string().optional(),
  skills: z.array(z.string()).optional(),
  experience: z.string().optional(),
  company: z.string().optional(),
  companyDescription: z.string().optional(),
  avatar: z.string().optional(),
});

type ProfileForm = z.infer<typeof profileSchema>;

export default function Profile() {
  const [, setLocation] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [avatarPreview, setAvatarPreview] = React.useState<string | null>(user?.avatar || null);
  const [openLocation, setOpenLocation] = React.useState(false);

  const form = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      firstName: user?.firstName || "",
      lastName: user?.lastName || "",
      email: user?.email || "",
      phone: user?.phone || "",
      location: user?.location || "",
      bio: user?.bio || "",
      skills: user?.skills || [],
      experience: user?.experience || "",
      company: user?.company || "",
      companyDescription: user?.companyDescription || "",
      avatar: user?.avatar || "",
    },
  });

  // Reset form when user data changes
  React.useEffect(() => {
    if (user) {
      form.reset({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        email: user.email || "",
        phone: user.phone || "",
        location: user.location || "",
        bio: user.bio || "",
        skills: user.skills || [],
        experience: user.experience || "",
        company: user.company || "",
        companyDescription: user.companyDescription || "",
        avatar: user.avatar || "",
      });
    }
  }, [user, form]);

  // Redirect if not authenticated
  React.useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/login");
    }
  }, [isAuthenticated, setLocation]);

  // Update avatar preview when user data changes
  React.useEffect(() => {
    if (user?.avatar && !avatarPreview) {
      setAvatarPreview(user.avatar);
    }
  }, [user?.avatar, avatarPreview]);

  if (!isAuthenticated || !user) {
    return null;
  }

  const profileMutation = useMutation({
    mutationFn: async (data: ProfileForm) => {
      console.log("Sending profile update request...");
      const response = await apiRequest("PUT", "/api/users/profile", data);
      return response.json();
    },
    onSuccess: (data) => {
      console.log("Profile update successful, avatar in response:", !!data.avatar);
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      toast({
        title: "Profile updated successfully!",
        description: "Your profile information has been saved.",
      });
    },
    onError: (error: any) => {
      console.error("Profile update failed:", error);
      toast({
        title: "Failed to update profile",
        description: error.message || "An error occurred while updating your profile.",
        variant: "destructive",
      });
    },
  });

  const handleAvatarChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast({
          title: "File too large",
          description: "Please select an image smaller than 5MB.",
          variant: "destructive",
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const base64String = e.target?.result as string;
        console.log("Avatar file loaded, size:", base64String.length);
        setAvatarPreview(base64String);
        form.setValue("avatar", base64String);
        console.log("Avatar set in form:", !!form.getValues().avatar);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = (data: ProfileForm) => {
    console.log("Form submission data:", {
      ...data,
      avatar: data.avatar ? `[${data.avatar.length} chars]` : "none"
    });
    console.log("User role:", user?.role);
    console.log("Form errors:", form.formState.errors);
    profileMutation.mutate(data);
  };

  const goBack = () => {
    const dashboardRoute = user.role === "employer" ? "/employer/dashboard" : "/dashboard";
    setLocation(dashboardRoute);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <Button variant="ghost" onClick={goBack} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
        </div>

        <Card className="shadow-lg">
          <CardHeader className="text-center">
            <div className="relative mx-auto mb-4">
              <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-primary/20">
                {avatarPreview ? (
                  <img 
                    src={avatarPreview} 
                    alt="Profile avatar" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-primary flex items-center justify-center">
                    <User className="w-10 h-10 text-white" />
                  </div>
                )}
              </div>
              <label 
                htmlFor="avatar-upload" 
                className="absolute bottom-0 right-0 bg-primary hover:bg-primary/90 text-white rounded-full p-2 cursor-pointer transition-colors"
              >
                <Camera className="w-4 h-4" />
              </label>
              <input
                id="avatar-upload"
                type="file"
                accept="image/*"
                onChange={handleAvatarChange}
                className="hidden"
              />
            </div>
            <CardTitle className="text-3xl font-bold text-gray-900 mb-2">
              Edit Profile
            </CardTitle>
            <p className="text-gray-600">
              Update your personal information and preferences
            </p>
          </CardHeader>

          <CardContent className="p-8">
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" noValidate>
              {/* Employer Company Information - Priority Section */}
              {user.role === "employer" && (
                <>
                  <div className="border-b border-gray-200 pb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <Building className="w-5 h-5 mr-2" />
                      Company Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="company">Company Name *</Label>
                        <Input
                          id="company"
                          {...form.register("company")}
                          className="mt-1"
                          placeholder="Enter your company name"
                        />
                        {form.formState.errors.company && (
                          <p className="text-sm text-red-600 mt-1">
                            {form.formState.errors.company.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <Label htmlFor="location">Company Location *</Label>
                        <Popover open={openLocation} onOpenChange={setOpenLocation}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              aria-expanded={openLocation}
                              className="w-full justify-between mt-1"
                            >
                              {form.watch("location") || "Select company location"}
                              <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-full p-0" align="start">
                            <Command>
                              <CommandInput placeholder="Search location..." />
                              <CommandEmpty>No location found.</CommandEmpty>
                              <CommandList>
                                <CommandGroup>
                                  {MOROCCAN_CITIES.map((city) => (
                                    <CommandItem
                                      key={city}
                                      value={city}
                                      onSelect={(currentValue) => {
                                        form.setValue("location", currentValue === form.watch("location") ? "" : currentValue);
                                        setOpenLocation(false);
                                      }}
                                    >
                                      <Check
                                        className={cn(
                                          "mr-2 h-4 w-4",
                                          form.watch("location") === city ? "opacity-100" : "opacity-0"
                                        )}
                                      />
                                      {city}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>
                    
                    <div className="mt-6">
                      <Label htmlFor="companyDescription">Company Description</Label>
                      <Textarea
                        id="companyDescription"
                        {...form.register("companyDescription")}
                        className="mt-1"
                        rows={4}
                        placeholder="Describe your company, its mission, values, and what makes it a great place to work..."
                      />
                    </div>
                  </div>

                  {/* Contact Information */}
                  <div className="border-b border-gray-200 pb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                      <User className="w-5 h-5 mr-2" />
                      Contact Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="email">Email Address *</Label>
                        <Input
                          id="email"
                          type="email"
                          {...form.register("email")}
                          className="mt-1"
                          placeholder="Enter your email"
                          disabled
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          Email cannot be changed after registration
                        </p>
                        {form.formState.errors.email && (
                          <p className="text-sm text-red-600 mt-1">
                            {form.formState.errors.email.message}
                          </p>
                        )}
                      </div>

                      <div>
                        <Label htmlFor="phone">Phone Number</Label>
                        <Input
                          id="phone"
                          {...form.register("phone")}
                          className="mt-1"
                          placeholder="Enter your phone number"
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Job Seeker Basic Information */}
              {user.role === "job_seeker" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="firstName">First Name *</Label>
                    <Input
                      id="firstName"
                      {...form.register("firstName")}
                      className="mt-1"
                      placeholder="Enter your first name"
                    />
                    {form.formState.errors.firstName && (
                      <p className="text-sm text-red-600 mt-1">
                        {form.formState.errors.firstName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="lastName">Last Name *</Label>
                    <Input
                      id="lastName"
                      {...form.register("lastName")}
                      className="mt-1"
                      placeholder="Enter your last name"
                    />
                    {form.formState.errors.lastName && (
                      <p className="text-sm text-red-600 mt-1">
                        {form.formState.errors.lastName.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="email">Email Address *</Label>
                    <Input
                      id="email"
                      type="email"
                      {...form.register("email")}
                      className="mt-1"
                      placeholder="Enter your email"
                      disabled
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Email cannot be changed after registration
                    </p>
                    {form.formState.errors.email && (
                      <p className="text-sm text-red-600 mt-1">
                        {form.formState.errors.email.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      {...form.register("phone")}
                      className="mt-1"
                      placeholder="Enter your phone number"
                    />
                  </div>
                </div>
              )}

              {/* Job Seeker Specific Fields */}
              {user.role === "job_seeker" && (
                <>
                  <div>
                    <Label htmlFor="location">Location</Label>
                    <Popover open={openLocation} onOpenChange={setOpenLocation}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={openLocation}
                          className="w-full justify-between mt-1"
                        >
                          {form.watch("location") || "Select your location"}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-full p-0" align="start">
                        <Command>
                          <CommandInput placeholder="Search location..." />
                          <CommandEmpty>No location found.</CommandEmpty>
                          <CommandList>
                            <CommandGroup>
                              {MOROCCAN_CITIES.map((city) => (
                                <CommandItem
                                  key={city}
                                  value={city}
                                  onSelect={(currentValue) => {
                                    form.setValue("location", currentValue === form.watch("location") ? "" : currentValue);
                                    setOpenLocation(false);
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      "mr-2 h-4 w-4",
                                      form.watch("location") === city ? "opacity-100" : "opacity-0"
                                    )}
                                  />
                                  {city}
                                </CommandItem>
                              ))}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>

                  <div>
                    <Label htmlFor="bio">Bio</Label>
                    <Textarea
                      id="bio"
                      {...form.register("bio")}
                      className="mt-1"
                      rows={4}
                      placeholder="Tell us about yourself..."
                    />
                  </div>


                </>
              )}



              {profileMutation.error && (
                <Alert variant="destructive">
                  <AlertDescription>
                    {profileMutation.error.message || "Failed to update profile"}
                  </AlertDescription>
                </Alert>
              )}

              <div className="flex space-x-4">
                <Button
                  type="submit"
                  className="flex-1 bg-primary text-white hover:bg-blue-700"
                  disabled={profileMutation.isPending}
                >
                  <Save className="w-4 h-4 mr-2" />
                  {profileMutation.isPending ? "Saving..." : "Save Changes"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  className="px-6"
                  onClick={goBack}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}