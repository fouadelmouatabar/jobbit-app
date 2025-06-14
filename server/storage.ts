import { users, jobs, applications, bookmarks, type User, type InsertUser, type Job, type InsertJob, type Application, type InsertApplication, type Bookmark, type InsertBookmark } from "@shared/schema";
import { db } from "./db";
import { eq, like, and, gte, lte } from "drizzle-orm";

export interface IStorage {
  // User methods
  getUser(id: number): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, updates: Partial<User>): Promise<User | undefined>;

  // Job methods
  getJob(id: number): Promise<Job | undefined>;
  getJobs(filters?: {
    search?: string;
    location?: string;
    category?: string;
    salaryRange?: string;
    employerId?: number;
  }): Promise<Job[]>;
  createJob(job: InsertJob): Promise<Job>;
  updateJob(id: number, updates: Partial<Job>): Promise<Job | undefined>;
  deleteJob(id: number): Promise<boolean>;

  // Application methods
  getApplication(id: number): Promise<Application | undefined>;
  getApplicationsByJob(jobId: number): Promise<Application[]>;
  getApplicationsByUser(userId: number): Promise<Application[]>;
  createApplication(application: InsertApplication): Promise<Application>;
  updateApplication(id: number, updates: Partial<Application>): Promise<Application | undefined>;

  // Bookmark methods
  getBookmarksByUser(userId: number): Promise<number[]>;
  isBookmarked(userId: number, jobId: number): Promise<boolean>;
  addBookmark(bookmark: InsertBookmark): Promise<Bookmark>;
  removeBookmark(userId: number, jobId: number): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  private jobs: Map<number, Job>;
  private applications: Map<number, Application>;
  private bookmarks: Map<string, Bookmark>;
  private currentUserId: number;
  private currentJobId: number;
  private currentApplicationId: number;
  private currentBookmarkId: number;

  constructor() {
    this.users = new Map();
    this.jobs = new Map();
    this.applications = new Map();
    this.bookmarks = new Map();
    this.currentUserId = 1;
    this.currentJobId = 1;
    this.currentApplicationId = 1;
    this.currentBookmarkId = 1;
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
        if (!job.salaryMin || !job.salaryMax) return false;
        return job.salaryMin >= min && job.salaryMax <= max;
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

  // Bookmark methods
  async getBookmarksByUser(userId: number): Promise<number[]> {
    const bookmarks = Array.from(this.bookmarks.values())
      .filter(bookmark => bookmark.userId === userId);
    return bookmarks.map(bookmark => bookmark.jobId);
  }

  async isBookmarked(userId: number, jobId: number): Promise<boolean> {
    const key = `${userId}-${jobId}`;
    return this.bookmarks.has(key);
  }

  async addBookmark(insertBookmark: InsertBookmark): Promise<Bookmark> {
    const key = `${insertBookmark.userId}-${insertBookmark.jobId}`;
    const bookmark: Bookmark = {
      id: this.currentBookmarkId++,
      ...insertBookmark,
      createdAt: new Date()
    };
    this.bookmarks.set(key, bookmark);
    return bookmark;
  }

  async removeBookmark(userId: number, jobId: number): Promise<boolean> {
    const key = `${userId}-${jobId}`;
    return this.bookmarks.delete(key);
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
    const [user] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async getJob(id: number): Promise<Job | undefined> {
    const [job] = await db.select().from(jobs).where(eq(jobs.id, id));
    return job || undefined;
  }

  async getJobs(filters?: {
    search?: string;
    location?: string;
    category?: string;
    salaryRange?: string;
    employerId?: number;
  }): Promise<Job[]> {
    let query = db.select().from(jobs);
    const conditions = [];

    if (filters?.search) {
      conditions.push(like(jobs.title, `%${filters.search}%`));
    }
    if (filters?.location) {
      conditions.push(eq(jobs.location, filters.location));
    }
    if (filters?.category) {
      conditions.push(eq(jobs.category, filters.category));
    }
    if (filters?.employerId) {
      conditions.push(eq(jobs.employerId, filters.employerId));
    }
    if (filters?.salaryRange) {
      const [min, max] = this.parseSalaryRange(filters.salaryRange);
      if (min > 0) conditions.push(gte(jobs.salaryMin, min));
      if (max > 0) conditions.push(lte(jobs.salaryMax, max));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    return await query;
  }

  private parseSalaryRange(range: string): [number, number] {
    const matches = range.match(/(\d+)(?:-(\d+))?/);
    if (!matches) return [0, 0];
    const min = parseInt(matches[1]) * 1000;
    const max = matches[2] ? parseInt(matches[2]) * 1000 : min;
    return [min, max];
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
    return result.rowCount > 0;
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
}

export const storage = new DatabaseStorage();
