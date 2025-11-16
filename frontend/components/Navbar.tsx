"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

/**
 * Navigation bar component with user info and logout
 * Upgraded to shadcn/ui components
 */
export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function getUser() {
      const { data: { session } } = await supabase.auth.getSession();
      setUserEmail(session?.user?.email || null);
      setIsLoading(false);
    }
    getUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email || null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  // Don't show navbar on login page
  if (pathname === "/login") return null;

  const getInitials = (email: string | null) => {
    if (!email) return "U";
    return email.substring(0, 2).toUpperCase();
  };

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-6">
            <Link href="/dashboard" className="text-xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              Atomic Habits
            </Link>
            <div className="hidden md:flex gap-2">
              <Button
                variant={pathname === "/dashboard" ? "default" : "ghost"}
                asChild
                className={cn(
                  pathname === "/dashboard" && "bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600"
                )}
              >
                <Link href="/dashboard">Dashboard</Link>
              </Button>
              <Button
                variant={pathname === "/habits" || pathname?.startsWith("/habits/") ? "default" : "ghost"}
                asChild
                className={cn(
                  (pathname === "/habits" || pathname?.startsWith("/habits/")) && "bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600"
                )}
              >
                <Link href="/habits">Habits</Link>
              </Button>
              <Button
                variant={pathname === "/analytics" ? "default" : "ghost"}
                asChild
                className={cn(
                  pathname === "/analytics" && "bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600"
                )}
              >
                <Link href="/analytics">Analytics</Link>
              </Button>
              <Button
                variant={pathname === "/partners" ? "default" : "ghost"}
                asChild
                className={cn(
                  pathname === "/partners" && "bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600"
                )}
              >
                <Link href="/partners">Partners</Link>
              </Button>
              <Button
                variant={pathname === "/profile" ? "default" : "ghost"}
                asChild
                className={cn(
                  pathname === "/profile" && "bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600"
                )}
              >
                <Link href="/profile">Profile</Link>
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!isLoading && (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="h-10 w-10 rounded-full">
                      <Avatar>
                        <AvatarFallback className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white">
                          {getInitials(userEmail)}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-56" align="end">
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-sm font-medium leading-none">Account</p>
                        <p className="text-xs leading-none text-muted-foreground">
                          {userEmail}
                        </p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-destructive">
                      Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

