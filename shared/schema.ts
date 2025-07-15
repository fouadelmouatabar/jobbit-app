/* ===================================
 * DATABASE SCHEMA DEFINITIONS
 * ===================================
 * Centralized schema definitions for all database models.
 * Includes Mongoose schema definitions and Zod validation schemas.
 */

// Database model utilities
import { Schema, model, Document } from "mongoose";
import { z } from "zod";

/* ===================================
 * MONGOOSE SCHEMA DEFINITIONS
 * ===================================
 */

/**
 * Users schema - Stores user accounts for both job seekers and employers
 * Supports role-based fields with optional company information for employers
 */
const userSchema = new Schema({
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  role: { type: String, required: true, enum: ['job_seeker', 'employer'] },
  phone: { type: String },
  location: { type: String },
  bio: { type: String },
  skills: [{ type: String }], // Job seeker skills
  experience: { type: String }, // Job seeker experience level
  company: { type: String }, // Employer company name
  companyDescription: { type: String }, // Employer company details
  avatar: { type: String }, // Base64 encoded profile image
  createdAt: { type: Date, default: Date.now },
});

const jobSchema = new Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  requirements: { type: String },
  benefits: { type: String },
  company: { type: String, required: true },
  location: { type: String, required: true },
  category: { type: String, required: true },
  type: { type: String, required: true }, // 'full-time', 'part-time', 'contract'
  workArrangement: { type: String, required: true, default: "on-site" }, // 'remote', 'hybrid', 'on-site'
  averageSalary: { type: Number },
  skills: [{ type: String }],
  employerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
});

const applicationSchema = new Schema({
  jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true },
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  firstName: { type: String, required: true },
  lastName: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  coverLetter: { type: String },
  cvUrl: { type: String },
  status: { type: String, default: "pending", enum: ['pending', 'reviewed', 'accepted', 'rejected'] },
  createdAt: { type: Date, default: Date.now },
});

const bookmarkSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  jobId: { type: Schema.Types.ObjectId, ref: 'Job', required: true },
  createdAt: { type: Date, default: Date.now },
});

// Ensure unique user-job combination for bookmarks
bookmarkSchema.index({ userId: 1, jobId: 1 }, { unique: true });

const conversationSchema = new Schema({
  jobSeekerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  employerId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  jobId: { type: Schema.Types.ObjectId, ref: 'Job' },
  lastMessageAt: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now },
});

// Ensure unique job seeker-employer combination for conversations
conversationSchema.index({ jobSeekerId: 1, employerId: 1 }, { unique: true });

const messageSchema = new Schema({
  conversationId: { type: Schema.Types.ObjectId, ref: 'Conversation', required: true },
  senderId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  attachmentUrl: { type: String },
  attachmentName: { type: String },
  attachmentType: { type: String },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
});

// Export Mongoose models
export const User = model('User', userSchema);
export const Job = model('Job', jobSchema);
export const Application = model('Application', applicationSchema);
export const Bookmark = model('Bookmark', bookmarkSchema);
export const Conversation = model('Conversation', conversationSchema);
export const Message = model('Message', messageSchema);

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
  employerId: z.string(), // ObjectId as string
  isActive: z.boolean().default(true),
});

export const insertApplicationSchema = z.object({
  jobId: z.string(), // ObjectId as string
  userId: z.string(), // ObjectId as string
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  coverLetter: z.string().optional(),
  cvUrl: z.string().optional(),
  status: z.enum(['pending', 'reviewed', 'accepted', 'rejected']).default('pending'),
});

export const insertBookmarkSchema = z.object({
  userId: z.string(), // ObjectId as string
  jobId: z.string(), // ObjectId as string
});

export const insertConversationSchema = z.object({
  jobSeekerId: z.string(), // ObjectId as string
  employerId: z.string(), // ObjectId as string
  jobId: z.string().optional(), // ObjectId as string
});

export const insertMessageSchema = z.object({
  conversationId: z.string(), // ObjectId as string
  senderId: z.string(), // ObjectId as string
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

export interface UserDocument extends Document {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: 'job_seeker' | 'employer';
  phone?: string;
  location?: string;
  bio?: string;
  skills?: string[];
  experience?: string;
  company?: string;
  companyDescription?: string;
  avatar?: string;
  createdAt: Date;
}

export interface JobDocument extends Document {
  title: string;
  description: string;
  requirements?: string;
  benefits?: string;
  company: string;
  location: string;
  category: string;
  type: string;
  workArrangement: string;
  averageSalary?: number;
  skills?: string[];
  employerId: Schema.Types.ObjectId;
  isActive: boolean;
  createdAt: Date;
}

export interface ApplicationDocument extends Document {
  jobId: Schema.Types.ObjectId;
  userId: Schema.Types.ObjectId;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  coverLetter?: string;
  cvUrl?: string;
  status: 'pending' | 'reviewed' | 'accepted' | 'rejected';
  createdAt: Date;
}

export interface BookmarkDocument extends Document {
  userId: Schema.Types.ObjectId;
  jobId: Schema.Types.ObjectId;
  createdAt: Date;
}

export interface ConversationDocument extends Document {
  jobSeekerId: Schema.Types.ObjectId;
  employerId: Schema.Types.ObjectId;
  jobId?: Schema.Types.ObjectId;
  lastMessageAt: Date;
  createdAt: Date;
}

export interface MessageDocument extends Document {
  conversationId: Schema.Types.ObjectId;
  senderId: Schema.Types.ObjectId;
  content: string;
  attachmentUrl?: string;
  attachmentName?: string;
  attachmentType?: string;
  isRead: boolean;
  createdAt: Date;
}

// Export types for use in frontend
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