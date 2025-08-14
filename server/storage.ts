/* ===================================
 * DATABASE STORAGE LAYER
 * ===================================
 * Centralized data access layer providing CRUD operations for all entities.
 * Implements MongoDB storage with Mongoose ODM for type safety.
 */

// Database schema and types
import { 
  users, jobs, applications, bookmarks, conversations, messages,
  type UserDocument, type JobDocument, type ApplicationDocument,
  type BookmarkDocument, type ConversationDocument, type MessageDocument,
  type InsertUser, type InsertJob, type InsertApplication, 
  type InsertBookmark, type InsertConversation, type InsertMessage 
} from "@shared/schema";

// Database utilities
import { db } from "./db";
import { eq, and, desc, asc, like, gte, lte, or, sql } from 'drizzle-orm';
import bcrypt from "bcryptjs";

// Query helpers and utilities
import { buildJobConditions, type JobFilters, handleDatabaseError } from "./query-helpers";

// Storage interface - defines what methods our storage layer needs to implement
export interface IStorage {
  // User management
  getUser(id: string): Promise<UserDocument | undefined>;
  getUserByEmail(email: string): Promise<UserDocument | undefined>;
  createUser(user: InsertUser): Promise<UserDocument>;
  updateUser(id: string, updates: Partial<UserDocument>): Promise<UserDocument | undefined>;

  // Jobs
  getJob(id: string): Promise<JobDocument | undefined>;
  getJobs(filters?: JobFilters): Promise<JobDocument[]>;
  createJob(job: InsertJob): Promise<JobDocument>;
  updateJob(id: string, updates: Partial<JobDocument>): Promise<JobDocument | undefined>;
  deleteJob(id: string): Promise<boolean>;

  // Applications
  getApplication(id: string): Promise<ApplicationDocument | undefined>;
  getApplicationsByJob(jobId: string): Promise<ApplicationDocument[]>;
  getApplicationsByUser(userId: string): Promise<ApplicationDocument[]>;
  createApplication(application: InsertApplication): Promise<ApplicationDocument>;
  updateApplication(id: string, updates: Partial<ApplicationDocument>): Promise<ApplicationDocument | undefined>;
  deleteApplication(id: string): Promise<boolean>;

  // Bookmarks
  getBookmarksByUser(userId: string): Promise<string[]>;
  isBookmarked(userId: string, jobId: string): Promise<boolean>;
  addBookmark(bookmark: InsertBookmark): Promise<BookmarkDocument>;
  removeBookmark(userId: string, jobId: string): Promise<boolean>;

  // Messaging
  getConversations(userId: string): Promise<ConversationDocument[]>;
  getConversation(id: string): Promise<ConversationDocument | undefined>;
  createConversation(conversation: InsertConversation): Promise<ConversationDocument>;
  getOrCreateConversation(jobSeekerId: string, employerId: string, jobId?: string): Promise<ConversationDocument>;
  deleteConversation(id: string): Promise<boolean>;
  cleanupDuplicateConversations(): Promise<void>;
  getMessages(conversationId: string): Promise<MessageDocument[]>;
  createMessage(message: InsertMessage): Promise<MessageDocument>;
  markMessagesAsRead(conversationId: string, userId: string): Promise<void>;
  getUnreadMessageCount(userId: string): Promise<number>;
}

export class DatabaseStorage implements IStorage {
  // User management
  async getUser(id: string): Promise<UserDocument | undefined> {
    try {
      const result = await db.select().from(users).where(eq(users.id, parseInt(id)));
      return result[0] || undefined;
    } catch (error) {
      handleDatabaseError(error, 'getUser');
    }
  }

  async getUserByEmail(email: string): Promise<UserDocument | undefined> {
    try {
      const result = await db.select().from(users).where(eq(users.email, email));
      return result[0] || undefined;
    } catch (error) {
      handleDatabaseError(error, 'getUserByEmail');
    }
  }

  async createUser(insertUser: InsertUser): Promise<UserDocument> {
    try {
      const hashedPassword = await bcrypt.hash(insertUser.password, 10);
      const result = await db.insert(users).values({
        ...insertUser,
        password: hashedPassword,
      }).returning();
      return result[0];
    } catch (error) {
      handleDatabaseError(error, 'createUser');
    }
  }

