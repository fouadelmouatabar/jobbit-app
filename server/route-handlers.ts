import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { storage } from "./storage";

export interface AuthRequest extends Request {
  user?: { id: number; email: string; role: string };
}

export const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Access token required" });
  }

  jwt.verify(token, process.env.JWT_SECRET || "fallback-secret", (err: any, decoded: any) => {
    if (err) {
      return res.status(403).json({ message: "Invalid or expired token" });
    }
    req.user = decoded;
    next();
  });
};

export const requireRole = (role: string) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: "Authentication required" });
    }
    
    if (req.user.role !== role) {
      return res.status(403).json({ message: `Access denied. ${role} role required.` });
    }
    
    next();
  };
};

export const handleDatabaseOperation = async (
  operation: () => Promise<any>,
  res: Response,
  successMessage?: string
) => {
  try {
    const result = await operation();
    if (successMessage) {
      res.json({ message: successMessage, data: result });
    } else {
      res.json(result);
    }
  } catch (error: any) {
    console.error("Database operation failed:", error);
    res.status(500).json({ 
      message: error.message || "Internal server error" 
    });
  }
};

export const validateParams = (params: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const missing = params.filter(param => !req.params[param]);
    if (missing.length > 0) {
      return res.status(400).json({ 
        message: `Missing required parameters: ${missing.join(", ")}` 
      });
    }
    next();
  };
};

export const parseId = (id: string): number => {
  const parsed = parseInt(id);
  if (isNaN(parsed)) {
    throw new Error("Invalid ID format");
  }
  return parsed;
};