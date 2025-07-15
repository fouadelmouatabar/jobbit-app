/* ===================================
 * QUERY HELPERS
 * ===================================
 * MongoDB query helpers for consistent filtering and error handling
 */

export interface JobFilters {
  search?: string;
  location?: string;
  category?: string;
  salaryRange?: string;
  employerId?: string;
}

export function buildJobConditions(filters: JobFilters) {
  const conditions: any = { isActive: true };

  if (filters.search) {
    conditions.$or = [
      { title: { $regex: filters.search, $options: 'i' } },
      { description: { $regex: filters.search, $options: 'i' } },
      { requirements: { $regex: filters.search, $options: 'i' } },
      { skills: { $in: [new RegExp(filters.search, 'i')] } },
    ];
  }

  if (filters.location && filters.location !== "All Cities") {
    conditions.location = { $regex: filters.location, $options: 'i' };
  }

  if (filters.category && filters.category !== "All Categories") {
    conditions.category = filters.category;
  }

  if (filters.employerId) {
    conditions.employerId = filters.employerId;
  }

  if (filters.salaryRange && filters.salaryRange !== "Any Salary") {
    const [min, max] = parseSalaryRange(filters.salaryRange);
    if (min > 0 || max < Infinity) {
      conditions.averageSalary = {};
      if (min > 0) conditions.averageSalary.$gte = min;
      if (max < Infinity) conditions.averageSalary.$lte = max;
    }
  }

  return conditions;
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
      // Handle frontend format like "5,000 - 10,000 MAD"
      const cleanRange = range.replace(/[^\d\s-]/g, '').trim();
      
      if (cleanRange.includes('-')) {
        const [minStr, maxStr] = cleanRange.split('-').map(s => s.trim());
        return [parseInt(minStr) || 0, parseInt(maxStr) || Infinity];
      }
      
      return [0, Infinity];
  }
}

export function handleDatabaseError(error: any, operation: string): never {
  console.error(`Database error during ${operation}:`, error);
  throw new Error(`Failed to ${operation}`);
}