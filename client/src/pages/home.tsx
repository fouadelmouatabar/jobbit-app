import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { JobGrid } from "@/components/job-grid";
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
  const { data: userApplications } = useQuery<Array<{ jobId: number; [key: string]: any }>>({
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
                
                <div className="max-w-5xl mx-auto mb-12">
                  <div className="bg-white/90 backdrop-blur-lg rounded-3xl shadow-[0_20px_50px_rgba(8,112,184,0.15)] p-8 border border-white/30 relative overflow-hidden">
                    {/* Decorative gradient background */}
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-white/80 to-red-50/50 rounded-3xl"></div>
                    
                    <div className="relative z-10">
                      <div className="text-center mb-6">
                        <h3 className="text-xl font-semibold text-gray-800 mb-2">Start Your Job Search</h3>
                        <p className="text-gray-600 text-sm">Find opportunities that match your skills and ambitions</p>
                      </div>
                      
                      <div className="flex flex-col lg:flex-row items-stretch space-y-4 lg:space-y-0 lg:space-x-4">
                        <div className="relative flex-1">
                          <div className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10">
                            <Search className="h-5 w-5 text-gray-400" />
                          </div>
                          <Input
                            type="text"
                            placeholder="Job title, keywords, or company..."
                            className="pl-12 pr-4 py-5 text-lg rounded-2xl border-0 bg-white/80 backdrop-blur-sm shadow-lg focus:shadow-xl focus:ring-4 focus:ring-blue-200/50 transition-all duration-300 hover:bg-white/90 font-medium placeholder:text-gray-400"
                          />
                        </div>
                        
                        <div className="relative flex-1">
                          <div className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10">
                            <MapPin className="h-5 w-5 text-gray-400" />
                          </div>
                          <Input
                            type="text"
                            placeholder="City, region, or remote"
                            className="pl-12 pr-4 py-5 text-lg rounded-2xl border-0 bg-white/80 backdrop-blur-sm shadow-lg focus:shadow-xl focus:ring-4 focus:ring-blue-200/50 transition-all duration-300 hover:bg-white/90 font-medium placeholder:text-gray-400"
                          />
                        </div>
                        
                        <div className="lg:flex-shrink-0">
                          <Link href="/jobs" className="block w-full lg:w-auto">
                            <Button className="w-full lg:w-auto bg-gradient-to-r from-moroccan-red via-red-600 to-red-700 text-white px-10 py-5 text-lg rounded-2xl font-bold hover:from-red-700 hover:via-red-800 hover:to-red-900 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:-translate-y-1 hover:scale-105 active:scale-95 relative overflow-hidden group">
                              <span className="relative z-10 flex items-center justify-center">
                                <Search className="w-5 h-5 mr-2" />
                                Search Jobs
                              </span>
                              <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                            </Button>
                          </Link>
                        </div>
                      </div>
                      
                      <div className="flex justify-center mt-6">
                        <p className="text-xs text-gray-500 bg-white/50 px-3 py-1 rounded-full">
                          Over 1,000+ job opportunities waiting for you
                        </p>
                      </div>
                    </div>
                  </div>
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
          
          <JobGrid
            jobs={featuredJobs}
            isLoading={isLoading}
            userApplications={userApplications}
            showBookmark={false}
            emptyStateMessage="No jobs available at the moment."
          />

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
