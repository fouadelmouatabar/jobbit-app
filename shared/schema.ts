/* ===================================
 * DATABASE SCHEMA DEFINITIONS
 * ===================================
 * Centralized schema definitions for all database models.
 * Includes Drizzle ORM schema definitions and Zod validation schemas.
 */

// Database model utilities
import { pgTable, serial, text, timestamp, boolean, integer, varchar, unique } from "drizzle-orm/pg-core";
import { z } from "zod";

/* ===================================
 * DRIZZLE ORM SCHEMA DEFINITIONS
 * ===================================
 */

/**
 * Users table - Stores user accounts for both job seekers and employers
 * Supports role-based fields with optional company information for employers
 */
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  password: varchar('password', { length: 255 }).notNull(),
  firstName: varchar('first_name', { length: 100 }).notNull(),
  lastName: varchar('last_name', { length: 100 }).notNull(),
  role: varchar('role', { length: 20 }).notNull(), // 'job_seeker', 'employer'
  phone: varchar('phone', { length: 20 }),
  location: varchar('location', { length: 100 }),
  bio: text('bio'),
  skills: text('skills').array(), // Job seeker skills
  experience: text('experience'), // Job seeker experience level
  company: varchar('company', { length: 200 }), // Employer company name
  companyDescription: text('company_description'), // Employer company details
  avatar: text('avatar'), // Base64 encoded profile image
  createdAt: timestamp('created_at').defaultNow(),
});

export const jobs = pgTable('jobs', {
  id: serial('id').primaryKey(),
  title: varchar('title', { length: 200 }).notNull(),
  description: text('description').notNull(),
  requirements: text('requirements'),
  benefits: text('benefits'),
  company: varchar('company', { length: 200 }).notNull(),
  location: varchar('location', { length: 100 }).notNull(),
  category: varchar('category', { length: 50 }).notNull(),
  type: varchar('type', { length: 20 }).notNull(), // 'full-time', 'part-time', 'contract'
  workArrangement: varchar('work_arrangement', { length: 20 }).notNull().default('on-site'), // 'remote', 'hybrid', 'on-site'
  averageSalary: integer('average_salary'),
  skills: text('skills').array(),
  employerId: integer('employer_id').notNull(),
  isActive: boolean('is_active').default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const applications = pgTable('applications', {
  id: serial('id').primaryKey(),
  jobId: integer('job_id').notNull(),
  userId: integer('user_id').notNull(),
  firstName: varchar('first_name', { length: 100 }).notNull(),
  lastName: varchar('last_name', { length: 100 }).notNull(),
  email: varchar('email', { length: 255 }).notNull(),
  phone: varchar('phone', { length: 20 }).notNull(),
  coverLetter: text('cover_letter'),
  cvUrl: text('cv_url'),
  status: varchar('status', { length: 20 }).default('pending'), // 'pending', 'reviewed', 'accepted', 'rejected'
  createdAt: timestamp('created_at').defaultNow(),
});

export const bookmarks = pgTable('bookmarks', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').notNull(),
  jobId: integer('job_id').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => {
  return {
    uniqueUserJob: unique().on(table.userId, table.jobId),
  };
});

export const conversations = pgTable('conversations', {
  id: serial('id').primaryKey(),
  jobSeekerId: integer('job_seeker_id').notNull(),
  employerId: integer('employer_id').notNull(),
  jobId: integer('job_id'),
  lastMessageAt: timestamp('last_message_at').defaultNow(),
  createdAt: timestamp('created_at').defaultNow(),
}, (table) => {
  return {
    uniqueJobSeekerEmployer: unique().on(table.jobSeekerId, table.employerId),
  };
});

export const messages = pgTable('messages', {
  id: serial('id').primaryKey(),
  conversationId: integer('conversation_id').notNull(),
  senderId: integer('sender_id').notNull(),
  content: text('content').notNull(),
  attachmentUrl: text('attachment_url'),
  attachmentName: varchar('attachment_name', { length: 255 }),
  attachmentType: varchar('attachment_type', { length: 50 }),
  isRead: boolean('is_read').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

/* ===================================
 * ZOD VALIDATION SCHEMAS
 * ===================================
 */

export const insertUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  role: z.enum(['job_seeker', 'employer']),
  phone: z.string().optional(),
  location: z.string().optional(),
  bio: z.string().optional(),
  skills: z.array(z.string()).optional(),
  experience: z.string().optional(),
  company: z.string().optional(),
  companyDescription: z.string().optional(),
  avatar: z.string().optional(),
});

export const insertJobSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  requirements: z.string().optional(),
  benefits: z.string().optional(),
  company: z.string().min(1),
  location: z.string().min(1),
  category: z.string().min(1),
  type: z.string().min(1),
  workArrangement: z.string().default("on-site"),
  averageSalary: z.number().optional(),
  skills: z.array(z.string()).optional(),
  employerId: z.number(), // integer ID
  isActive: z.boolean().default(true),
});

export const insertApplicationSchema = z.object({
  jobId: z.number(), // integer ID
  userId: z.number(), // integer ID
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  coverLetter: z.string().optional(),
  cvUrl: z.string().optional(),
  status: z.enum(['pending', 'reviewed', 'accepted', 'rejected']).default('pending'),
});

export const insertBookmarkSchema = z.object({
  userId: z.number(), // integer ID
  jobId: z.number(), // integer ID
});

export const insertConversationSchema = z.object({
  jobSeekerId: z.number(), // integer ID
  employerId: z.number(), // integer ID
  jobId: z.number().optional(), // integer ID
});

export const insertMessageSchema = z.object({
  conversationId: z.number(), // integer ID
  senderId: z.number(), // integer ID
  content: z.string().min(1),
  attachmentUrl: z.string().optional(),
  attachmentName: z.string().optional(),
  attachmentType: z.string().optional(),
  isRead: z.boolean().default(false),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

/* ===================================
 * TYPESCRIPT TYPES
 * ===================================
 */

// Drizzle inferred types
export type UserDocument = typeof users.$inferSelect;
export type JobDocument = typeof jobs.$inferSelect;
export type ApplicationDocument = typeof applications.$inferSelect;
export type BookmarkDocument = typeof bookmarks.$inferSelect;
export type ConversationDocument = typeof conversations.$inferSelect;
export type MessageDocument = typeof messages.$inferSelect;

// Insert types for creating new records
export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertJob = z.infer<typeof insertJobSchema>;
export type InsertApplication = z.infer<typeof insertApplicationSchema>;
export type InsertBookmark = z.infer<typeof insertBookmarkSchema>;
export type InsertConversation = z.infer<typeof insertConversationSchema>;
export type InsertMessage = z.infer<typeof insertMessageSchema>;
export type LoginData = z.infer<typeof loginSchema>;

// For compatibility with existing frontend code
export type User = UserDocument;
export type Job = JobDocument & {
  employerAvatar?: string | null;
};
export type Application = ApplicationDocument;
export type Bookmark = BookmarkDocument;
export type Conversation = ConversationDocument;
export type Message = MessageDocument;