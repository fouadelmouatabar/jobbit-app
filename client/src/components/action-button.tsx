import { Button } from "@/components/ui/button";
import { LucideIcon } from "lucide-react";

interface ActionButtonProps {
  icon: LucideIcon;
  children: React.ReactNode;
  variant?: "default" | "outline" | "secondary" | "ghost" | "link" | "destructive";
  size?: "default" | "sm" | "lg" | "icon";
  onClick?: () => void;
  disabled?: boolean;
  loading?: boolean;
  className?: string;
}

export function ActionButton({ 
  icon: Icon, 
  children, 
  variant = "outline", 
  size = "sm", 
  onClick,
  disabled = false,
  loading = false,
  className = ""
}: ActionButtonProps) {
  return (
    <Button
      variant={variant}
      size={size}
      onClick={onClick}
      disabled={disabled || loading}
      className={className}
    >
      <Icon className="w-4 h-4 mr-1" />
      {loading ? "Loading..." : children}
    </Button>
  );
}