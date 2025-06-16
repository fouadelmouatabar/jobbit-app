import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: number | string;
  icon: LucideIcon;
  color?: 'blue' | 'green' | 'purple' | 'orange';
  href?: string;
}

export function StatsCard({ title, value, icon: Icon, color = 'blue', href }: StatsCardProps) {
  const colorClasses = {
    blue: 'bg-blue-500 text-blue-600 bg-blue-50',
    green: 'bg-green-500 text-green-600 bg-green-50',
    purple: 'bg-purple-500 text-purple-600 bg-purple-50',
    orange: 'bg-orange-500 text-orange-600 bg-orange-50'
  };

  const CardComponent = href ? 'a' : 'div';
  const cardProps = href ? { href } : {};

  return (
    <CardComponent {...cardProps} className={href ? 'block' : ''}>
      <Card className={`${href ? 'hover:shadow-lg cursor-pointer' : 'shadow-md'} transition-shadow`}>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">{title}</p>
              <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
            </div>
            <div className={`p-3 rounded-full ${colorClasses[color].split(' ')[2]}`}>
              <Icon className={`h-6 w-6 ${colorClasses[color].split(' ')[1]}`} />
            </div>
          </div>
        </CardContent>
      </Card>
    </CardComponent>
  );
}