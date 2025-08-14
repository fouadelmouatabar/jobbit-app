import React, { useState } from "react";
import { Link, useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { User, Building, Check, ChevronsUpDown } from "lucide-react";
import { MOROCCAN_CITIES } from "@/lib/constants";
import { cn } from "@/lib/utils";

const registerSchema = z.object({
  firstName: z.string().optional(),
  lastName: z.string().optional(), 
  email: z.string().email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  role: z.enum(["job_seeker", "employer"]),
  phone: z.string().optional(),
  location: z.string().optional(),
  bio: z.string().optional(),
  company: z.string().optional(),
  companyDescription: z.string().optional(),
}).refine((data) => {
  if (data.role === "job_seeker") {
    return data.firstName && data.firstName.length >= 2 && data.lastName && data.lastName.length >= 2;
  }
  if (data.role === "employer") {
    return data.company && data.company.length >= 2;
  }
  return true;
}, {
  message: "Required fields must be filled",
  path: ["firstName"],
}).refine((data) => {
  if (data.role === "job_seeker" && (!data.lastName || data.lastName.length < 2)) {
    return false;
  }
  return true;
}, {
  message: "Last name must be at least 2 characters",
  path: ["lastName"],
}).refine((data) => {
  if (data.role === "employer" && (!data.company || data.company.length < 2)) {
    return false;
  }
  return true;
}, {
  message: "Company name must be at least 2 characters",
  path: ["company"],
}).refine((data) => {
  if (data.role === "employer" && (!data.phone || data.phone.length < 10)) {
    return false;
  }
  return true;
}, {
  message: "Phone number is required for employers",
  path: ["phone"],
}).refine((data) => {
  if (data.role === "employer" && (!data.location || data.location.length < 2)) {
    return false;
  }
  return true;
}, {
  message: "Head office location is required for employers",
  path: ["location"],
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function Register() {
  const [, setLocation] = useLocation();
  const { register: registerUser, isAuthenticated, user } = useAuth();
  const { toast } = useToast();
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<"job_seeker" | "employer">("job_seeker");
  const [openLocation, setOpenLocation] = useState(false);

  const form = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      password: "",
      role: selectedRole,
      phone: "",
      location: "",
      bio: "",
      company: "",
      companyDescription: "",
    },
  });

  // Use effect to redirect if already authenticated to avoid setState warning
  React.useEffect(() => {
    if (isAuthenticated && user) {
      const redirectTo = user.role === "employer" ? "/employer/dashboard" : "/dashboard";
      setLocation(redirectTo);
    }
  }, [isAuthenticated, user, setLocation]);

  const handleRoleChange = (role: "job_seeker" | "employer") => {
    setSelectedRole(role);
    form.setValue("role", role);
  };

  const onSubmit = async (data: RegisterForm) => {
    try {
      setIsLoading(true);
      setError("");
      await registerUser(data);
      
      toast({
        title: "Account created successfully!",
        description: "Welcome to Jobbit. Your account has been created.",
      });
      
      // Redirect based on user role will happen automatically via AuthProvider
    } catch (err: any) {
      setError(err.message || "Registration failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-2xl">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-gray-900">Join Jobbit</CardTitle>
          <p className="text-gray-600 mt-2">Create your account to get started</p>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          {/* User Type Selection */}
          <div className="space-y-3">
            <Label>I am a:</Label>
            <div className="flex space-x-4">
              <Button
                type="button"
                variant={selectedRole === "job_seeker" ? "default" : "outline"}
                className="flex-1 py-6"
                onClick={() => handleRoleChange("job_seeker")}
              >
                <User className="w-5 h-5 mr-2" />
                Job Seeker
              </Button>
              <Button
                type="button"
                variant={selectedRole === "employer" ? "default" : "outline"}
                className="flex-1 py-6"
                onClick={() => handleRoleChange("employer")}
              >
                <Building className="w-5 h-5 mr-2" />
                Employer
              </Button>
            </div>
          </div>
          
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {selectedRole === "employer" ? (
              <div>
                <Label htmlFor="company">Company Name</Label>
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
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">First Name</Label>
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
                  <Label htmlFor="lastName">Last Name</Label>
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
              </div>
            )}
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  {...form.register("email")}
                  className="mt-1"
                  placeholder="Enter your email"
                />
                {form.formState.errors.email && (
                  <p className="text-sm text-red-600 mt-1">
                    {form.formState.errors.email.message}
                  </p>
                )}
              </div>
              
              <div>
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  {...form.register("password")}
                  className="mt-1"
                  placeholder="Enter your password"
                />
                {form.formState.errors.password && (
                  <p className="text-sm text-red-600 mt-1">
                    {form.formState.errors.password.message}
                  </p>
                )}
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="phone">
                  Phone {selectedRole === "employer" ? "" : "(Optional)"}
                </Label>
                <Input
                  id="phone"
                  {...form.register("phone")}
                  className="mt-1"
                  placeholder="Enter your phone number"
                />
                {form.formState.errors.phone && (
                  <p className="text-sm text-red-600 mt-1">
                    {form.formState.errors.phone.message}
                  </p>
                )}
              </div>
              
              <div>
                <Label htmlFor="location">
                  {selectedRole === "employer" ? "Head Office Location" : "Location (Optional)"}
                </Label>
                <Popover open={openLocation} onOpenChange={setOpenLocation}>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      role="combobox"
                      aria-expanded={openLocation}
                      className="w-full justify-between mt-1"
                    >
                      {form.watch("location") || (selectedRole === "employer" ? "Select head office location" : "Select your location")}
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
                {form.formState.errors.location && (
                  <p className="text-sm text-red-600 mt-1">
                    {form.formState.errors.location.message}
                  </p>
                )}
              </div>
            </div>
            
            {selectedRole === "employer" && (
              <div>
                <Label htmlFor="companyDescription">Company Description (Optional)</Label>
                <Textarea
                  id="companyDescription"
                  {...form.register("companyDescription")}
                  className="mt-1"
                  placeholder="Tell us about your company..."
                  rows={3}
                />
              </div>
            )}
            
            {selectedRole === "job_seeker" && (
              <div>
                <Label htmlFor="bio">Bio (Optional)</Label>
                <Textarea
                  id="bio"
                  {...form.register("bio")}
                  className="mt-1"
                  placeholder="Tell us about yourself..."
                  rows={3}
                />
              </div>
            )}
            
            <Button
              type="submit"
              className="w-full bg-primary text-white hover:bg-blue-700"
              disabled={isLoading}
            >
              {isLoading ? "Creating Account..." : "Create Account"}
            </Button>
          </form>
          
          <p className="text-center text-sm text-gray-600">
            Already have an account?{" "}
            <Link href="/login">
              <a className="text-primary hover:underline font-medium">Sign in</a>
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
