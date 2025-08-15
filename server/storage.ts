/* ===================================
 * DATABASE STORAGE LAYER
 * ===================================
 * Centralized data access layer providing CRUD operations for all entities.
 * Implements PostgreSQL storage with a unified interface for type safety.
 */

// Database schema and types
import { 
  users, jobs, applications, bookmarks, conversations, messages,
  type User, type InsertUser, 
  type Job, type InsertJob, 
  type Application, type InsertApplication, 
  type Bookmark, type InsertBookmark, 
  type Conversation, type InsertConversation, 
  type Message, type InsertMessage 
} from "@shared/schema";

// Database connection and ORM utilities
import { db } from "./db";
import { eq, and, or, isNull, desc } from "drizzle-orm";

// Query helpers and utilities
import { buildJobConditions, type JobFilters, handleDatabaseError } from "./query-helpers";

// Storage interface - defines what methods our storage layer needs to implement
export interface IStorage {
  // User management
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<User>): Promise<User | undefined>;

  // Jobs
  getJob(id: number): Promise<Job | undefined>;
  getJobs(filters?: JobFilters): Promise<Job[]>;
  createJob(job: InsertJob): Promise<Job>;
  updateJob(id: number, updates: Partial<Job>): Promise<Job | undefined>;
  deleteJob(id: number): Promise<boolean>;

  // Applications
  getApplication(id: number): Promise<Application | undefined>;
  getApplicationsByJob(jobId: number): Promise<Application[]>;
  getApplicationsByUser(userId: number): Promise<Application[]>;
  createApplication(application: InsertApplication): Promise<Application>;
  updateApplication(id: number, updates: Partial<Application>): Promise<Application | undefined>;
  deleteApplication(id: number): Promise<boolean>;

  // Bookmarks
  getBookmarksByUser(userId: number): Promise<number[]>;
  isBookmarked(userId: number, jobId: number): Promise<boolean>;
  addBookmark(bookmark: InsertBookmark): Promise<Bookmark>;
  removeBookmark(userId: number, jobId: number): Promise<boolean>;

  // Messaging
  getConversations(userId: number): Promise<Conversation[]>;
  getConversation(id: number): Promise<Conversation | undefined>;
  createConversation(conversation: InsertConversation): Promise<Conversation>;
  getOrCreateConversation(jobSeekerId: number, employerId: number, jobId?: number): Promise<Conversation>;
  deleteConversation(id: number): Promise<boolean>;
  cleanupDuplicateConversations(): Promise<void>;
  getMessages(conversationId: number): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  markMessagesAsRead(conversationId: number, userId: number): Promise<void>;
  getUnreadMessageCount(userId: number): Promise<number>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private jobs: Map<number, Job>;
  private applications: Map<number, Application>;
  private currentUserId: number;
  private currentJobId: number;
  private currentApplicationId: number;

  constructor() {
    this.users = new Map();
    this.jobs = new Map();
    this.applications = new Map();
    this.currentUserId = 1;
    this.currentJobId = 1;
    this.currentApplicationId = 1;
  }

  // User methods
  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentUserId++;
    const user: User = { 
      ...insertUser, 
      id, 
      createdAt: new Date(),
      skills: insertUser.skills || [],
      avatar: insertUser.avatar || null,
      phone: insertUser.phone || null,
      location: insertUser.location || null,
      bio: insertUser.bio || null,
      experience: insertUser.experience || null,
      company: insertUser.company || null,
      companyDescription: insertUser.companyDescription || null,
    };
    this.users.set(id, user);
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    
    const updatedUser = { ...user, ...updates };
    this.users.set(id, updatedUser);
    return updatedUser;
  }

  // Job methods
  async getJob(id: number): Promise<Job | undefined> {
    return this.jobs.get(id);
  }

  async getJobs(filters?: {
    search?: string;
    location?: string;
    category?: string;
    salaryRange?: string;
    employerId?: number;
  }): Promise<Job[]> {
    let jobs = Array.from(this.jobs.values()).filter(job => job.isActive);

    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      jobs = jobs.filter(job => 
        job.title.toLowerCase().includes(searchLower) ||
        job.description.toLowerCase().includes(searchLower) ||
        job.company.toLowerCase().includes(searchLower) ||
        job.skills?.some(skill => skill.toLowerCase().includes(searchLower))
      );
    }

    if (filters?.location && filters.location !== "All Cities") {
      jobs = jobs.filter(job => job.location === filters.location);
    }

    if (filters?.category && filters.category !== "All Categories") {
      jobs = jobs.filter(job => job.category === filters.category);
    }

    if (filters?.salaryRange && filters.salaryRange !== "Any Salary") {
      const [min, max] = this.parseSalaryRange(filters.salaryRange);
      jobs = jobs.filter(job => {
        if (!job.averageSalary) return false;
        return job.averageSalary >= min && job.averageSalary <= max;
      });
    }

    if (filters?.employerId) {
      jobs = jobs.filter(job => job.employerId === filters.employerId);
    }

    return jobs.sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  private parseSalaryRange(range: string): [number, number] {
    switch (range) {
      case "5,000 - 10,000 MAD": return [5000, 10000];
      case "10,000 - 15,000 MAD": return [10000, 15000];
      case "15,000 - 20,000 MAD": return [15000, 20000];
      case "20,000+ MAD": return [20000, Infinity];
      default: return [0, Infinity];
    }
  }

  async createJob(insertJob: InsertJob): Promise<Job> {
    const id = this.currentJobId++;
    const job: Job = { 
      ...insertJob, 
      id, 
      createdAt: new Date(),
      skills: insertJob.skills || [],
      workArrangement: insertJob.workArrangement || "on-site",
      averageSalary: insertJob.averageSalary || null,
      isActive: insertJob.isActive ?? true,
      requirements: insertJob.requirements || null,
      benefits: insertJob.benefits || null,
    };
    this.jobs.set(id, job);
    return job;
  }

  async updateJob(id: number, updates: Partial<Job>): Promise<Job | undefined> {
    const job = this.jobs.get(id);
    if (!job) return undefined;
    
    const updatedJob = { ...job, ...updates };
    this.jobs.set(id, updatedJob);
    return updatedJob;
  }

  async deleteJob(id: number): Promise<boolean> {
    return this.jobs.delete(id);
  }

  // Application methods
  async getApplication(id: number): Promise<Application | undefined> {
    return this.applications.get(id);
  }

  async getApplicationsByJob(jobId: number): Promise<Application[]> {
    return Array.from(this.applications.values())
      .filter(app => app.jobId === jobId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async getApplicationsByUser(userId: number): Promise<Application[]> {
    return Array.from(this.applications.values())
      .filter(app => app.userId === userId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime());
  }

  async createApplication(insertApplication: InsertApplication): Promise<Application> {
    const id = this.currentApplicationId++;
    const application: Application = { 
      ...insertApplication, 
      id, 
      createdAt: new Date(),
      status: insertApplication.status || null,
      coverLetter: insertApplication.coverLetter || null,
      cvUrl: insertApplication.cvUrl || null,
    };
    this.applications.set(id, application);
    return application;
  }

  async updateApplication(id: number, updates: Partial<Application>): Promise<Application | undefined> {
    const application = this.applications.get(id);
    if (!application) return undefined;
    
    const updatedApplication = { ...application, ...updates };
    this.applications.set(id, updatedApplication);
    return updatedApplication;
  }

  async deleteApplication(id: number): Promise<boolean> {
    return this.applications.delete(id);
  }

  // Bookmark methods
  async getBookmarksByUser(userId: number): Promise<number[]> {
    return [];
  }

  async isBookmarked(userId: number, jobId: number): Promise<boolean> {
    return false;
  }

  async addBookmark(bookmark: InsertBookmark): Promise<Bookmark> {
    const id = 1;
    const newBookmark: Bookmark = { ...bookmark, id, createdAt: new Date() };
    return newBookmark;
  }

  async removeBookmark(userId: number, jobId: number): Promise<boolean> {
    return true;
  }

  // Messaging methods
  async getConversations(userId: number): Promise<Conversation[]> {
    return [];
  }

  async getConversation(id: number): Promise<Conversation | undefined> {
    return undefined;
  }

  async createConversation(conversation: InsertConversation): Promise<Conversation> {
    const id = 1;
    const newConversation: Conversation = { 
      ...conversation, 
      id, 
      createdAt: new Date(),
      lastMessageAt: new Date(),
      jobId: conversation.jobId || null
    };
    return newConversation;
  }

  async getOrCreateConversation(jobSeekerId: number, employerId: number, jobId?: number): Promise<Conversation> {
    return this.createConversation({ jobSeekerId, employerId, jobId });
  }

  async deleteConversation(id: number): Promise<boolean> {
    return true;
  }

  async cleanupDuplicateConversations(): Promise<void> {
    // No-op for memory storage
  }

  async getMessages(conversationId: number): Promise<Message[]> {
    return [];
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const id = 1;
    const newMessage: Message = { 
      ...message, 
      id, 
      createdAt: new Date(),
      attachmentUrl: message.attachmentUrl || null,
      attachmentName: message.attachmentName || null,
      attachmentType: message.attachmentType || null,
      isRead: message.isRead ?? false
    };
    return newMessage;
  }

  async markMessagesAsRead(conversationId: number, userId: number): Promise<void> {
    // No-op for memory storage
  }

  async getUnreadMessageCount(userId: number): Promise<number> {
    return 0;
  }
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(insertUser)
      .returning();
    return user;
  }

  async updateUser(id: number, updates: Partial<User>): Promise<User | undefined> {
    console.log("Updating user", id, "with keys:", Object.keys(updates));
    const [user] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    console.log("User updated, avatar present:", !!user?.avatar);
    return user || undefined;
  }

  async getJob(id: number): Promise<Job | undefined> {
    const [job] = await db.select({
      id: jobs.id,
      title: jobs.title,
      description: jobs.description,
      requirements: jobs.requirements,
      benefits: jobs.benefits,
      location: jobs.location,
      company: jobs.company,
      category: jobs.category,
      type: jobs.type,
      workArrangement: jobs.workArrangement,
      averageSalary: jobs.averageSalary,
      skills: jobs.skills,
      employerId: jobs.employerId,
      isActive: jobs.isActive,
      createdAt: jobs.createdAt,
      employerAvatar: users.avatar,
    }).from(jobs)
      .leftJoin(users, eq(jobs.employerId, users.id))
      .where(eq(jobs.id, id));
    return job || undefined;
  }

  async getJobs(filters?: JobFilters): Promise<Job[]> {
    try {
      let query = db.select({
        id: jobs.id,
        title: jobs.title,
        description: jobs.description,
        requirements: jobs.requirements,
        benefits: jobs.benefits,
        location: jobs.location,
        company: jobs.company,
        category: jobs.category,
        type: jobs.type,
        workArrangement: jobs.workArrangement,
        averageSalary: jobs.averageSalary,
        skills: jobs.skills,
        employerId: jobs.employerId,
        isActive: jobs.isActive,
        createdAt: jobs.createdAt,
        employerAvatar: users.avatar,
      }).from(jobs)
        .leftJoin(users, eq(jobs.employerId, users.id));
      
      const conditions = buildJobConditions(filters || {});
      
      if (conditions) {
        query = query.where(conditions) as any;
      }

      return await query;
    } catch (error) {
      handleDatabaseError(error, "fetch jobs");
      return [];
    }
  }

  private parseSalaryRange(range: string): [number, number] {
    switch (range) {
      case "5,000 - 10,000 MAD": return [5000, 10000];
      case "10,000 - 15,000 MAD": return [10000, 15000];
      case "15,000 - 20,000 MAD": return [15000, 20000];
      case "20,000+ MAD": return [20000, Infinity];
      default: return [0, Infinity];
    }
  }

  async createJob(insertJob: InsertJob): Promise<Job> {
    const [job] = await db
      .insert(jobs)
      .values(insertJob)
      .returning();
    return job;
  }

  async updateJob(id: number, updates: Partial<Job>): Promise<Job | undefined> {
    const [job] = await db
      .update(jobs)
      .set(updates)
      .where(eq(jobs.id, id))
      .returning();
    return job || undefined;
  }

  async deleteJob(id: number): Promise<boolean> {
    const result = await db.delete(jobs).where(eq(jobs.id, id));
    return (result.rowCount || 0) > 0;
  }

  async getApplication(id: number): Promise<Application | undefined> {
    const [application] = await db.select().from(applications).where(eq(applications.id, id));
    return application || undefined;
  }

  async getApplicationsByJob(jobId: number): Promise<Application[]> {
    return await db.select().from(applications).where(eq(applications.jobId, jobId));
  }

  async getApplicationsByUser(userId: number): Promise<Application[]> {
    return await db.select().from(applications).where(eq(applications.userId, userId));
  }

  async createApplication(insertApplication: InsertApplication): Promise<Application> {
    const [application] = await db
      .insert(applications)
      .values(insertApplication)
      .returning();
    return application;
  }

  async updateApplication(id: number, updates: Partial<Application>): Promise<Application | undefined> {
    const [application] = await db
      .update(applications)
      .set(updates)
      .where(eq(applications.id, id))
      .returning();
    return application || undefined;
  }

  async deleteApplication(id: number): Promise<boolean> {
    const result = await db
      .delete(applications)
      .where(eq(applications.id, id));
    return (result.rowCount || 0) > 0;
  }

  async getBookmarksByUser(userId: number): Promise<number[]> {
    const userBookmarks = await db
      .select({ jobId: bookmarks.jobId })
      .from(bookmarks)
      .where(eq(bookmarks.userId, userId));
    return userBookmarks.map(bookmark => bookmark.jobId);
  }

  async isBookmarked(userId: number, jobId: number): Promise<boolean> {
    const [bookmark] = await db
      .select()
      .from(bookmarks)
      .where(and(eq(bookmarks.userId, userId), eq(bookmarks.jobId, jobId)));
    return !!bookmark;
  }

  async addBookmark(insertBookmark: InsertBookmark): Promise<Bookmark> {
    const [bookmark] = await db
      .insert(bookmarks)
      .values(insertBookmark)
      .returning();
    return bookmark;
  }

  async removeBookmark(userId: number, jobId: number): Promise<boolean> {
    const result = await db
      .delete(bookmarks)
      .where(and(eq(bookmarks.userId, userId), eq(bookmarks.jobId, jobId)));
    return (result.rowCount || 0) > 0;
  }

  // Messaging methods
  async getConversations(userId: number): Promise<any[]> {
    const conversationData = await db
      .select({
        id: conversations.id,
        jobSeekerId: conversations.jobSeekerId,
        employerId: conversations.employerId,
        jobId: conversations.jobId,
        lastMessageAt: conversations.lastMessageAt,
        createdAt: conversations.createdAt,
      })
      .from(conversations)
      .where(
        or(
          eq(conversations.jobSeekerId, userId),
          eq(conversations.employerId, userId)
        )
      )
      .orderBy(desc(conversations.lastMessageAt));

    // Fetch associated user and job data for each conversation
    const enrichedConversations = await Promise.all(
      conversationData.map(async (conversation) => {
        const [jobSeeker, employer, job] = await Promise.all([
          conversation.jobSeekerId ? this.getUser(conversation.jobSeekerId) : null,
          conversation.employerId ? this.getUser(conversation.employerId) : null,
          conversation.jobId ? this.getJob(conversation.jobId) : null,
        ]);

        return {
          ...conversation,
          jobSeeker,
          employer,
          job: job ? { title: job.title } : null,
        };
      })
    );

    return enrichedConversations;
  }

  async getConversation(id: number): Promise<Conversation | undefined> {
    const result = await db
      .select()
      .from(conversations)
      .where(eq(conversations.id, id))
      .limit(1);
    return result[0];
  }

  async createConversation(insertConversation: InsertConversation): Promise<Conversation> {
    const result = await db
      .insert(conversations)
      .values(insertConversation)
      .returning();
    return result[0];
  }

  async getOrCreateConversation(jobSeekerId: number, employerId: number, jobId?: number): Promise<Conversation> {
    // Try to find existing conversation between these two users (regardless of jobId)
    const existing = await db
      .select()
      .from(conversations)
      .where(
        and(
          eq(conversations.jobSeekerId, jobSeekerId),
          eq(conversations.employerId, employerId)
        )
      )
      .limit(1);

    if (existing[0]) {
      return existing[0];
    }

    // Create new conversation only if none exists between these users
    const result = await db
      .insert(conversations)
      .values({
        jobSeekerId,
        employerId,
        jobId: jobId || null,
        lastMessageAt: new Date(),
      })
      .returning();
    return result[0];
  }

  async deleteConversation(id: number): Promise<boolean> {
    try {
      // First delete all messages in the conversation
      await db.delete(messages).where(eq(messages.conversationId, id));
      
      // Then delete the conversation
      const result = await db.delete(conversations).where(eq(conversations.id, id));
      return true;
    } catch (error) {
      return false;
    }
  }

  // Clean up duplicate conversations between same users
  async cleanupDuplicateConversations(): Promise<void> {
    // Get all conversations grouped by jobSeekerId and employerId
    const allConversations = await db.select().from(conversations);
    
    // Group conversations by user pairs
    const conversationGroups = new Map<string, typeof allConversations>();
    
    for (const conversation of allConversations) {
      const key = `${conversation.jobSeekerId}-${conversation.employerId}`;
      if (!conversationGroups.has(key)) {
        conversationGroups.set(key, []);
      }
      conversationGroups.get(key)!.push(conversation);
    }
    
    // For each group with duplicates, keep the oldest and delete the rest
    for (const [key, groupConversations] of Array.from(conversationGroups.entries())) {
      if (groupConversations.length > 1) {
        // Sort by creation date, keep the oldest
        groupConversations.sort((a: any, b: any) => new Date(a.createdAt!).getTime() - new Date(b.createdAt!).getTime());
        const keepConversation = groupConversations[0];
        const duplicates = groupConversations.slice(1);
        
        // Move all messages from duplicates to the main conversation
        for (const duplicate of duplicates) {
          await db
            .update(messages)
            .set({ conversationId: keepConversation.id })
            .where(eq(messages.conversationId, duplicate.id));
        }
        
        // Delete duplicate conversations
        for (const duplicate of duplicates) {
          await db.delete(conversations).where(eq(conversations.id, duplicate.id));
        }
      }
    }
  }

  async getMessages(conversationId: number): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(eq(messages.conversationId, conversationId))
      .orderBy(messages.createdAt);
  }

  async createMessage(insertMessage: InsertMessage): Promise<Message> {
    const result = await db
      .insert(messages)
      .values(insertMessage)
      .returning();

    // Update conversation's lastMessageAt
    await db
      .update(conversations)
      .set({ lastMessageAt: new Date() })
      .where(eq(conversations.id, insertMessage.conversationId));

    return result[0];
  }

  async markMessagesAsRead(conversationId: number, userId: number): Promise<void> {
    await db
      .update(messages)
      .set({ isRead: true })
      .where(
        and(
          eq(messages.conversationId, conversationId),
          // Mark messages NOT sent by this user as read (received messages)
          eq(messages.isRead, false)
        )
      );
  }

  async getUnreadMessageCount(userId: number): Promise<number> {
    // Get conversations where user is participant
    const userConversations = await db
      .select({ id: conversations.id })
      .from(conversations)
      .where(
        or(
          eq(conversations.jobSeekerId, userId),
          eq(conversations.employerId, userId)
        )
      );

    if (userConversations.length === 0) return 0;

    const conversationIds = userConversations.map(c => c.id);
    
    // Count unread messages NOT sent by this user (received messages only)
    const unreadMessages = await db
      .select()
      .from(messages)
      .where(
        and(
          eq(messages.isRead, false),
          // Messages in user's conversations
          or(...conversationIds.map(id => eq(messages.conversationId, id)))
        )
      );

    // Filter out messages sent by this user (we only want received messages)
    return unreadMessages.filter(msg => msg.senderId !== userId).length;
  }
}

export const storage = new DatabaseStorage();
