import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Sparkles,
  Tag,
  CheckCheck,
  ChevronDown,
  ChevronUp,
  Rocket,
  Wrench,
  Bug,
  Shield,
  Pin,
  Calendar,
} from "lucide-react";

const CATEGORY_CONFIG: Record<string, { label: string; color: string; icon: any }> = {
  feature: {
    label: "New Feature",
    color: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300",
    icon: Rocket,
  },
  improvement: {
    label: "Improvement",
    color: "bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-300",
    icon: Wrench,
  },
  bugfix: {
    label: "Bug Fix",
    color: "bg-orange-100 text-orange-800 dark:bg-orange-900/40 dark:text-orange-300",
    icon: Bug,
  },
  security: {
    label: "Security",
    color: "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300",
    icon: Shield,
  },
};

function ReleaseNoteCard({ note, onMarkRead }: { note: any; onMarkRead: (id: number) => void }) {
  const [expanded, setExpanded] = useState(false);
  const category = CATEGORY_CONFIG[note.category] || CATEGORY_CONFIG.feature;
  const CategoryIcon = category.icon;
  const tags = note.tags || [];

  const handleExpand = () => {
    if (!expanded) {
      onMarkRead(note.id);
    }
    setExpanded(!expanded);
  };

  return (
    <Card
      data-testid={`release-note-card-${note.id}`}
      className="mb-4 hover:shadow-md transition-shadow"
    >
      {" "}
      <CardHeader className="pb-2 cursor-pointer" onClick={handleExpand}>
        {" "}
        <div className="flex items-start justify-between">
          {" "}
          <div className="flex items-start gap-3 flex-1">
            {" "}
            <div className={`p-2 rounded-lg ${category.color.split(" ")[0]}`}>
              {" "}
              <CategoryIcon
                className={`h-4 w-4 ${category.color.split(" ").slice(1).join(" ")}`}
              />{" "}
            </div>{" "}
            <div className="flex-1 min-w-0">
              {" "}
              <div className="flex items-center gap-2 flex-wrap">
                {" "}
                {note.isPinned && <Pin className="h-3.5 w-3.5 text-amber-500" />}
                <CardTitle className="text-base">{note.title}</CardTitle>{" "}
              </div>{" "}
              <CardDescription className="mt-1">{note.summary}</CardDescription>{" "}
              <div className="flex items-center gap-2 mt-2 flex-wrap">
                {" "}
                <Badge className={category.color} variant="secondary">
                  {category.label}
                </Badge>{" "}
                {note.version && (
                  <Badge variant="outline" className="text-xs">
                    v{note.version}
                  </Badge>
                )}
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  {" "}
                  <Calendar className="h-3 w-3" />{" "}
                  {new Date(note.releasedAt).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>{" "}
              </div>{" "}
            </div>{" "}
          </div>{" "}
          <Button
            variant="ghost"
            size="sm"
            data-testid={`toggle-note-${note.id}`}
            onClick={(e) => {
              e.stopPropagation();
              setExpanded(!expanded);
            }}
          >
            {" "}
            {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>{" "}
        </div>{" "}
      </CardHeader>{" "}
      {expanded && (
        <CardContent className="pt-2">
          {" "}
          <div className="prose prose-sm dark:prose-invert max-w-none whitespace-pre-wrap text-sm leading-relaxed">
            {" "}
            {note.content.split("\n").map((line: string, idx: number) => {
              if (line.startsWith("- **")) {
                const match = line.match(/^- \*\*(.+?)\*\*:?\s*(.*)/);
                if (match) {
                  return (
                    <div key={idx} className="flex items-start gap-2 py-0.5">
                      {" "}
                      <span className="text-primary mt-1">•</span>{" "}
                      <div>
                        {" "}
                        <span className="font-semibold">{match[1]}</span>{" "}
                        {match[2] && <span className="text-muted-foreground">: {match[2]}</span>}
                      </div>{" "}
                    </div>
                  );
                }
              }
              if (line.startsWith("## ") || line.startsWith("### ")) {
                return (
                  <h4 key={idx} className="font-semibold mt-3 mb-1">
                    {line.replace(/^#+\s*/, "")}
                  </h4>
                );
              }
              if (line.trim() === "") return <div key={idx} className="h-2" />;
              return (
                <p key={idx} className="text-sm">
                  {line}
                </p>
              );
            })}
          </div>{" "}
          {tags.length > 0 && (
            <div className="flex items-center gap-2 mt-4 pt-3 border-t">
              {" "}
              <Tag className="h-3 w-3 text-muted-foreground" />{" "}
              {tags.map((tag: string) => (
                <Badge key={tag} variant="outline" className="text-xs">
                  {tag}
                </Badge>
              ))}
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}

export default function ReleaseNotes() {
  const { toast } = useToast();
  const [filter, setFilter] = useState<string>("all");

  const {
    data: notesResp,
    isLoading,
    isError,
  } = useQuery({ queryKey: ["/api/release-notes"], staleTime: 5 * 60 * 1000 });
  const { data: unreadResp } = useQuery({
    queryKey: ["/api/release-notes/unread-count"],
    staleTime: 5 * 60 * 1000,
  });

  const notes = (notesResp as any)?.data || [];
  const unreadCount = (unreadResp as any)?.data?.unreadCount || 0;

  const markReadMutation = useMutation({
    mutationFn: async (noteId: number) => {
      await apiRequest("POST", `/api/release-notes/${noteId}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/release-notes/unread-count"] });
    },
  });

  const markAllReadMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/release-notes/mark-all-read");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/release-notes/unread-count"] });
      toast({ title: "All caught up!", description: "All release notes marked as read." });
    },
  });

  const filteredNotes = filter === "all" ? notes : notes.filter((n: any) => n.category === filter);

  return (
    <div className="container mx-auto max-w-4xl py-8 px-4" data-testid="release-notes-page">
      {" "}
      <div className="flex items-center justify-between mb-6">
        {" "}
        <div className="flex items-center gap-3">
          {" "}
          <Sparkles className="h-7 w-7 text-primary" />{" "}
          <div>
            {" "}
            <h1 className="text-2xl font-bold tracking-tight">What's New</h1>{" "}
            <p className="text-muted-foreground text-sm">
              Latest features, improvements, and updates to
            </p>{" "}
          </div>{" "}
        </div>{" "}
        {unreadCount > 0 && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => markAllReadMutation.mutate()}
            disabled={markAllReadMutation.isPending}
            data-testid="mark-all-read-btn"
          >
            {" "}
            <CheckCheck className="h-4 w-4 mr-2" /> Mark all read ({unreadCount})
          </Button>
        )}
      </div>{" "}
      <div className="flex items-center gap-2 mb-6 flex-wrap">
        {" "}
        {[
          { key: "all", label: "All Updates" },
          { key: "feature", label: "Features" },
          { key: "improvement", label: "Improvements" },
          { key: "bugfix", label: "Bug Fixes" },
          { key: "security", label: "Security" },
        ].map(({ key, label }) => (
          <Button
            key={key}
            variant={filter === key ? "default" : "outline"}
            size="sm"
            onClick={() => setFilter(key)}
            data-testid={`filter-${key}`}
          >
            {" "}
            {label}
          </Button>
        ))}
      </div>{" "}
      {isLoading ? (
        <div className="space-y-4">
          {" "}
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-32 w-full" />
          ))}
        </div>
      ) : filteredNotes.length === 0 ? (
        <Card>
          {" "}
          <CardContent className="py-12 text-center">
            {" "}
            <Sparkles className="h-10 w-10 text-muted-foreground mx-auto mb-3" />{" "}
            <p className="text-muted-foreground">No updates in this category</p>{" "}
          </CardContent>{" "}
        </Card>
      ) : (
        <div>
          {" "}
          {filteredNotes.map((note: any) => (
            <ReleaseNoteCard
              key={note.id}
              note={note}
              onMarkRead={(id) => markReadMutation.mutate(id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
