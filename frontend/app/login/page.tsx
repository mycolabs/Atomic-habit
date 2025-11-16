"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabaseClient";
import { trackLogin, trackPageView } from "@/lib/analytics";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

/**
 * Login page with email + password authentication
 * Upgraded to shadcn/ui components
 */
export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    trackPageView("/login");
  }, []);

  async function handleLogin() {
    if (!email.trim()) {
      setMessage("Please enter your email address");
      return;
    }

    if (!password.trim()) {
      setMessage("Please enter your password");
      return;
    }

    setIsLoading(true);
    setMessage("");

    try {
      if (isSignUp) {
        // Sign up
        const { error } = await supabase.auth.signUp({
          email: email.trim(),
          password: password.trim(),
        });

        if (error) {
          setMessage("Error: " + error.message);
        } else {
          setMessage("Account created! Please check your email to verify your account.");
        }
      } else {
        // Sign in
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password.trim(),
        });

        if (error) {
          setMessage("Invalid email or password");
        } else {
          // Track successful login
          trackLogin("email");
          // Success - redirect to dashboard
          router.push("/dashboard");
          router.refresh();
        }
      }
    } catch (error: any) {
      setMessage("Something went wrong. Try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-indigo-950 dark:to-purple-950 p-4">
      <Card className="w-full max-w-md shadow-2xl">
        <CardHeader className="space-y-1 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white rounded-t-lg -m-6 mb-4 p-6">
          <CardTitle className="text-2xl font-bold">
            {isSignUp ? "Create Account" : "Welcome Back"}
          </CardTitle>
          <CardDescription className="text-indigo-100">
            {isSignUp ? "Sign up for Atomic Habits" : "Sign in to Atomic Habits"}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter your email..."
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleLogin();
                }
              }}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              placeholder="Enter your password..."
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleLogin();
                }
              }}
            />
          </div>

          {message && (
            <div className={`p-3 rounded-md text-sm ${
              message.includes("Error") || message.includes("Invalid")
                ? "bg-destructive/10 text-destructive" 
                : "bg-primary/10 text-primary"
            }`}>
              {message}
            </div>
          )}

          <Button
            onClick={handleLogin}
            disabled={isLoading || !email.trim() || !password.trim()}
            className="w-full"
            variant="gradient"
          >
            {isLoading ? (isSignUp ? "Creating..." : "Signing in...") : (isSignUp ? "Sign Up" : "Sign In")}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            {isSignUp 
              ? "Already have an account? Sign in"
              : "Don't have an account? Sign up"
            }
          </p>

          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setMessage("");
            }}
            className="text-xs text-center text-primary hover:underline w-full"
          >
            {isSignUp ? "Sign in instead" : "Create an account"}
          </button>
        </CardContent>
      </Card>
    </div>
  );
}
