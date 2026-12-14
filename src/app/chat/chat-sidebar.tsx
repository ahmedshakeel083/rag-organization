"use client";

import { MessageSquarePlus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

export type ConversationSummary = {
  id: string;
  title: string;
  updatedAt: string;
};

type Props = {
  conversations: ConversationSummary[];
  activeId: string | null;
  hasMore: boolean;
  onCreate: () => void;
  onLoadMore: () => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
};

export function ChatSidebar({
  conversations, activeId, hasMore, onCreate, onLoadMore, onSelect, onDelete,
}: Props) {
  return (
    <aside className="flex w-64 shrink-0 flex-col gap-3 rounded-lg border p-3">
      <Button onClick={onCreate}><MessageSquarePlus /> New conversation</Button>
      <ScrollArea className="min-h-0 flex-1">
        <nav aria-label="Your conversations" className="space-y-1">
          {conversations.map((item) => (
            <div className="flex items-center gap-1" key={item.id}>
              <Button
                className="min-w-0 flex-1 justify-start truncate"
                onClick={() => onSelect(item.id)}
                variant={item.id === activeId ? "secondary" : "ghost"}
              >
                {item.title}
              </Button>
              <AlertDialog>
                <AlertDialogTrigger
                  render={<Button aria-label={`Delete ${item.title}`} size="icon-sm" variant="ghost" />}
                >
                  <Trash2 />
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Delete this conversation?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Its messages and feedback will be permanently deleted.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => onDelete(item.id)}>Delete</AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          ))}
          {hasMore && (
            <Button className="w-full" onClick={onLoadMore} variant="outline">
              Load older conversations
            </Button>
          )}
        </nav>
      </ScrollArea>
    </aside>
  );
}
