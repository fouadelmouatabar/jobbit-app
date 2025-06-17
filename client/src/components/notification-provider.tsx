import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useAuth } from "@/components/auth-provider";
import { useToast } from "@/hooks/use-toast";
import { Bell } from "lucide-react";

interface Notification {
  id: string;
  type: "application" | "message" | "status_update";
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  data?: any;
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  addNotification: (notification: Omit<Notification, "id" | "timestamp" | "read">) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [lastCheck, setLastCheck] = useState<Date>(new Date());

  const unreadCount = notifications.filter(n => !n.read).length;

  const addNotification = (notification: Omit<Notification, "id" | "timestamp" | "read">) => {
    const newNotification: Notification = {
      ...notification,
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
      read: false,
    };

    setNotifications(prev => [newNotification, ...prev].slice(0, 50)); // Keep only last 50 notifications

    // Show toast notification
    toast({
      title: notification.title,
      description: notification.message,
      duration: 5000,
    });
  };

  const markAsRead = (id: string) => {
    setNotifications(prev =>
      prev.map(notification =>
        notification.id === id ? { ...notification, read: true } : notification
      )
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev =>
      prev.map(notification => ({ ...notification, read: true }))
    );
  };

  // Check for new applications (for employers)
  const checkForNewApplications = async () => {
    if (!user || user.role !== "employer") return;

    try {
      const response = await fetch("/api/employer/jobs", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (response.ok) {
        const jobs = await response.json();
        
        for (const job of jobs) {
          try {
            const applicationsResponse = await fetch(`/api/applications/job/${job.id}`, {
              headers: {
                Authorization: `Bearer ${localStorage.getItem("token")}`,
              },
            });

            if (applicationsResponse.ok) {
              const applications = await applicationsResponse.json();
              
              // Check for new applications since last check
              const newApplications = applications.filter((app: any) => 
                new Date(app.createdAt) > lastCheck
              );

              newApplications.forEach((app: any) => {
                addNotification({
                  type: "application",
                  title: "New Application Received",
                  message: `${app.firstName} ${app.lastName} applied for ${job.title}`,
                  data: { jobId: job.id, applicationId: app.id },
                });
              });
            }
          } catch (error) {
            console.error(`Failed to check applications for job ${job.id}:`, error);
          }
        }
      }
    } catch (error) {
      console.error("Failed to check for new applications:", error);
    }
  };

  // Check for new messages
  const checkForNewMessages = async () => {
    if (!user) return;

    try {
      const response = await fetch("/api/messages/unread-count", {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      if (response.ok) {
        const { count } = await response.json();
        
        // If there are unread messages, we could fetch recent conversations
        // to show specific notification about new messages
        if (count > 0) {
          // This is a simplified approach - in a real app you'd want to track
          // which messages are actually new since last check
          const conversationsResponse = await fetch("/api/conversations", {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          });

          if (conversationsResponse.ok) {
            const conversations = await conversationsResponse.json();
            
            conversations.forEach((conv: any) => {
              if (conv.lastMessage && new Date(conv.lastMessage.createdAt) > lastCheck) {
                const otherUser = conv.participants.find((p: any) => p.id !== user.id);
                addNotification({
                  type: "message",
                  title: "New Message",
                  message: `New message from ${otherUser?.firstName} ${otherUser?.lastName}`,
                  data: { conversationId: conv.id },
                });
              }
            });
          }
        }
      }
    } catch (error) {
      console.error("Failed to check for new messages:", error);
    }
  };

  // Polling for notifications
  useEffect(() => {
    if (!isAuthenticated || !user) return;

    const checkNotifications = async () => {
      await Promise.all([
        checkForNewApplications(),
        checkForNewMessages(),
      ]);
      setLastCheck(new Date());
    };

    // Initial check
    checkNotifications();

    // Set up polling every 30 seconds
    const interval = setInterval(checkNotifications, 30000);

    return () => clearInterval(interval);
  }, [isAuthenticated, user, lastCheck]);

  const value: NotificationContextType = {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    addNotification,
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
}

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error("useNotifications must be used within a NotificationProvider");
  }
  return context;
};