  async updateUser(id: string, updates: Partial<UserDocument>): Promise<UserDocument | undefined> {
    try {
      const result = await db.update(users)
        .set(updates)
        .where(eq(users.id, parseInt(id)))
        .returning();
      return result[0] || undefined;
    } catch (error) {
      handleDatabaseError(error, 'updateUser');
    }
  }

  // Job management
  async getJob(id: string): Promise<JobDocument | undefined> {
    try {
      const result = await db.select({
        id: jobs.id,
        title: jobs.title,
        description: jobs.description,
        requirements: jobs.requirements,
        benefits: jobs.benefits,
        company: jobs.company,
        location: jobs.location,
        category: jobs.category,
        type: jobs.type,
        workArrangement: jobs.workArrangement,
        averageSalary: jobs.averageSalary,
        skills: jobs.skills,
        employerId: jobs.employerId,
        isActive: jobs.isActive,
        createdAt: jobs.createdAt,
        employerAvatar: users.avatar,
      })
      .from(jobs)
      .leftJoin(users, eq(jobs.employerId, users.id))
      .where(eq(jobs.id, parseInt(id)));
      
      return result[0] || undefined;
    } catch (error) {
      handleDatabaseError(error, 'getJob');
    }
  }

  async getJobs(filters?: JobFilters): Promise<JobDocument[]> {
    try {
      const conditions = this.buildJobConditions(filters || {});
      const result = await db.select({
        id: jobs.id,
        title: jobs.title,
        description: jobs.description,
        requirements: jobs.requirements,
        benefits: jobs.benefits,
        company: jobs.company,
        location: jobs.location,
        category: jobs.category,
        type: jobs.type,
        workArrangement: jobs.workArrangement,
        averageSalary: jobs.averageSalary,
        skills: jobs.skills,
        employerId: jobs.employerId,
        isActive: jobs.isActive,
        createdAt: jobs.createdAt,
        employerAvatar: users.avatar,
      })
      .from(jobs)
      .leftJoin(users, eq(jobs.employerId, users.id))
      .where(conditions)
      .orderBy(desc(jobs.createdAt));
      
      return result;
    } catch (error) {
      handleDatabaseError(error, 'getJobs');
    }
  }

  private buildJobConditions(filters: JobFilters) {
    const conditions = [eq(jobs.isActive, true)];

    if (filters.search) {
      conditions.push(
        or(
          like(jobs.title, `%${filters.search}%`),
          like(jobs.description, `%${filters.search}%`),
          like(jobs.requirements, `%${filters.search}%`),
          sql`${jobs.skills} @> ARRAY[${filters.search}]`
        )
      );
    }

    if (filters.location) {
      conditions.push(like(jobs.location, `%${filters.location}%`));
    }

    if (filters.category) {
      conditions.push(eq(jobs.category, filters.category));
    }

    if (filters.salaryRange) {
      const [min, max] = this.parseSalaryRange(filters.salaryRange);
      if (min > 0) conditions.push(gte(jobs.averageSalary, min));
      if (max < Infinity) conditions.push(lte(jobs.averageSalary, max));
    }

    if (filters.employerId) {
      conditions.push(eq(jobs.employerId, parseInt(filters.employerId)));
    }

    return and(...conditions);
  }

  private parseSalaryRange(range: string): [number, number] {
    const cleanRange = range.replace(/[^\d\s-]/g, '').trim();
    
    if (cleanRange.includes('-')) {
      const [minStr, maxStr] = cleanRange.split('-').map(s => s.trim());
      return [parseInt(minStr) || 0, parseInt(maxStr) || Infinity];
    }
    
    return [0, Infinity];
  }

  async createJob(insertJob: InsertJob): Promise<JobDocument> {
    try {
      const result = await db.insert(jobs).values(insertJob).returning();
      return result[0];
    } catch (error) {
      handleDatabaseError(error, 'createJob');
    }
  }

