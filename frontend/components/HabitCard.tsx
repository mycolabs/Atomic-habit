"use client";

import Link from "next/link";
import { calculateCurrentStreak } from "@/lib/streakCalculator";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface Habit {
  id: string;
  title: string;
  description?: string;
  frequency?: string;
  target_per_day?: number;
}

interface HabitCardProps {
  habit: Habit;
  logs?: Array<{ log_date: string }>;
}

/**
 * Reusable habit card component with vibrant gradients
 * Matches dashboard card style
 */
export default function HabitCard({ habit, logs = [] }: HabitCardProps) {
  const currentStreak = calculateCurrentStreak(logs as any);
  
  // Professional vibrant color gradients with good contrast
  // Each gradient includes a darker base for better text visibility
  const cardStyles = [
    {
      gradient: "from-blue-500 via-cyan-600 to-teal-600",
      textColor: "text-white",
      badgeBg: "bg-white/25",
      descriptionColor: "text-white/95",
    },
    {
      gradient: "from-purple-500 via-indigo-600 to-blue-600",
      textColor: "text-white",
      badgeBg: "bg-white/25",
      descriptionColor: "text-white/95",
    },
    {
      gradient: "from-emerald-500 via-green-600 to-teal-600",
      textColor: "text-white",
      badgeBg: "bg-white/25",
      descriptionColor: "text-white/95",
    },
    {
      gradient: "from-orange-500 via-amber-600 to-yellow-600",
      textColor: "text-white",
      badgeBg: "bg-white/25",
      descriptionColor: "text-white/95",
    },
    {
      gradient: "from-pink-500 via-rose-600 to-red-600",
      textColor: "text-white",
      badgeBg: "bg-white/25",
      descriptionColor: "text-white/95",
    },
    {
      gradient: "from-indigo-500 via-purple-600 to-pink-600",
      textColor: "text-white",
      badgeBg: "bg-white/25",
      descriptionColor: "text-white/95",
    },
  ];
  
  // Use habit ID to consistently assign colors
  // Safety check: ensure habit.id exists and is a string
  const habitId = habit?.id || "";
  const gradientIndex = habitId ? (parseInt(habitId.slice(-1)) || 0) : 0;
  const style = cardStyles[gradientIndex % cardStyles.length];

  // Safety check: ensure habit.id exists before rendering
  if (!habit?.id) {
    return null;
  }

  return (
    <Link href={`/habits/${habit.id}`}>
      <Card className={cn(
        "bg-gradient-to-br",
        style.gradient,
        "border-0 relative overflow-hidden transform transition-all hover:scale-[1.02] hover:shadow-2xl shadow-lg group h-full cursor-pointer"
      )}>
        {/* Decorative circles for depth */}
        <div className="absolute -top-6 -right-6 w-32 h-32 bg-white opacity-15 rounded-full blur-xl"></div>
        <div className="absolute -bottom-6 -left-6 w-40 h-40 bg-white opacity-10 rounded-full blur-xl"></div>
        <div className="absolute top-2 right-2 w-16 h-16 bg-white opacity-20 rounded-full"></div>
        
        {/* Subtle overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-br from-black/5 to-transparent pointer-events-none"></div>
        
        <CardHeader className="relative z-10 pb-3">
          <div className="flex justify-between items-start gap-2">
            <CardTitle className={cn(
              "text-xl font-bold drop-shadow-md group-hover:scale-105 transition-transform leading-tight",
              style.textColor
            )}>
              {habit.title}
            </CardTitle>
            {currentStreak > 0 && (
              <Badge className={cn(
                "backdrop-blur-md border-0 shadow-lg font-bold text-sm px-2 py-1 whitespace-nowrap",
                style.badgeBg,
                style.textColor
              )}>
                🔥 {currentStreak}
              </Badge>
            )}
          </div>
          {habit.description && (
            <CardDescription className={cn(
              "line-clamp-2 mt-2 text-sm leading-relaxed",
              style.descriptionColor
            )}>
              {habit.description}
            </CardDescription>
          )}
        </CardHeader>
        <CardContent className="relative z-10 pt-0">
          <div className="flex items-center gap-2 flex-wrap">
            {habit.frequency && (
              <Badge className={cn(
                "backdrop-blur-md border-0 capitalize shadow-md text-sm px-2.5 py-1",
                style.badgeBg,
                style.textColor
              )}>
                📅 {habit.frequency}
              </Badge>
            )}
            {habit.target_per_day && habit.target_per_day > 1 && (
              <Badge className={cn(
                "backdrop-blur-md border-0 shadow-md text-sm px-2.5 py-1",
                style.badgeBg,
                style.textColor
              )}>
                🎯 {habit.target_per_day}/day
              </Badge>
            )}
          </div>
        </CardContent>
        <CardFooter className="pt-2 relative z-10">
          <span className={cn(
            "text-xs font-semibold opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1",
            style.textColor
          )}>
            View Details <span className="text-base">→</span>
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}
