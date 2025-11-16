"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabaseClient";
import NotificationSettings from "@/components/NotificationSettings";
import { getUserPartners } from "@/lib/partnerHelpers";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Users } from "lucide-react";
import type { HabitPartner } from "@/lib/partnerHelpers";

/**
 * User profile page
 * Shows user information and logout option
 */
export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [partners, setPartners] = useState<HabitPartner[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function getUser() {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setUser(session?.user || null);
        
        if (session?.user) {
          // Fetch partners - handle errors gracefully
          try {
            const partnersData = await getUserPartners(session.user.id, supabase);
            setPartners(partnersData || []);
          } catch (partnerError) {
            console.warn("Could not fetch partners:", partnerError);
            setPartners([]);
          }
        }
      } catch (error) {
        console.error("Error in getUser:", error);
      } finally {
        setIsLoading(false);
      }
    }
    getUser();

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
      if (session?.user) {
        getUserPartners(session.user.id, supabase)
          .then(setPartners)
          .catch((err) => {
            console.warn("Could not fetch partners on auth change:", err);
            setPartners([]);
          });
      } else {
        setPartners([]);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/login");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-indigo-500 border-t-transparent mb-4"></div>
          <p className="text-lg font-semibold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            Loading profile...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-indigo-50 to-purple-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-5xl font-extrabold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
            Profile
          </h1>
          <p className="text-gray-600 text-lg">Manage your account settings</p>
        </div>

        {/* Profile Card */}
        <div className="bg-gradient-to-br from-white to-indigo-50 rounded-2xl shadow-xl border-2 border-indigo-100 overflow-hidden">
          {/* Header Section */}
          <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 px-8 py-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center text-3xl shadow-lg">
                👤
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">Account Information</h2>
                <p className="text-indigo-100">Your profile details</p>
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="p-8">
            <div className="space-y-6">
              {/* Email */}
              <div className="bg-white rounded-xl p-5 shadow-md border border-indigo-100">
                <label className="block text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <p className="text-gray-900 text-xl font-semibold">{user?.email || "N/A"}</p>
              </div>

              {/* User ID */}
              <div className="bg-white rounded-xl p-5 shadow-md border border-indigo-100">
                <label className="block text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-2">
                  User ID
                </label>
                <p className="text-gray-700 text-sm font-mono break-all bg-gray-50 p-3 rounded-lg">
                  {user?.id || "N/A"}
                </p>
              </div>

              {/* Account Created */}
              <div className="bg-white rounded-xl p-5 shadow-md border border-indigo-100">
                <label className="block text-xs font-semibold text-indigo-600 uppercase tracking-wider mb-2">
                  Account Created
                </label>
                <div className="flex items-center gap-2">
                  <span className="text-2xl">📅</span>
                  <p className="text-gray-700 text-lg font-medium">
                    {user?.created_at
                      ? new Date(user.created_at).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })
                      : "N/A"}
                  </p>
                </div>
              </div>

              {/* Partners Section */}
              <div className="pt-6 border-t-2 border-indigo-100">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Accountability Partners</h3>
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/partners">
                      <Users className="h-4 w-4 mr-2" />
                      View All
                    </Link>
                  </Button>
                </div>
                {partners.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No partners yet. Invite someone from a habit page!
                  </p>
                ) : (
                  <div className="space-y-2">
                    {partners.slice(0, 3).map((partner) => (
                      <div
                        key={partner.id}
                        className="flex items-center justify-between p-2 rounded-lg bg-muted"
                      >
                        <span className="text-sm font-medium">{partner.partner_email}</span>
                        <Badge variant="secondary">{partner.status}</Badge>
                      </div>
                    ))}
                    {partners.length > 3 && (
                      <p className="text-xs text-muted-foreground">
                        +{partners.length - 3} more partner{partners.length - 3 !== 1 ? "s" : ""}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Notification Settings */}
              <div className="pt-6 border-t-2 border-indigo-100">
                <NotificationSettings />
              </div>

              {/* Logout Button */}
              <div className="pt-6 border-t-2 border-indigo-100">
                <button
                  onClick={handleLogout}
                  className="w-full px-6 py-3 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-xl hover:from-red-600 hover:to-pink-600 transition-all shadow-lg hover:shadow-xl transform hover:scale-105 font-semibold"
                >
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