  async updateJob(id: string, updates: Partial<JobDocument>): Promise<JobDocument | undefined> {
    try {
      const result = await db.update(jobs)
        .set(updates)
        .where(eq(jobs.id, parseInt(id)))
        .returning();
      return result[0] || undefined;
    } catch (error) {
      handleDatabaseError(error, 'updateJob');
    }
  }

  async deleteJob(id: string): Promise<boolean> {
    try {
      const result = await db.delete(jobs).where(eq(jobs.id, parseInt(id)));
      return result.rowCount > 0;
    } catch (error) {
      handleDatabaseError(error, 'deleteJob');
    }
  }

  // Application management
  async getApplication(id: string): Promise<ApplicationDocument | undefined> {
    try {
      const result = await db.select().from(applications).where(eq(applications.id, parseInt(id)));
      return result[0] || undefined;
    } catch (error) {
      handleDatabaseError(error, 'getApplication');
    }
  }

  async getApplicationsByJob(jobId: string): Promise<ApplicationDocument[]> {
    try {
      const result = await db.select().from(applications)
        .where(eq(applications.jobId, parseInt(jobId)))
        .orderBy(desc(applications.createdAt));
      return result;
    } catch (error) {
      handleDatabaseError(error, 'getApplicationsByJob');
    }
  }

  async getApplicationsByUser(userId: string): Promise<ApplicationDocument[]> {
    try {
      const result = await db.select().from(applications)
        .where(eq(applications.userId, parseInt(userId)))
        .orderBy(desc(applications.createdAt));
      return result;
    } catch (error) {
      handleDatabaseError(error, 'getApplicationsByUser');
    }
  }

  async createApplication(insertApplication: InsertApplication): Promise<ApplicationDocument> {
    try {
      const result = await db.insert(applications).values(insertApplication).returning();
      return result[0];
    } catch (error) {
      handleDatabaseError(error, 'createApplication');
    }
  }

  async updateApplication(id: string, updates: Partial<ApplicationDocument>): Promise<ApplicationDocument | undefined> {
    try {
      const result = await db.update(applications)
        .set(updates)
        .where(eq(applications.id, parseInt(id)))
        .returning();
      return result[0] || undefined;
    } catch (error) {
      handleDatabaseError(error, 'updateApplication');
    }
  }

  async deleteApplication(id: string): Promise<boolean> {
    try {
      const result = await db.delete(applications).where(eq(applications.id, parseInt(id)));
      return result.rowCount > 0;
    } catch (error) {
      handleDatabaseError(error, 'deleteApplication');
    }
  }

  // Bookmark management
  async getBookmarksByUser(userId: string): Promise<string[]> {
    try {
      const result = await db.select({ jobId: bookmarks.jobId })
        .from(bookmarks)
        .where(eq(bookmarks.userId, parseInt(userId)));
      return result.map(bookmark => bookmark.jobId.toString());
    } catch (error) {
      handleDatabaseError(error, 'getBookmarksByUser');
    }
  }

  async isBookmarked(userId: string, jobId: string): Promise<boolean> {
    try {
      const result = await db.select().from(bookmarks)
        .where(and(eq(bookmarks.userId, parseInt(userId)), eq(bookmarks.jobId, parseInt(jobId))));
      return result.length > 0;
    } catch (error) {
      handleDatabaseError(error, 'isBookmarked');
    }
  }

  async addBookmark(insertBookmark: InsertBookmark): Promise<BookmarkDocument> {
    try {
      const result = await db.insert(bookmarks).values(insertBookmark).returning();
      return result[0];
    } catch (error) {
      handleDatabaseError(error, 'addBookmark');
    }
  }

  async removeBookmark(userId: string, jobId: string): Promise<boolean> {
    try {
      const result = await db.delete(bookmarks)
        .where(and(eq(bookmarks.userId, parseInt(userId)), eq(bookmarks.jobId, parseInt(jobId))));
      return result.rowCount > 0;
    } catch (error) {
      handleDatabaseError(error, 'removeBookmark');
    }
  }

  // Messaging system
  async getConversations(userId: string): Promise<ConversationDocument[]> {
    try {
      const result = await db.select().from(conversations)
        .where(or(
          eq(conversations.jobSeekerId, parseInt(userId)),
          eq(conversations.employerId, parseInt(userId))
        ))
        .orderBy(desc(conversations.lastMessageAt));
      return result;
    } catch (error) {
      handleDatabaseError(error, 'getConversations');
    }
  }

