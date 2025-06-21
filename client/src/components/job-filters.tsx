import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Search, RotateCcw } from "lucide-react";
import { MOROCCAN_CITIES, JOB_CATEGORIES, SALARY_RANGES } from "@/lib/constants";

interface JobFiltersProps {
  initialFilters?: {
    search: string;
    location: string;
    category: string;
    salaryRange: string;
  };
  onFiltersChange: (filters: {
    search: string;
    location: string;
    category: string;
    salaryRange: string;
  }) => void;
  onSort: (sortBy: string) => void;
}

export function JobFilters({ initialFilters, onFiltersChange, onSort }: JobFiltersProps) {
  const [filters, setFilters] = useState(initialFilters || {
    search: "",
    location: "All Cities",
    category: "All Categories",
    salaryRange: "Any Salary",
  });

  // Update filters when initialFilters change
  useEffect(() => {
    if (initialFilters) {
      setFilters(initialFilters);
    }
  }, [initialFilters]);

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFiltersChange(newFilters);
  };

  const handleReset = () => {
    const resetFilters = {
      search: "",
      location: "All Cities",
      category: "All Categories",
      salaryRange: "Any Salary",
    };
    setFilters(resetFilters);
    onFiltersChange(resetFilters);
  };

  return (
    <Card className="shadow-lg">
      <CardContent className="p-4 sm:p-6 lg:p-8">
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6">Advanced Job Search</h2>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div className="relative">
            <Label className="block text-sm font-medium text-gray-700 mb-2">
              Keywords
            </Label>
            <Input
              type="text"
              placeholder="Job title, skills..."
              value={filters.search}
              onChange={(e) => handleFilterChange("search", e.target.value)}
              className="pl-4 pr-4 py-2"
            />
          </div>
          
          <div className="relative">
            <Label className="block text-sm font-medium text-gray-700 mb-2">
              Location
            </Label>
            <Select
              value={filters.location}
              onValueChange={(value) => handleFilterChange("location", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All Cities">All Cities</SelectItem>
                {MOROCCAN_CITIES.map((city) => (
                  <SelectItem key={city} value={city}>
                    {city}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="relative">
            <Label className="block text-sm font-medium text-gray-700 mb-2">
              Category
            </Label>
            <Select
              value={filters.category}
              onValueChange={(value) => handleFilterChange("category", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All Categories">All Categories</SelectItem>
                {JOB_CATEGORIES.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="relative">
            <Label className="block text-sm font-medium text-gray-700 mb-2">
              Salary Range
            </Label>
            <Select
              value={filters.salaryRange}
              onValueChange={(value) => handleFilterChange("salaryRange", value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select salary range" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Any Salary">Any Salary</SelectItem>
                {SALARY_RANGES.map((range) => (
                  <SelectItem key={range} value={range}>
                    {range}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <Button 
              className="bg-primary text-white hover:bg-blue-700"
              onClick={() => onFiltersChange(filters)}
            >
              <Search className="w-4 h-4 mr-2" />
              Search
            </Button>
            <Button variant="outline" onClick={handleReset}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset Filters
            </Button>
          </div>
          
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <span>Sort by:</span>
            <Select onValueChange={onSort}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Most Recent" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="recent">Most Recent</SelectItem>
                <SelectItem value="salary-high">Salary High to Low</SelectItem>
                <SelectItem value="salary-low">Salary Low to High</SelectItem>
                <SelectItem value="relevance">Relevance</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
