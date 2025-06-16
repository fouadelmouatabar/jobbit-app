import { and, eq, like, gte, lte } from "drizzle-orm";
import { jobs } from "@shared/schema";

export interface JobFilters {
  search?: string;
  location?: string;
  category?: string;
  salaryRange?: string;
  employerId?: number;
}

export function buildJobConditions(filters: JobFilters) {
  const conditions = [];

  if (filters.search) {
    conditions.push(like(jobs.title, `%${filters.search}%`));
  }
  if (filters.location) {
    conditions.push(eq(jobs.location, filters.location));
  }
  if (filters.category) {
    conditions.push(eq(jobs.category, filters.category));
  }
  if (filters.employerId) {
    conditions.push(eq(jobs.employerId, filters.employerId));
  }
  if (filters.salaryRange) {
    const [min, max] = parseSalaryRange(filters.salaryRange);
    if (min > 0) conditions.push(gte(jobs.averageSalary, min));
    if (max < Infinity) conditions.push(lte(jobs.averageSalary, max));
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}

export function parseSalaryRange(range: string): [number, number] {
  switch (range) {
    case "0-5000":
      return [0, 5000];
    case "5000-10000":
      return [5000, 10000];
    case "10000-15000":
      return [10000, 15000];
    case "15000-20000":
      return [15000, 20000];
    case "20000+":
      return [20000, Infinity];
    default:
      return [0, Infinity];
  }
}

export function handleDatabaseError(error: any, operation: string) {
  console.error(`Database error during ${operation}:`, error);
  throw new Error(`Failed to ${operation}`);
}