  async getConversation(id: string): Promise<ConversationDocument | undefined> {
    try {
      const result = await db.select().from(conversations).where(eq(conversations.id, parseInt(id)));
      return result[0] || undefined;
    } catch (error) {
      handleDatabaseError(error, 'getConversation');
    }
  }

  async createConversation(insertConversation: InsertConversation): Promise<ConversationDocument> {
    try {
      const result = await db.insert(conversations).values(insertConversation).returning();
      return result[0];
    } catch (error) {
      handleDatabaseError(error, 'createConversation');
    }
  }

  async getOrCreateConversation(jobSeekerId: string, employerId: string, jobId?: string): Promise<ConversationDocument> {
    try {
      const existing = await db.select().from(conversations)
        .where(and(
          eq(conversations.jobSeekerId, parseInt(jobSeekerId)),
          eq(conversations.employerId, parseInt(employerId))
        ));

      if (existing.length > 0) {
        return existing[0];
      }

      return await this.createConversation({
        jobSeekerId: parseInt(jobSeekerId),
        employerId: parseInt(employerId),
        jobId: jobId ? parseInt(jobId) : undefined,
      });
    } catch (error) {
      handleDatabaseError(error, 'getOrCreateConversation');
    }
  }

  async deleteConversation(id: string): Promise<boolean> {
    try {
      // Delete all messages in the conversation first
      await db.delete(messages).where(eq(messages.conversationId, parseInt(id)));
      
      // Then delete the conversation
      const result = await db.delete(conversations).where(eq(conversations.id, parseInt(id)));
      return result.rowCount > 0;
    } catch (error) {
      handleDatabaseError(error, 'deleteConversation');
    }
  }

  async cleanupDuplicateConversations(): Promise<void> {
    try {
      // This is a simplified version - in practice, you'd want to implement more sophisticated duplicate handling
      const allConversations = await db.select().from(conversations);
      const seen = new Set<string>();
      
      for (const conv of allConversations) {
        const key = `${conv.jobSeekerId}-${conv.employerId}`;
        if (seen.has(key)) {
          await db.delete(conversations).where(eq(conversations.id, conv.id));
        } else {
          seen.add(key);
        }
      }
    } catch (error) {
      handleDatabaseError(error, 'cleanupDuplicateConversations');
    }
  }

  async getMessages(conversationId: string): Promise<MessageDocument[]> {
    try {
      const result = await db.select().from(messages)
        .where(eq(messages.conversationId, parseInt(conversationId)))
        .orderBy(asc(messages.createdAt));
      return result;
    } catch (error) {
      handleDatabaseError(error, 'getMessages');
    }
  }

  async createMessage(insertMessage: InsertMessage): Promise<MessageDocument> {
    try {
      const result = await db.insert(messages).values(insertMessage).returning();
      
      // Update conversation's last message timestamp
      await db.update(conversations)
        .set({ lastMessageAt: new Date() })
        .where(eq(conversations.id, insertMessage.conversationId));

      return result[0];
    } catch (error) {
      handleDatabaseError(error, 'createMessage');
    }
  }

  async markMessagesAsRead(conversationId: string, userId: string): Promise<void> {
    try {
      await db.update(messages)
        .set({ isRead: true })
        .where(and(
          eq(messages.conversationId, parseInt(conversationId)),
          eq(messages.isRead, false),
          sql`${messages.senderId} != ${parseInt(userId)}`
        ));
    } catch (error) {
      handleDatabaseError(error, 'markMessagesAsRead');
    }
  }

  async getUnreadMessageCount(userId: string): Promise<number> {
    try {
      const result = await db.select({ count: sql<number>`COUNT(*)` }).from(messages)
        .where(and(
          eq(messages.isRead, false),
          sql`${messages.senderId} != ${parseInt(userId)}`
        ));
      return result[0]?.count || 0;
    } catch (error) {
      handleDatabaseError(error, 'getUnreadMessageCount');
    }
  }
}

export const storage = new DatabaseStorage();