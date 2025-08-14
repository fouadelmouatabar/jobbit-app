/* ===================================
 * APPLICATION CONSTANTS
 * ===================================
 * Centralized constants used throughout the application.
 * Includes dropdown options, validation rules, and configuration values.
 */

/**
 * List of major cities in Morocco for location dropdowns
 */
// Major Moroccan cities for the location dropdown
export const MOROCCAN_CITIES = [
  "Casablanca",
  "Rabat",
  "Fez",
  "Marrakech",
  "Agadir",
  "Tangier",
  "Meknes",
  "Oujda",
  "Kenitra",
  "Tetouan",
  "Safi",
  "Mohammedia",
  "Khouribga",
  "El Jadida",
  "Beni Mellal",
  "Nador",
  "Taza",
  "Settat",
  "Berrechid",
  "Khemisset"
] as const;

/**
 * Job categories for classification and filtering
 */
export const JOB_CATEGORIES = [
  "Technology & IT",
  "Marketing & Sales",
  "Finance & Accounting",
  "Human Resources",
  "Engineering",
  "Design & Creative",
  "Healthcare",
  "Education",
  "Operations & Logistics",
  "Customer Service",
  "Legal",
  "Construction",
  "Manufacturing",
  "Retail",
  "Hospitality & Tourism",
  "Media & Communications",
  "Government & Public Sector",
  "Non-Profit",
  "Agriculture",
  "Other"
] as const;

/**
 * Employment types for job postings
 */
export const JOB_TYPES = [
  "Full-time",
  "Part-time", 
  "Contract",
  "Freelance",
  "Internship",
  "Temporary"
] as const;

/**
 * Work arrangement options with labels and values
 */
export const WORK_ARRANGEMENTS = [
  { value: "on-site", label: "Fully On-site" },
  { value: "remote", label: "Remote-friendly" },
  { value: "hybrid", label: "Hybrid" }
] as const;

/**
 * Salary ranges for filtering (in MAD per month)
 */
export const SALARY_RANGES = [
  "Any Salary",
  "Under 5,000 MAD",
  "5,000 - 10,000 MAD",
  "10,000 - 20,000 MAD", 
  "20,000 - 30,000 MAD",
  "30,000 - 50,000 MAD",
  "Over 50,000 MAD"
] as const;

/**
 * Application status options
 */
export const APPLICATION_STATUSES = [
  "pending",
  "accepted", 
  "rejected"
] as const;

/**
 * File upload limits and constraints
 */
export const FILE_UPLOAD_LIMITS = {
  MAX_SIZE: 5 * 1024 * 1024, // 5MB in bytes
  AVATAR_TYPES: ['image/jpeg', 'image/png', 'image/gif'],
  CV_TYPES: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  ATTACHMENT_TYPES: ['image/jpeg', 'image/png', 'image/gif', 'application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document']
} as const;

/**
 * UI and UX configuration
 */
export const UI_CONFIG = {
  JOBS_PER_PAGE: 12,
  MESSAGES_PER_PAGE: 50,
  APPLICATIONS_PER_PAGE: 10,
  DEBOUNCE_DELAY: 300, // ms for search input
  TOAST_DURATION: 5000, // ms for toast notifications
  SESSION_TIMEOUT: 24 * 60 * 60 * 1000 // 24 hours in ms
} as const;

/**
 * API endpoints configuration
 */
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/api/auth/login',
    REGISTER: '/api/auth/register',
    ME: '/api/auth/me'
  },
  JOBS: {
    BASE: '/api/jobs',
    EMPLOYER: '/api/employer/jobs'
  },
  APPLICATIONS: {
    BASE: '/api/applications',
    USER: '/api/applications/user',
    JOB: (jobId: number) => `/api/applications/job/${jobId}`
  },
  BOOKMARKS: '/api/bookmarks',
  CONVERSATIONS: '/api/conversations',
  MESSAGES: (conversationId: number) => `/api/conversations/${conversationId}/messages`,
  USERS: {
    PROFILE: '/api/users/profile'
  }
} as const;