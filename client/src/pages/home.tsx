import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { JobCard } from "@/components/job-card";
import { Search, MapPin, TrendingUp, Users, Building } from "lucide-react";
import { Job } from "@shared/schema";

export default function Home() {
  const { data: jobs = [], isLoading } = useQuery<Job[]>({
    queryKey: ["/api/jobs"],
  });

  const activeJobs = jobs.filter(job => job.isActive);
  const featuredJobs = activeJobs.slice(0, 6);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="gradient-bg py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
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
            
            <div className="flex justify-center space-x-8 text-white">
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
            </div>
          </div>
        </div>
      </section>

      {/* Featured Jobs Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Job Opportunities</h2>
            <p className="text-lg text-gray-600">Discover hand-picked opportunities from top employers</p>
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
              {featuredJobs.map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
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
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-1">
              <h3 className="text-2xl font-bold text-white mb-4">JobConnect</h3>
              <p className="text-gray-300 mb-4">
                Connecting talent with opportunities across Morocco. Find your dream job or hire the perfect candidate.
              </p>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold text-white mb-4">For Job Seekers</h4>
              <ul className="space-y-2 text-gray-300">
                <li><Link href="/jobs"><a className="hover:text-moroccan-gold transition-colors">Browse Jobs</a></Link></li>
                <li><Link href="/register"><a className="hover:text-moroccan-gold transition-colors">Create Account</a></Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold text-white mb-4">For Employers</h4>
              <ul className="space-y-2 text-gray-300">
                <li><Link href="/register"><a className="hover:text-moroccan-gold transition-colors">Post a Job</a></Link></li>
                <li><Link href="/register"><a className="hover:text-moroccan-gold transition-colors">Find Candidates</a></Link></li>
              </ul>
            </div>
            
            <div>
              <h4 className="text-lg font-semibold text-white mb-4">Company</h4>
              <ul className="space-y-2 text-gray-300">
                <li><a href="#" className="hover:text-moroccan-gold transition-colors">About Us</a></li>
                <li><a href="#" className="hover:text-moroccan-gold transition-colors">Contact</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-300">
            <p>&copy; 2024 JobConnect. All rights reserved. Made with ❤️ in Morocco.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
