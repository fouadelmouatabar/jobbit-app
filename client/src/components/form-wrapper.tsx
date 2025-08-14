import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface FormWrapperProps {
  title: string;
  subtitle?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}

export function FormWrapper({ title, subtitle, error, children, className = "" }: FormWrapperProps) {
  return (
    <div className={`min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 ${className}`}>
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl font-bold text-gray-900">{title}</CardTitle>
          {subtitle && <p className="text-gray-600 mt-2">{subtitle}</p>}
        </CardHeader>
        
        <CardContent className="space-y-6">
          {error && (
            <Alert variant="destructive">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          {children}
        </CardContent>
      </Card>
    </div>
  );
}