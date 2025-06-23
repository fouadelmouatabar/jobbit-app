// Main routes file for the job board application
import type { Express } from "express";
import { createServer, type Server } from "http";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { storage } from "./storage";
import { insertUserSchema, insertJobSchema, insertApplicationSchema, loginSchema, insertMessageSchema } from "@shared/schema";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";
interface AuthRequest extends Express.Request {
  user?: { id: number; email: string; role: string };
}

/* ===================================
 * AUTHENTICATION MIDDLEWARE
 * ===================================
 */

/**
 * Middleware to verify JWT token from Authorization header
 * Extracts user information and attaches to request object
 */
const authenticateToken = (req: AuthRequest, res: Express.Response, next: Express.NextFunction) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err: any, user: any) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid token' });
    }
    req.user = user;
    next();
  });
};

/**
 * Middleware factory to check user role authorization
 * @param role - Required user role (e.g., 'employer', 'job_seeker')
 */
const requireRole = (role: string) => {
  return (req: AuthRequest, res: Express.Response, next: Express.NextFunction) => {
    if (req.user?.role !== role) {
      return res.status(403).json({ message: 'Insufficient permissions' });
    }
    next();
  };
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      // Create user
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      // Generate JWT token
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: "24h" }
      );

      // Remove password from response
      const { password, ...userWithoutPassword } = user;
      
      res.status(201).json({ user: userWithoutPassword, token });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = loginSchema.parse(req.body);
      
      // Find user
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Check password
      const isValidPassword = await bcrypt.compare(password, user.password);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Generate JWT token
      const token = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: "24h" }
      );

      // Remove password from response
      const { password: _, ...userWithoutPassword } = user;
      
      res.json({ user: userWithoutPassword, token });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/auth/me", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const user = await storage.getUser(req.user!.id);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get public user profile by ID
  app.get("/api/users/:id", async (req, res) => {
    try {
      const userId = parseInt(req.params.id);
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Remove sensitive information from public profile
      const { password, ...publicProfile } = user;
      res.json(publicProfile);
    } catch (error) {
      console.error("Error getting public user profile:", error);
      res.status(500).json({ error: "Failed to get user profile" });
    }
  });

  // User routes
  app.put("/api/users/profile", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const updates = req.body;
      const user = await storage.updateUser(req.user!.id, updates);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      const { password, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error: any) {
      console.error("Profile update error:", error);
      res.status(400).json({ message: error.message });
    }
  });

  // Job routes
  app.get("/api/jobs", async (req, res) => {
    try {
      const { search, location, category, salaryRange } = req.query;
      const jobs = await storage.getJobs({
        search: search as string,
        location: location as string,
        category: category as string,
        salaryRange: salaryRange as string,
      });
      
      res.json(jobs);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/jobs/:id", async (req, res) => {
    try {
      const jobId = parseInt(req.params.id);
      const job = await storage.getJob(jobId);
      
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      res.json(job);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/jobs", authenticateToken, requireRole("employer"), async (req: AuthRequest, res) => {
    try {
      const jobData = insertJobSchema.parse({
        ...req.body,
        employerId: req.user!.id,
      });
      
      const job = await storage.createJob(jobData);
      res.status(201).json(job);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/jobs/:id", authenticateToken, requireRole("employer"), async (req: AuthRequest, res) => {
    try {
      const jobId = parseInt(req.params.id);
      const job = await storage.getJob(jobId);
      
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      if (job.employerId !== req.user!.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      const updatedJob = await storage.updateJob(jobId, req.body);
      res.json(updatedJob);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/jobs/:id", authenticateToken, requireRole("employer"), async (req: AuthRequest, res) => {
    try {
      const jobId = parseInt(req.params.id);
      const job = await storage.getJob(jobId);
      
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      if (job.employerId !== req.user!.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      await storage.deleteJob(jobId);
      res.json({ message: "Job deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Employer job routes
  app.get("/api/employer/jobs", authenticateToken, requireRole("employer"), async (req: AuthRequest, res) => {
    try {
      const jobs = await storage.getJobs({ employerId: req.user!.id });
      res.json(jobs);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Application routes
  app.post("/api/applications", authenticateToken, requireRole("job_seeker"), async (req: AuthRequest, res) => {
    try {
      const applicationData = insertApplicationSchema.parse({
        ...req.body,
        userId: req.user!.id,
      });
      
      // Check if user has already applied to this job
      const existingApplications = await storage.getApplicationsByUser(req.user!.id);
      const hasAlreadyApplied = existingApplications.some(app => app.jobId === applicationData.jobId);
      
      if (hasAlreadyApplied) {
        return res.status(409).json({ message: "You have already applied to this job" });
      }
      
      const application = await storage.createApplication(applicationData);
      res.status(201).json(application);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/applications/user", authenticateToken, requireRole("job_seeker"), async (req: AuthRequest, res) => {
    try {
      const applications = await storage.getApplicationsByUser(req.user!.id);
      res.json(applications);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/applications/job/:jobId", authenticateToken, requireRole("employer"), async (req: AuthRequest, res) => {
    try {
      const jobId = parseInt(req.params.jobId);
      const job = await storage.getJob(jobId);
      
      if (!job) {
        return res.status(404).json({ message: "Job not found" });
      }
      
      if (job.employerId !== req.user!.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      const applications = await storage.getApplicationsByJob(jobId);
      
      // Fetch user details including avatars for each application
      const applicationsWithAvatars = await Promise.all(
        applications.map(async (application) => {
          const user = await storage.getUser(application.userId);
          console.log(`User ${application.userId} avatar:`, user?.avatar ? 'Has avatar' : 'No avatar');
          return {
            ...application,
            avatar: user?.avatar || null
          };
        })
      );
      
      res.json(applicationsWithAvatars);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/applications/:id", authenticateToken, requireRole("employer"), async (req: AuthRequest, res) => {
    try {
      const applicationId = parseInt(req.params.id);
      const application = await storage.getApplication(applicationId);
      
      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }
      
      // Verify employer owns the job
      const job = await storage.getJob(application.jobId);
      if (!job || job.employerId !== req.user!.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      const updatedApplication = await storage.updateApplication(applicationId, req.body);
      res.json(updatedApplication);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Delete application (for job seekers to delete their own applications)
  app.delete("/api/applications/:id", authenticateToken, requireRole("job_seeker"), async (req: AuthRequest, res) => {
    try {
      const applicationId = parseInt(req.params.id);
      const application = await storage.getApplication(applicationId);
      
      if (!application) {
        return res.status(404).json({ message: "Application not found" });
      }
      
      // Verify user owns the application
      if (application.userId !== req.user!.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      const success = await storage.deleteApplication(applicationId);
      if (success) {
        res.json({ message: "Application deleted successfully" });
      } else {
        res.status(404).json({ message: "Application not found" });
      }
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Bookmark routes
  app.get("/api/bookmarks", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const bookmarkedJobIds = await storage.getBookmarksByUser(req.user!.id);
      res.json(bookmarkedJobIds);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/bookmarks", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { jobId } = req.body;
      const isAlreadyBookmarked = await storage.isBookmarked(req.user!.id, jobId);
      
      if (isAlreadyBookmarked) {
        await storage.removeBookmark(req.user!.id, jobId);
        res.json({ bookmarked: false });
      } else {
        await storage.addBookmark({ userId: req.user!.id, jobId });
        res.json({ bookmarked: true });
      }
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Messaging routes
  app.get("/api/conversations", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const conversations = await storage.getConversations(req.user!.id);
      res.json(conversations);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/conversations", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const { otherUserId, jobId } = req.body;
      const currentUser = req.user!;
      
      // Determine who is job seeker and who is employer
      const otherUser = await storage.getUser(otherUserId);
      if (!otherUser) {
        return res.status(404).json({ message: "User not found" });
      }

      let jobSeekerId: number, employerId: number;
      if (currentUser.role === 'job_seeker') {
        jobSeekerId = currentUser.id;
        employerId = otherUserId;
      } else {
        jobSeekerId = otherUserId;
        employerId = currentUser.id;
      }

      const conversation = await storage.getOrCreateConversation(jobSeekerId, employerId, jobId);
      res.json(conversation);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/conversations/:id/messages", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const conversationId = parseInt(req.params.id);
      const messages = await storage.getMessages(conversationId);
      res.json(messages);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/conversations/:id/messages", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const conversationId = parseInt(req.params.id);
      const messageData = insertMessageSchema.parse({
        conversationId,
        senderId: req.user!.id,
        content: req.body.content,
        attachmentUrl: req.body.attachmentUrl,
        attachmentName: req.body.attachmentName,
        attachmentType: req.body.attachmentType,
        isRead: false
      });

      const message = await storage.createMessage(messageData);
      res.json(message);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.put("/api/conversations/:id/mark-read", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const conversationId = parseInt(req.params.id);
      await storage.markMessagesAsRead(conversationId, req.user!.id);
      res.json({ message: "Messages marked as read" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/conversations/:id", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const conversationId = parseInt(req.params.id);
      const conversation = await storage.getConversation(conversationId);
      
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }
      
      // Verify user is part of this conversation
      if (conversation.jobSeekerId !== req.user!.id && conversation.employerId !== req.user!.id) {
        return res.status(403).json({ message: "Unauthorized" });
      }
      
      const success = await storage.deleteConversation(conversationId);
      if (success) {
        res.json({ message: "Conversation deleted successfully" });
      } else {
        res.status(400).json({ message: "Failed to delete conversation" });
      }
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/messages/unread-count", authenticateToken, async (req: AuthRequest, res) => {
    try {
      const count = await storage.getUnreadMessageCount(req.user!.id);
      res.json({ count });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/conversations/cleanup-duplicates", authenticateToken, async (req: AuthRequest, res) => {
    try {
      await storage.cleanupDuplicateConversations();
      res.json({ message: "Duplicate conversations cleaned up successfully" });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
