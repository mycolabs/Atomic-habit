"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { sendNudge } from "@/lib/partnerHelpers";
import { supabase } from "@/lib/supabaseClient";
import { Heart, Zap } from "lucide-react";
import type { HabitPartner } from "@/lib/partnerHelpers";

interface PartnerCardProps {
  partner: HabitPartner;
  habitId: string;
  onNudgeSent?: () => void;
}

/**
 * Card component displaying a partner and actions
 */
export default function PartnerCard({ partner, habitId, onNudgeSent }: PartnerCardProps) {
  const [isSending, setIsSending] = useState(false);

  const getInitials = (email: string) => {
    return email.substring(0, 2).toUpperCase();
  };

  const handleSendNudge = async (type: "nudge" | "encourage") => {
    if (!partner.partner_id) return;

    setIsSending(true);
    try {
      const result = await sendNudge(habitId, partner.partner_id, type, undefined, supabase);
      if (result.success) {
        onNudgeSent?.();
      } else {
        alert("Failed to send: " + result.error);
      }
    } catch (error) {
      console.error("Error sending nudge:", error);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar>
              <AvatarFallback className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white">
                {getInitials(partner.partner_email)}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-base">{partner.partner_email}</CardTitle>
              <CardDescription>
                {partner.inviter_id === partner.partner_id ? "You invited them" : "They invited you"}
              </CardDescription>
            </div>
          </div>
          <Badge variant="secondary">{partner.status}</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleSendNudge("nudge")}
            disabled={isSending || partner.status !== "accepted"}
          >
            <Zap className="h-4 w-4 mr-2" />
            Nudge
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleSendNudge("encourage")}
            disabled={isSending || partner.status !== "accepted"}
          >
            <Heart className="h-4 w-4 mr-2" />
            Encourage
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

