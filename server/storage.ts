/* ===================================
 * DATABASE STORAGE LAYER
 * ===================================
 * Centralized data access layer providing CRUD operations for all entities.
 * Implements MongoDB storage with Mongoose ODM for type safety.
 */

// Database schema and types
import { 
  User, Job, Application, Bookmark, Conversation, Message,
  type UserDocument, type JobDocument, type ApplicationDocument,
  type BookmarkDocument, type ConversationDocument, type MessageDocument,
  type InsertUser, type InsertJob, type InsertApplication, 
  type InsertBookmark, type InsertConversation, type InsertMessage 
} from "@shared/schema";

// MongoDB utilities
import mongoose from "mongoose";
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
      const user = await User.findById(id);
      return user || undefined;
    } catch (error) {
      handleDatabaseError(error, 'getUser');
    }
  }

  async getUserByEmail(email: string): Promise<UserDocument | undefined> {
    try {
      const user = await User.findOne({ email });
      return user || undefined;
    } catch (error) {
      handleDatabaseError(error, 'getUserByEmail');
    }
  }

  async createUser(insertUser: InsertUser): Promise<UserDocument> {
    try {
      const hashedPassword = await bcrypt.hash(insertUser.password, 10);
      const user = new User({
        ...insertUser,
        password: hashedPassword,
      });
      await user.save();
      return user;
    } catch (error) {
      handleDatabaseError(error, 'createUser');
    }
  }

  async updateUser(id: string, updates: Partial<UserDocument>): Promise<UserDocument | undefined> {
    try {
      const user = await User.findByIdAndUpdate(id, updates, { new: true });
      return user || undefined;
    } catch (error) {
      handleDatabaseError(error, 'updateUser');
    }
  }

  // Job management
  async getJob(id: string): Promise<JobDocument | undefined> {
    try {
      const job = await Job.findById(id).populate('employerId', 'avatar company');
      return job || undefined;
    } catch (error) {
      handleDatabaseError(error, 'getJob');
    }
  }

  async getJobs(filters?: JobFilters): Promise<JobDocument[]> {
    try {
      const query = this.buildJobQuery(filters || {});
      const jobs = await Job.find(query)
        .populate('employerId', 'avatar company')
        .sort({ createdAt: -1 });
      
      return jobs.map(job => ({
        ...job.toObject(),
        employerAvatar: job.employerId?.avatar || null,
      }));
    } catch (error) {
      handleDatabaseError(error, 'getJobs');
    }
  }

  private buildJobQuery(filters: JobFilters): any {
    const query: any = { isActive: true };

    if (filters.search) {
      query.$or = [
        { title: { $regex: filters.search, $options: 'i' } },
        { description: { $regex: filters.search, $options: 'i' } },
        { requirements: { $regex: filters.search, $options: 'i' } },
        { skills: { $in: [new RegExp(filters.search, 'i')] } },
      ];
    }

    if (filters.location) {
      query.location = { $regex: filters.location, $options: 'i' };
    }

    if (filters.category) {
      query.category = filters.category;
    }

    if (filters.salaryRange) {
      const [min, max] = this.parseSalaryRange(filters.salaryRange);
      if (min > 0 || max < Infinity) {
        query.averageSalary = {};
        if (min > 0) query.averageSalary.$gte = min;
        if (max < Infinity) query.averageSalary.$lte = max;
      }
    }

    if (filters.employerId) {
      query.employerId = filters.employerId;
    }

    return query;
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
      const job = new Job({
        ...insertJob,
        employerId: new mongoose.Types.ObjectId(insertJob.employerId),
      });
      await job.save();
      return job;
    } catch (error) {
      handleDatabaseError(error, 'createJob');
    }
  }

  async updateJob(id: string, updates: Partial<JobDocument>): Promise<JobDocument | undefined> {
    try {
      const job = await Job.findByIdAndUpdate(id, updates, { new: true });
      return job || undefined;
    } catch (error) {
      handleDatabaseError(error, 'updateJob');
    }
  }

  async deleteJob(id: string): Promise<boolean> {
    try {
      const result = await Job.findByIdAndDelete(id);
      return !!result;
    } catch (error) {
      handleDatabaseError(error, 'deleteJob');
    }
  }

  // Application management
  async getApplication(id: string): Promise<ApplicationDocument | undefined> {
    try {
      const application = await Application.findById(id)
        .populate('jobId')
        .populate('userId', 'firstName lastName email phone avatar');
      return application || undefined;
    } catch (error) {
      handleDatabaseError(error, 'getApplication');
    }
  }

  async getApplicationsByJob(jobId: string): Promise<ApplicationDocument[]> {
    try {
      const applications = await Application.find({ jobId })
        .populate('userId', 'firstName lastName email phone avatar')
        .sort({ createdAt: -1 });
      return applications;
    } catch (error) {
      handleDatabaseError(error, 'getApplicationsByJob');
    }
  }

  async getApplicationsByUser(userId: string): Promise<ApplicationDocument[]> {
    try {
      const applications = await Application.find({ userId })
        .populate('jobId')
        .sort({ createdAt: -1 });
      return applications;
    } catch (error) {
      handleDatabaseError(error, 'getApplicationsByUser');
    }
  }

  async createApplication(insertApplication: InsertApplication): Promise<ApplicationDocument> {
    try {
      const application = new Application({
        ...insertApplication,
        jobId: new mongoose.Types.ObjectId(insertApplication.jobId),
        userId: new mongoose.Types.ObjectId(insertApplication.userId),
      });
      await application.save();
      return application;
    } catch (error) {
      handleDatabaseError(error, 'createApplication');
    }
  }

  async updateApplication(id: string, updates: Partial<ApplicationDocument>): Promise<ApplicationDocument | undefined> {
    try {
      const application = await Application.findByIdAndUpdate(id, updates, { new: true });
      return application || undefined;
    } catch (error) {
      handleDatabaseError(error, 'updateApplication');
    }
  }

  async deleteApplication(id: string): Promise<boolean> {
    try {
      const result = await Application.findByIdAndDelete(id);
      return !!result;
    } catch (error) {
      handleDatabaseError(error, 'deleteApplication');
    }
  }

  // Bookmark management
  async getBookmarksByUser(userId: string): Promise<string[]> {
    try {
      const bookmarks = await Bookmark.find({ userId }).select('jobId');
      return bookmarks.map(bookmark => bookmark.jobId.toString());
    } catch (error) {
      handleDatabaseError(error, 'getBookmarksByUser');
    }
  }

  async isBookmarked(userId: string, jobId: string): Promise<boolean> {
    try {
      const bookmark = await Bookmark.findOne({ userId, jobId });
      return !!bookmark;
    } catch (error) {
      handleDatabaseError(error, 'isBookmarked');
    }
  }

  async addBookmark(insertBookmark: InsertBookmark): Promise<BookmarkDocument> {
    try {
      const bookmark = new Bookmark({
        userId: new mongoose.Types.ObjectId(insertBookmark.userId),
        jobId: new mongoose.Types.ObjectId(insertBookmark.jobId),
      });
      await bookmark.save();
      return bookmark;
    } catch (error) {
      handleDatabaseError(error, 'addBookmark');
    }
  }

  async removeBookmark(userId: string, jobId: string): Promise<boolean> {
    try {
      const result = await Bookmark.findOneAndDelete({ userId, jobId });
      return !!result;
    } catch (error) {
      handleDatabaseError(error, 'removeBookmark');
    }
  }

  // Messaging system
  async getConversations(userId: string): Promise<ConversationDocument[]> {
    try {
      const conversations = await Conversation.find({
        $or: [
          { jobSeekerId: userId },
          { employerId: userId }
        ]
      })
      .populate('jobSeekerId', 'firstName lastName avatar')
      .populate('employerId', 'company avatar')
      .populate('jobId', 'title')
      .sort({ lastMessageAt: -1 });
      
      return conversations;
    } catch (error) {
      handleDatabaseError(error, 'getConversations');
    }
  }

  async getConversation(id: string): Promise<ConversationDocument | undefined> {
    try {
      const conversation = await Conversation.findById(id)
        .populate('jobSeekerId', 'firstName lastName avatar')
        .populate('employerId', 'company avatar')
        .populate('jobId', 'title');
      return conversation || undefined;
    } catch (error) {
      handleDatabaseError(error, 'getConversation');
    }
  }

  async createConversation(insertConversation: InsertConversation): Promise<ConversationDocument> {
    try {
      const conversation = new Conversation({
        jobSeekerId: new mongoose.Types.ObjectId(insertConversation.jobSeekerId),
        employerId: new mongoose.Types.ObjectId(insertConversation.employerId),
        jobId: insertConversation.jobId ? new mongoose.Types.ObjectId(insertConversation.jobId) : undefined,
      });
      await conversation.save();
      return conversation;
    } catch (error) {
      handleDatabaseError(error, 'createConversation');
    }
  }

  async getOrCreateConversation(jobSeekerId: string, employerId: string, jobId?: string): Promise<ConversationDocument> {
    try {
      let conversation = await Conversation.findOne({
        jobSeekerId: new mongoose.Types.ObjectId(jobSeekerId),
        employerId: new mongoose.Types.ObjectId(employerId),
      });

      if (!conversation) {
        conversation = await this.createConversation({
          jobSeekerId,
          employerId,
          jobId,
        });
      }

      return conversation;
    } catch (error) {
      handleDatabaseError(error, 'getOrCreateConversation');
    }
  }

  async deleteConversation(id: string): Promise<boolean> {
    try {
      // Delete all messages in the conversation first
      await Message.deleteMany({ conversationId: id });
      
      // Then delete the conversation
      const result = await Conversation.findByIdAndDelete(id);
      return !!result;
    } catch (error) {
      handleDatabaseError(error, 'deleteConversation');
    }
  }

  async cleanupDuplicateConversations(): Promise<void> {
    try {
      const duplicates = await Conversation.aggregate([
        {
          $group: {
            _id: { jobSeekerId: "$jobSeekerId", employerId: "$employerId" },
            conversations: { $push: "$_id" },
            count: { $sum: 1 }
          }
        },
        {
          $match: { count: { $gt: 1 } }
        }
      ]);

      for (const duplicate of duplicates) {
        const [keep, ...toDelete] = duplicate.conversations;
        await Conversation.deleteMany({ _id: { $in: toDelete } });
      }
    } catch (error) {
      handleDatabaseError(error, 'cleanupDuplicateConversations');
    }
  }

  async getMessages(conversationId: string): Promise<MessageDocument[]> {
    try {
      const messages = await Message.find({ conversationId })
        .populate('senderId', 'firstName lastName company avatar')
        .sort({ createdAt: 1 });
      return messages;
    } catch (error) {
      handleDatabaseError(error, 'getMessages');
    }
  }

  async createMessage(insertMessage: InsertMessage): Promise<MessageDocument> {
    try {
      const message = new Message({
        ...insertMessage,
        conversationId: new mongoose.Types.ObjectId(insertMessage.conversationId),
        senderId: new mongoose.Types.ObjectId(insertMessage.senderId),
      });
      await message.save();

      // Update conversation's last message timestamp
      await Conversation.findByIdAndUpdate(
        insertMessage.conversationId,
        { lastMessageAt: new Date() }
      );

      return message;
    } catch (error) {
      handleDatabaseError(error, 'createMessage');
    }
  }

  async markMessagesAsRead(conversationId: string, userId: string): Promise<void> {
    try {
      await Message.updateMany(
        { 
          conversationId: new mongoose.Types.ObjectId(conversationId),
          senderId: { $ne: new mongoose.Types.ObjectId(userId) },
          isRead: false 
        },
        { isRead: true }
      );
    } catch (error) {
      handleDatabaseError(error, 'markMessagesAsRead');
    }
  }

  async getUnreadMessageCount(userId: string): Promise<number> {
    try {
      const count = await Message.countDocuments({
        senderId: { $ne: new mongoose.Types.ObjectId(userId) },
        isRead: false
      });
      return count;
    } catch (error) {
      handleDatabaseError(error, 'getUnreadMessageCount');
    }
  }
}

export const storage = new DatabaseStorage();