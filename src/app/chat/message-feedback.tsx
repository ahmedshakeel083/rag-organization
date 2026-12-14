"use client";

import { useState } from "react";
import { ThumbsDown, ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import type { ChatFeedback as FeedbackValue } from "@/lib/chat/types";
import { submitChatFeedback } from "./actions";

type Props = {
  conversationId: string;
  messageId: string;
  initialFeedback: FeedbackValue | null;
};

export function MessageFeedback({ conversationId, messageId, initialFeedback }: Props) {
  const [rating, setRating] = useState<FeedbackValue["rating"] | null>(
    initialFeedback?.rating ?? null
  );
  const [comment, setComment] = useState(initialFeedback?.comment ?? "");
  const [editing, setEditing] = useState(!initialFeedback);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(Boolean(initialFeedback));
  const [saving, setSaving] = useState(false);

  async function save() {
    if (!rating || saving) return;
    setSaving(true);
    setError(null);
    try {
      const result = await submitChatFeedback({
        conversationId,
        messageId,
        rating,
        comment: comment.trim() || null,
      });
      if (!result) throw new Error("Feedback target not found");
      setEditing(false);
      setSaved(true);
    } catch {
      setError("Could not save feedback. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mt-2 space-y-2">
      {editing ? (
        <>
          <div className="flex gap-2">
            <Button
              aria-pressed={rating === "helpful"}
              onClick={() => setRating("helpful")}
              size="sm"
              variant={rating === "helpful" ? "secondary" : "outline"}
            >
              <ThumbsUp /> Helpful
            </Button>
            <Button
              aria-pressed={rating === "not_helpful"}
              onClick={() => setRating("not_helpful")}
              size="sm"
              variant={rating === "not_helpful" ? "secondary" : "outline"}
            >
              <ThumbsDown /> Not helpful
            </Button>
          </div>
          {rating && (
            <>
              <Textarea
                className="w-1/2"
                aria-label="Optional feedback comment"
                maxLength={2000}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Add an optional comment"
                rows={2}
                value={comment}
              />
              <Button
                disabled={!rating || saving}
                onClick={() => void save()}
                size="sm"
              >
                {saving ? "Saving..." : "Save feedback"}
              </Button>
            </>
          )}
        </>
      ) : (
        <Button onClick={() => setEditing(true)} size="sm" variant="ghost">
          {saved ? "Update feedback" : "Leave feedback"}
        </Button>
      )}
      {error && <Alert variant="destructive"><AlertDescription>{error}</AlertDescription></Alert>}
    </div>
  );
}
