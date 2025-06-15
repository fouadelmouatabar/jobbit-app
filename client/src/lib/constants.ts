export const MOROCCAN_CITIES = [
  "Casablanca",
  "Rabat",
  "Marrakech",
  "Fez",
  "Tangier",
  "Agadir",
  "Meknes",
  "Oujda",
  "Kenitra",
  "Tetouan",
];

export const JOB_CATEGORIES = [
  "Technology",
  "Marketing",
  "Finance",
  "Healthcare",
  "Education",
  "Engineering",
  "Sales",
  "Human Resources",
  "Design",
  "Customer Service",
];

export const JOB_TYPES = [
  "Full-time",
  "Part-time",
  "Contract",
  "Internship",
];

export const WORK_ARRANGEMENTS = [
  { value: "on-site", label: "Fully On-site" },
  { value: "remote", label: "Remote-friendly" },
  { value: "hybrid", label: "Hybrid" }
];

export const SALARY_RANGES = [
  "5,000 - 10,000 MAD",
  "10,000 - 15,000 MAD",
  "15,000 - 20,000 MAD",
  "20,000+ MAD",
];

export const APPLICATION_STATUS = {
  PENDING: "pending",
  REVIEWED: "reviewed",
  ACCEPTED: "accepted",
  REJECTED: "rejected",
} as const;

export const formatSalary = (averageSalary?: number | null) => {
  if (averageSalary === null || averageSalary === undefined || averageSalary <= 0) return "Salary not specified";
  return `${averageSalary.toLocaleString()} MAD/month`;
};

export const formatDate = (date: Date | string) => {
  return new Date(date).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export const formatRelativeTime = (date: Date | string) => {
  const now = new Date();
  const past = new Date(date);
  
  // Reset time to start of day for accurate day comparison
  const nowDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const pastDate = new Date(past.getFullYear(), past.getMonth(), past.getDate());
  
  const diffInMs = nowDate.getTime() - pastDate.getTime();
  const diffInDays = Math.floor(diffInMs / (1000 * 60 * 60 * 24));
  
  if (diffInDays === 0) return "Today";
  if (diffInDays === 1) return "Yesterday";
  if (diffInDays < 7) return `${diffInDays} days ago`;
  if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`;
  return formatDate(date);
};
