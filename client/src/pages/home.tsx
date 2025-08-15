import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { JobGrid } from "@/components/job-grid";
import { Footer } from "@/components/footer";
import { Search, MapPin, TrendingUp, Users, Building, Briefcase } from "lucide-react";
import { Job } from "@shared/schema";
import { useAuth } from "@/components/auth-provider";

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");
  const [locationTerm, setLocationTerm] = useState("");
  
  // Get all jobs for the featured section
  const { data: jobs = [], isLoading } = useQuery<Job[]>({
    queryKey: ["/api/jobs"],
  });

  // Get popular search terms from actual job data
  const getPopularSearches = () => {
    if (!jobs.length) return ['Technology', 'Engineering', 'Finance', 'Customer Service'];
    
    // Get most common categories from active jobs
    const categoryCount: Record<string, number> = {};
    jobs.filter(job => job.isActive).forEach(job => {
      categoryCount[job.category] = (categoryCount[job.category] || 0) + 1;
    });
    
    const popularCategories = Object.entries(categoryCount)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 4)
      .map(([category]) => category);
    
    return popularCategories.length > 0 ? popularCategories : ['Technology', 'Engineering', 'Finance', 'Operations'];
  };

  // Get user's applications if they're a job seeker
  const { data: userApplications } = useQuery<Array<{ jobId: number; [key: string]: any }>>({
    queryKey: ['/api/applications/user'],
    enabled: isAuthenticated && user?.role === 'job_seeker',
  });

  const activeJobs = jobs.filter(job => job.isActive);
  const featuredJobs = activeJobs.slice(0, 6);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('search', searchTerm.trim());
    if (locationTerm.trim()) params.set('location', locationTerm.trim());
    setLocation(`/jobs${params.toString() ? `?${params.toString()}` : ''}`);
  };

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
                
                <form onSubmit={handleSearch} className="mb-12">
                  <div className="bg-white rounded-2xl shadow-xl p-4 sm:p-6 max-w-4xl mx-auto">
                    <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                      <div className="relative flex-1">
                        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <Input
                          type="text"
                          value={searchTerm}
                          onChange={(e) => setSearchTerm(e.target.value)}
                          placeholder="Job title, keywords..."
                          className="pl-12 pr-4 py-3 sm:py-4 text-base sm:text-lg border-0 bg-gray-50 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                        />
                      </div>
                      <div className="relative flex-1">
                        <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                        <Input
                          type="text"
                          value={locationTerm}
                          onChange={(e) => setLocationTerm(e.target.value)}
                          placeholder="Location"
                          className="pl-12 pr-4 py-3 sm:py-4 text-base sm:text-lg border-0 bg-gray-50 rounded-xl focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                        />
                      </div>
                      <Button 
                        type="submit"
                        className="bg-moroccan-red text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl font-semibold text-sm sm:text-base hover:bg-red-700 transition-colors flex items-center justify-center space-x-2"
                      >
                        <Briefcase className="w-4 h-4 sm:w-5 sm:h-5" />
                        <span className="hidden sm:inline">Find Jobs</span>
                        <span className="sm:hidden">Search</span>
                      </Button>
                    </div>
                    
                    {/* Quick search suggestions */}
                    <div className="mt-4 flex flex-wrap gap-2 justify-center">
                      <span className="text-xs sm:text-sm text-gray-500 mr-2 hidden sm:inline">Popular searches:</span>
                      <span className="text-xs text-gray-500 mr-2 sm:hidden">Popular:</span>
                      {getPopularSearches().map((term) => (
                        <button
                          key={term}
                          type="button"
                          onClick={() => {
                            setSearchTerm(term);
                            const params = new URLSearchParams();
                            params.set('search', term);
                            if (locationTerm.trim()) params.set('location', locationTerm.trim());
                            setLocation(`/jobs?${params.toString()}`);
                          }}
                          className="px-2 py-1 bg-blue-50 text-blue-700 border border-blue-200 rounded-full text-xs font-semibold hover:bg-blue-100 transition-colors"
                        >
                          <span className="hidden sm:inline">{term}</span>
                          <span className="sm:hidden">{term.split(' ')[0]}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </form>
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
      <section className="py-12 sm:py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8 sm:mb-12">
            {isAuthenticated && user?.role === "employer" ? (
              <>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 sm:mb-4">Hiring Success Stories</h2>
                <p className="text-base sm:text-lg text-gray-600">See how other companies found their perfect candidates</p>
              </>
            ) : (
              <>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-3 sm:mb-4">Featured Job Opportunities</h2>
                <p className="text-base sm:text-lg text-gray-600">Discover hand-picked opportunities from top employers</p>
              </>
            )}
          </div>
          
          <JobGrid
            jobs={featuredJobs}
            isLoading={isLoading}
            userApplications={userApplications}
            showBookmark={false}
            emptyStateMessage="No jobs available at the moment."
            showEmptyAction={false}
          />

          {featuredJobs.length > 0 && (
            <div className="text-center mt-8 sm:mt-12">
              <Link href="/jobs">
                <Button className="bg-moroccan-red text-white px-6 sm:px-8 py-3 rounded-lg font-semibold hover:bg-red-700 transition-colors">
                  View All Jobs
                </Button>
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Statistics Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose Jobbit?</h2>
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
