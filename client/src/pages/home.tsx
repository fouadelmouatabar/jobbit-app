import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { JobCard } from "@/components/job-card";
import { Footer } from "@/components/footer";
import { Search, MapPin, TrendingUp, Users, Building } from "lucide-react";
import { Job } from "@shared/schema";
import { useAuth } from "@/components/auth-provider";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  
  const { data: jobs = [], isLoading } = useQuery<Job[]>({
    queryKey: ["/api/jobs"],
  });

  // Fetch user applications
  const { data: userApplications } = useQuery({
    queryKey: ['/api/applications/user'],
    enabled: isAuthenticated && user?.role === 'job_seeker',
  });

  const activeJobs = jobs.filter(job => job.isActive);
  const featuredJobs = activeJobs.slice(0, 6);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="gradient-bg py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            {isAuthenticated && user?.role === "employer" ? (
              <>
                <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 animate-fade-in">
                  Find Top Talent in <span className="text-moroccan-gold">Morocco</span>
                </h1>
                <p className="text-xl text-blue-100 mb-8 max-w-3xl mx-auto animate-slide-up">
                  Connect with skilled professionals and build your dream team with the right candidates.
                </p>
                
                <div className="flex justify-center mb-12">
                  <Link href="/employer/post-job">
                    <Button className="bg-moroccan-red text-white px-8 py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors text-lg">
                      Post a Job
                    </Button>
                  </Link>
                </div>
              </>
            ) : (
              <>
                <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 animate-fade-in">
                  Find Your Dream Job in <span className="text-moroccan-gold">Morocco</span>
                </h1>
                <p className="text-xl text-blue-100 mb-8 max-w-3xl mx-auto animate-slide-up">
                  Connect with top employers and discover opportunities that match your skills and ambitions.
                </p>
                
                <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4 mb-12">
                  <div className="relative flex-1 max-w-md">
                    <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <Input
                      type="text"
                      placeholder="Job title, keywords..."
                      className="pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-white focus:border-transparent"
                    />
                  </div>
                  <div className="relative flex-1 max-w-md">
                    <MapPin className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <Input
                      type="text"
                      placeholder="Location"
                      className="pl-10 pr-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-white focus:border-transparent"
                    />
                  </div>
                  <Link href="/jobs">
                    <Button className="bg-moroccan-red text-white px-8 py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors">
                      Search Jobs
                    </Button>
                  </Link>
                </div>
              </>
            )}
            
            <div className="flex justify-center space-x-8 text-white">
              {isAuthenticated && user?.role === "employer" ? (
                <>
                  <div className="text-center">
                    <div className="text-3xl font-bold">5,000+</div>
                    <div className="text-blue-200">Qualified Candidates</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold">200+</div>
                    <div className="text-blue-200">Partner Companies</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold">1,000+</div>
                    <div className="text-blue-200">Successful Hires</div>
                  </div>
                </>
              ) : (
                <>
                  <div className="text-center">
                    <div className="text-3xl font-bold">{activeJobs.length}</div>
                    <div className="text-blue-200">Active Jobs</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold">200+</div>
                    <div className="text-blue-200">Companies</div>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold">1,000+</div>
                    <div className="text-blue-200">Success Stories</div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Jobs Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            {isAuthenticated && user?.role === "employer" ? (
              <>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Hiring Success Stories</h2>
                <p className="text-lg text-gray-600">See how other companies found their perfect candidates</p>
              </>
            ) : (
              <>
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Job Opportunities</h2>
                <p className="text-lg text-gray-600">Discover hand-picked opportunities from top employers</p>
              </>
            )}
          </div>
          
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-6">
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-1/2 mb-4"></div>
                    <div className="h-3 bg-gray-200 rounded w-full mb-2"></div>
                    <div className="h-3 bg-gray-200 rounded w-full mb-4"></div>
                    <div className="h-8 bg-gray-200 rounded w-1/3"></div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : featuredJobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredJobs.map((job) => {
                const hasApplied = userApplications && Array.isArray(userApplications) ? 
                  userApplications.some((app: any) => app.jobId === job.id) : false;
                
                return (
                  <JobCard 
                    key={job.id} 
                    job={job} 
                    hasApplied={hasApplied} 
                  />
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <Building className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">No jobs available at the moment.</p>
            </div>
          )}

          <div className="text-center mt-12">
            <Link href="/jobs">
              <Button className="bg-moroccan-red text-white px-8 py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors">
                View All Jobs
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose JobConnect?</h2>
          </div>
          
          {isAuthenticated && user?.role === "employer" ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Quality Candidates</h3>
                <p className="text-gray-600">Access to pre-screened, qualified professionals ready to contribute to your team.</p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-moroccan-red rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Fast Hiring</h3>
                <p className="text-gray-600">Streamlined recruitment process to help you find the right talent quickly.</p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-moroccan-gold rounded-full flex items-center justify-center mx-auto mb-4">
                  <Building className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Local Expertise</h3>
                <p className="text-gray-600">Deep understanding of the Moroccan talent market and local business culture.</p>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Career Growth</h3>
                <p className="text-gray-600">Find opportunities that align with your career goals and help you grow professionally.</p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-moroccan-red rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Top Companies</h3>
                <p className="text-gray-600">Connect with leading companies in Morocco and across various industries.</p>
              </div>
              
              <div className="text-center">
                <div className="w-16 h-16 bg-moroccan-gold rounded-full flex items-center justify-center mx-auto mb-4">
                  <Building className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Local Focus</h3>
                <p className="text-gray-600">Specialized in the Moroccan job market with deep understanding of local needs.</p>
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
