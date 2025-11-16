"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { invitePartner } from "@/lib/partnerHelpers";
import { supabase } from "@/lib/supabaseClient";
import { Mail } from "lucide-react";

interface InvitePartnerDialogProps {
  isOpen: boolean;
  onClose: () => void;
  habitId: string;
  habitTitle: string;
  onSuccess?: () => void;
}

/**
 * Dialog component for inviting an accountability partner
 */
export default function InvitePartnerDialog({
  isOpen,
  onClose,
  habitId,
  habitTitle,
  onSuccess,
}: InvitePartnerDialogProps) {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setError("Please enter an email address");
      return;
    }

    setIsLoading(true);
    setError("");
    setSuccess(false);

    const result = await invitePartner(habitId, email.trim(), supabase);

    if (result.success) {
      setSuccess(true);
      setEmail("");
      setTimeout(() => {
        onSuccess?.();
        onClose();
        setSuccess(false);
      }, 2000);
    } else {
      setError(result.error || "Failed to send invite");
    }

    setIsLoading(false);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Invite Accountability Partner</DialogTitle>
          <DialogDescription>
            Invite someone to track your progress on "{habitTitle}"
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Partner Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="partner@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10"
                disabled={isLoading || success}
              />
            </div>
            <p className="text-xs text-muted-foreground">
              They'll receive an email invitation to join as your accountability partner
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-md bg-destructive/10 text-destructive text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="p-3 rounded-md bg-green-500/10 text-green-600 text-sm">
              Invitation sent successfully! ✨
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || success || !email.trim()}>
              {isLoading ? "Sending..." : success ? "Sent!" : "Send Invitation"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

