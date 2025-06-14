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
  private bookmarks: Map<number, Bookmark>;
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
    
    // Initialize with dummy data
    this.initializeDummyData();
  }

  private initializeDummyData() {
    // Sample Users
    const users = [
      // Job Seekers
      {
        email: "ahmed.benali@gmail.com",
        password: "$2a$10$K8Lhxw.dGJfK9OzAL2/zSu8tFGhxrxTr7q5m6W3lF.wJpZdELJrIS", // password: "password123"
        role: "job_seeker",
        firstName: "Ahmed",
        lastName: "Ben Ali",
        phone: "+212 6 12 34 56 78",
        location: "Casablanca",
        skills: ["JavaScript", "React", "Node.js", "MongoDB"],
        bio: "Passionate full-stack developer with 3 years of experience building modern web applications.",
        experience: null,
        avatar: null,
        company: null,
        companySize: null,
        companyDescription: null,
        website: null
      },
      {
        email: "fatima.zahra@outlook.com",
        password: "$2a$10$K8Lhxw.dGJfK9OzAL2/zSu8tFGhxrxTr7q5m6W3lF.wJpZdELJrIS",
        role: "job_seeker",
        firstName: "Fatima",
        lastName: "Zahra",
        phone: "+212 6 87 65 43 21",
        location: "Rabat",
        skills: ["Python", "Django", "PostgreSQL", "AWS"],
        bio: "Backend developer specializing in scalable web applications and cloud infrastructure.",
        experience: null,
        avatar: null,
        company: null,
        companySize: null,
        companyDescription: null,
        website: null
      },
      {
        email: "youssef.alami@gmail.com",
        password: "$2a$10$K8Lhxw.dGJfK9OzAL2/zSu8tFGhxrxTr7q5m6W3lF.wJpZdELJrIS",
        role: "job_seeker",
        firstName: "Youssef",
        lastName: "Alami",
        phone: "+212 6 55 44 33 22",
        location: "Marrakech",
        skills: ["UI/UX Design", "Figma", "Adobe XD", "Prototyping"],
        bio: "Creative UI/UX designer with expertise in user-centered design and modern interfaces.",
        experience: null,
        avatar: null,
        company: null,
        companySize: null,
        companyDescription: null,
        website: null
      },
      // Employers
      {
        email: "hr@techmaroc.com",
        password: "$2a$10$K8Lhxw.dGJfK9OzAL2/zSu8tFGhxrxTr7q5m6W3lF.wJpZdELJrIS",
        role: "employer",
        firstName: "Sarah",
        lastName: "Benkirane",
        phone: "+212 5 22 98 76 54",
        location: "Casablanca",
        skills: null,
        bio: "Leading tech company in Morocco specializing in innovative software solutions.",
        experience: null,
        avatar: null,
        company: "TechMaroc Solutions",
        companySize: "50-100",
        companyDescription: "We are a leading technology company in Morocco, providing innovative software solutions for businesses across various industries.",
        website: "https://techmaroc.com"
      },
      {
        email: "jobs@atlasdev.ma",
        password: "$2a$10$K8Lhxw.dGJfK9OzAL2/zSu8tFGhxrxTr7q5m6W3lF.wJpZdELJrIS",
        role: "employer",
        firstName: "Khalid",
        lastName: "Tazi",
        phone: "+212 5 37 12 34 56",
        location: "Rabat",
        skills: null,
        bio: "Digital transformation consultancy helping businesses modernize their operations.",
        experience: null,
        avatar: null,
        company: "Atlas Development",
        companySize: "10-50",
        companyDescription: "Atlas Development is a digital transformation consultancy that helps businesses leverage technology to improve their operations and customer experience.",
        website: "https://atlasdev.ma"
      }
    ];

    // Create users
    users.forEach(userData => {
      const id = this.currentUserId++;
      const user: User = {
        ...userData,
        id,
        createdAt: new Date(Date.now() - Math.random() * 90 * 24 * 60 * 60 * 1000), // Random date within last 90 days
        phone: userData.phone || null,
        location: userData.location || null,
        bio: userData.bio || null,
        skills: userData.skills || null,
        experience: userData.experience || null,
        company: userData.company || null,
        companySize: userData.companySize || null,
        companyDescription: userData.companyDescription || null,
        website: userData.website || null,
        avatar: userData.avatar || null
      };
      this.users.set(id, user);
    });

    // Sample Jobs
    const jobs = [
      {
        title: "Senior Full-Stack Developer",
        description: "We are looking for an experienced full-stack developer to join our dynamic team. You will be responsible for developing and maintaining web applications using modern technologies including React, Node.js, and MongoDB. The ideal candidate should have strong problem-solving skills and experience with agile development methodologies.",
        company: "TechMaroc Solutions",
        location: "Casablanca",
        type: "Full-time",
        category: "Technology",
        salaryMin: 15000,
        salaryMax: 25000,
        skills: ["React", "Node.js", "MongoDB", "JavaScript", "TypeScript"],
        isActive: true,
        employerId: 4 // TechMaroc HR
      },
      {
        title: "Python Backend Developer",
        description: "Join our backend team to build scalable web services and APIs. We're looking for a developer with strong Python skills and experience with Django framework. You'll work on exciting projects involving data processing, API development, and cloud deployment.",
        company: "Atlas Development",
        location: "Rabat",
        type: "Full-time",
        category: "Technology",
        salaryMin: 12000,
        salaryMax: 18000,
        skills: ["Python", "Django", "PostgreSQL", "REST APIs", "Docker"],
        isActive: true,
        employerId: 5 // Atlas Development
      },
      {
        title: "UI/UX Designer",
        description: "We're seeking a creative UI/UX designer to create intuitive and engaging user experiences. You'll be responsible for designing web and mobile interfaces, conducting user research, and collaborating with development teams to implement designs.",
        company: "TechMaroc Solutions",
        location: "Casablanca",
        type: "Full-time",
        category: "Design",
        salaryMin: 10000,
        salaryMax: 16000,
        skills: ["Figma", "Adobe XD", "Prototyping", "User Research", "Wireframing"],
        isActive: true,
        employerId: 4
      },
      {
        title: "DevOps Engineer",
        description: "Looking for a DevOps engineer to help us streamline our deployment processes and manage our cloud infrastructure. Experience with AWS, Docker, and CI/CD pipelines is essential.",
        company: "Atlas Development",
        location: "Rabat",
        type: "Full-time",
        category: "Technology",
        salaryMin: 18000,
        salaryMax: 28000,
        skills: ["AWS", "Docker", "Kubernetes", "CI/CD", "Linux"],
        isActive: true,
        employerId: 5
      },
      {
        title: "Frontend React Developer",
        description: "Join our frontend team to build modern, responsive web applications using React and related technologies. We're looking for someone passionate about creating great user experiences and writing clean, maintainable code.",
        company: "TechMaroc Solutions",
        location: "Casablanca",
        type: "Contract",
        category: "Technology",
        salaryMin: 8000,
        salaryMax: 14000,
        skills: ["React", "JavaScript", "CSS", "HTML", "Redux"],
        isActive: false,
        employerId: 4
      }
    ];

    // Create jobs
    jobs.forEach(jobData => {
      const id = this.currentJobId++;
      const job: Job = {
        ...jobData,
        id,
        createdAt: new Date(Date.now() - Math.random() * 60 * 24 * 60 * 60 * 1000), // Random date within last 60 days
        skills: jobData.skills || null,
        salaryMin: jobData.salaryMin ?? null,
        salaryMax: jobData.salaryMax ?? null,
        isActive: jobData.isActive ?? null
      };
      this.jobs.set(id, job);
    });

    // Sample Applications
    const applications = [
      {
        jobId: 1, // Senior Full-Stack Developer
        userId: 1, // Ahmed Ben Ali
        firstName: "Ahmed",
        lastName: "Ben Ali",
        email: "ahmed.benali@gmail.com",
        phone: "+212 6 12 34 56 78",
        coverLetter: "I am excited to apply for the Senior Full-Stack Developer position. With 3 years of experience in JavaScript, React, and Node.js, I believe I would be a great fit for your team. I have successfully delivered multiple web applications and am passionate about writing clean, scalable code.",
        portfolioUrl: "https://github.com/ahmed-benali",
        status: "pending",
        cvUrl: null
      },
      {
        jobId: 2, // Python Backend Developer
        userId: 2, // Fatima Zahra
        firstName: "Fatima",
        lastName: "Zahra",
        email: "fatima.zahra@outlook.com",
        phone: "+212 6 87 65 43 21",
        coverLetter: "I am writing to express my interest in the Python Backend Developer position. My experience with Django and PostgreSQL aligns perfectly with your requirements. I have built several scalable web services and APIs, and I'm excited about the opportunity to contribute to your team.",
        portfolioUrl: "https://github.com/fatima-zahra",
        status: "reviewed",
        cvUrl: null
      },
      {
        jobId: 3, // UI/UX Designer
        userId: 3, // Youssef Alami
        firstName: "Youssef",
        lastName: "Alami",
        email: "youssef.alami@gmail.com",
        phone: "+212 6 55 44 33 22",
        coverLetter: "As a passionate UI/UX designer with expertise in Figma and user-centered design, I am thrilled to apply for this position. I have created intuitive interfaces for various web and mobile applications, always focusing on user experience and modern design principles.",
        portfolioUrl: "https://behance.net/youssef-alami",
        status: "accepted",
        cvUrl: null
      },
      {
        jobId: 1, // Senior Full-Stack Developer (second application)
        userId: 2, // Fatima Zahra
        firstName: "Fatima",
        lastName: "Zahra",
        email: "fatima.zahra@outlook.com",
        phone: "+212 6 87 65 43 21",
        coverLetter: "Although I specialize in backend development, I have full-stack experience and would love to expand my frontend skills in a senior role. My Python and JavaScript background provides a solid foundation for this position.",
        portfolioUrl: "https://github.com/fatima-zahra",
        status: "rejected",
        cvUrl: null
      }
    ];

    // Create applications
    applications.forEach(appData => {
      const id = this.currentApplicationId++;
      const application: Application = {
        ...appData,
        id,
        createdAt: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000), // Random date within last 30 days
        status: appData.status ?? null,
        coverLetter: appData.coverLetter ?? null,
        portfolioUrl: appData.portfolioUrl ?? null,
        cvUrl: appData.cvUrl ?? null
      };
      this.applications.set(id, application);
    });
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
    return Array.from(this.bookmarks.values())
      .filter(bookmark => bookmark.userId === userId)
      .map(bookmark => bookmark.jobId);
  }

  async isBookmarked(userId: number, jobId: number): Promise<boolean> {
    return Array.from(this.bookmarks.values())
      .some(bookmark => bookmark.userId === userId && bookmark.jobId === jobId);
  }

  async addBookmark(insertBookmark: InsertBookmark): Promise<Bookmark> {
    const id = this.currentBookmarkId++;
    const bookmark: Bookmark = {
      ...insertBookmark,
      id,
      createdAt: new Date(),
    };
    this.bookmarks.set(id, bookmark);
    return bookmark;
  }

  async removeBookmark(userId: number, jobId: number): Promise<boolean> {
    const bookmark = Array.from(this.bookmarks.values())
      .find(b => b.userId === userId && b.jobId === jobId);
    
    if (bookmark) {
      this.bookmarks.delete(bookmark.id);
      return true;
    }
    return false;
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
