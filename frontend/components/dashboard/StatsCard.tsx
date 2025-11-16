"use client";

import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatsCardProps {
  title: string;
  value: string | number;
  icon?: string;
  gradient?: string;
  iconBg?: string;
}

/**
 * Reusable stats card component with vibrant gradients
 * Upgraded to shadcn/ui Card component
 */
export default function StatsCard({
  title,
  value,
  icon,
  gradient = "from-orange-400 via-red-500 to-pink-500",
  iconBg = "bg-orange-500",
}: StatsCardProps) {
  return (
    <Card className={cn(
      "bg-gradient-to-br",
      gradient,
      "border-0 text-white relative overflow-hidden transform transition-all hover:scale-105 hover:shadow-2xl shadow-xl"
    )}>
      {/* Decorative circles */}
      <div className="absolute -top-4 -right-4 w-24 h-24 bg-white opacity-10 rounded-full"></div>
      <div className="absolute -bottom-4 -left-4 w-32 h-32 bg-white opacity-5 rounded-full"></div>
      
      <CardContent className="p-6 relative z-10">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-white/90 mb-2 uppercase tracking-wide">{title}</p>
            <p className="text-4xl font-bold text-white drop-shadow-lg">{value}</p>
          </div>
          {icon && (
            <div className={cn(iconBg, "p-4 rounded-2xl shadow-lg transform rotate-12")}>
              <span className="text-3xl">{icon}</span>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
