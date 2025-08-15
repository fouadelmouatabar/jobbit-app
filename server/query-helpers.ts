import { and, eq, like, gte, lte, ilike, or, sql } from "drizzle-orm";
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
    // Case-insensitive search across title, description, and company
    const searchTerm = filters.search.toLowerCase();
    conditions.push(
      or(
        sql`LOWER(${jobs.title}) LIKE ${`%${searchTerm}%`}`,
        sql`LOWER(${jobs.description}) LIKE ${`%${searchTerm}%`}`,
        sql`LOWER(${jobs.company}) LIKE ${`%${searchTerm}%`}`
      )
    );
  }
  if (filters.location && filters.location !== "All Cities") {
    conditions.push(eq(jobs.location, filters.location));
  }
  if (filters.category && filters.category !== "All Categories") {
    conditions.push(eq(jobs.category, filters.category));
  }
  if (filters.employerId) {
    conditions.push(eq(jobs.employerId, filters.employerId));
  }
  if (filters.salaryRange && filters.salaryRange !== "Any Salary") {
    const [min, max] = parseSalaryRange(filters.salaryRange);
    if (min > 0) conditions.push(gte(jobs.averageSalary, min));
    if (max < Infinity) conditions.push(lte(jobs.averageSalary, max));
  }

  return conditions.length > 0 ? and(...conditions) : undefined;
}

export function parseSalaryRange(range: string): [number, number] {
  switch (range) {
    case "5,000 - 10,000 MAD":
      return [5000, 10000];
    case "10,000 - 15,000 MAD":
      return [10000, 15000];
    case "15,000 - 20,000 MAD":
      return [15000, 20000];
    case "20,000+ MAD":
      return [20000, Infinity];
    case "Any Salary":
      return [0, Infinity];
    default:
      return [0, Infinity];
  }
}

export function handleDatabaseError(error: any, operation: string) {
  console.error(`Database error during ${operation}:`, error);
  throw new Error(`Failed to ${operation}`);
}