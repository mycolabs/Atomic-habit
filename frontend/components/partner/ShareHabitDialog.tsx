"use client";

import { useState, useEffect } from "react";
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
import { supabase } from "@/lib/supabaseClient";
import { Share2, Copy, Check } from "lucide-react";

interface ShareHabitDialogProps {
  isOpen: boolean;
  onClose: () => void;
  habitId: string;
  habitTitle: string;
  isPublic: boolean;
  shareToken?: string;
  onUpdate?: () => void;
}

/**
 * Dialog component for sharing a habit publicly
 */
export default function ShareHabitDialog({
  isOpen,
  onClose,
  habitId,
  habitTitle,
  isPublic,
  shareToken,
  onUpdate,
}: ShareHabitDialogProps) {
  const [isUpdating, setIsUpdating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [publicStatus, setPublicStatus] = useState(isPublic);

  useEffect(() => {
    setPublicStatus(isPublic);
  }, [isPublic]);

  const shareUrl = shareToken
    ? `${window.location.origin}/share/${shareToken}`
    : "";

  const handleTogglePublic = async () => {
    setIsUpdating(true);
    try {
      const { error } = await supabase
        .from("habits")
        .update({ is_public: !publicStatus })
        .eq("id", habitId);

      if (error) {
        console.error("Error updating public status:", error);
        alert("Error updating sharing settings: " + error.message);
      } else {
        setPublicStatus(!publicStatus);
        onUpdate?.();
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCopyLink = async () => {
    if (!shareUrl) return;

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Share Habit</DialogTitle>
          <DialogDescription>
            Make "{habitTitle}" publicly viewable or share with accountability partners
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Public Toggle */}
          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div>
              <Label className="text-base font-semibold">Public Sharing</Label>
              <p className="text-sm text-muted-foreground">
                Allow anyone with the link to view your habit progress
              </p>
            </div>
            <button
              type="button"
              onClick={handleTogglePublic}
              disabled={isUpdating}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                publicStatus ? "bg-primary" : "bg-gray-300"
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  publicStatus ? "translate-x-6" : "translate-x-1"
                }`}
              />
            </button>
          </div>

          {/* Share Link */}
          {publicStatus && shareUrl && (
            <div className="space-y-2">
              <Label>Share Link</Label>
              <div className="flex gap-2">
                <Input value={shareUrl} readOnly className="font-mono text-sm" />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleCopyLink}
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-green-600" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                Share this link to let others view your habit progress
              </p>
            </div>
          )}

          {publicStatus && !shareUrl && (
            <div className="p-3 rounded-md bg-yellow-500/10 text-yellow-600 text-sm">
              Share link will be generated after saving...
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

