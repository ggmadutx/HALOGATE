import { ReactNode, useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PublicLayout } from "@/components/public/PublicLayout";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { fetchWithCsrf } from "@/lib/queryClient";
import {
  ArrowLeft,
  ArrowRight,
  FileText,
  Clock,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  MessageSquare,
  Send,
  Shield,
  Users,
} from "lucide-react";

export interface WhitepaperSection {
  id: string;
  number: string;
  title: string;
  content: ReactNode;
}

export interface WhitepaperCitation {
  title: string;
  url: string;
  description: string;
}

export interface WhitepaperProps {
  title: string;
  tagline: string;
  readTime: string;
  publishedDate: string;
  abstract: ReactNode;
  tableOfContents: { number: string; title: string; id: string }[];
  sections: WhitepaperSection[];
  citations: WhitepaperCitation[];
  methodologyNote: string;
  ctaDemo?: {
    title: string;
    description: string;
    url: string;
    buttonText: string;
  };
  ctaSecondary?: {
    text: string;
    url: string;
  };
}

interface Comment {
  id: string;
  author: string;
  content: string;
  timestamp: string;
}

export function WhitepaperTemplate({
  title,
  tagline,
  readTime,
  publishedDate,
  abstract,
  tableOfContents,
  sections,
  citations,
  methodologyNote,
  ctaDemo,
  ctaSecondary,
}: WhitepaperProps) {
  const { toast } = useToast();
  const [comment, setComment] = useState("");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [comments, setComments] = useState<Comment[]>([]);

  const submitCommentMutation = useMutation({
    mutationFn: async (data: { content: string; email?: string; name?: string }) => {
      const response = await fetchWithCsrf("/api/whitepaper/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to submit comment");
      return response.json();
    },
    onSuccess: (newComment) => {
      setComments([newComment, ...comments]);
      setComment("");
      setEmail("");
      setName("");
      toast({
        title: "Comment submitted",
        description: "Thank you for your feedback!",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit comment. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmitComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;

    submitCommentMutation.mutate({
      content: comment,
      email: email.trim() || undefined,
      name: name.trim() || undefined,
    });
  };

  return (
    <PublicLayout breadcrumbs={[{ label: "Insights", href: "/insights" }, { label: title }]}>
      <article className="py-16 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto">
          <div className="mb-6">
            <Button
              asChild
              variant="ghost"
              size="icon"
              data-testid="button-back"
              aria-label="Go back"
            >
              <Link href="/insights">
                <ArrowLeft className="h-5 w-5" />
              </Link>
            </Button>
          </div>
          {/* Header */}
          <div className="mb-12">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <Badge variant="outline" className="bg-teal-500/10 text-teal-500 border-teal-500/20">
                <FileText className="mr-1 h-3 w-3" />
                Research Whitepaper
              </Badge>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Clock className="h-3 w-3" />
                {readTime}
              </span>
              <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
                <Calendar className="h-3 w-3" />
                {publishedDate}
              </span>
            </div>

            <h1 className="text-4xl md:text-6xl font-bold mb-6">{title}</h1>

            <p className="text-2xl text-gray-600 dark:text-gray-400 mb-4">{tagline}</p>
          </div>

          {/* Abstract Box */}
          <Card className="my-12 border-teal-500/30 bg-gradient-to-r from-teal-500/5 to-cyan-500/5">
            <CardContent className="py-8">
              <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">Abstract</h2>
              <div className="text-gray-700 dark:text-gray-300 leading-relaxed">{abstract}</div>
            </CardContent>
          </Card>

          {/* Table of Contents */}
          <Card className="my-12 border-gray-200 dark:border-white/10">
            <CardContent className="py-6">
              <h3 className="font-bold mb-4 text-gray-900 dark:text-white">Table of Contents</h3>
              <ol className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                {tableOfContents.map((item) => (
                  <li key={item.id} className="flex gap-2">
                    <span className="font-mono">{item.number}</span>
                    <a href={`#${item.id}`} className="hover:text-teal-500">
                      {item.title}
                    </a>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          {/* Quick CTA */}
          {ctaDemo && (
            <div className="mb-12 p-6 rounded-xl bg-gradient-to-r from-teal-500/10 to-cyan-500/10 border border-teal-500/20">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <p className="font-semibold">{ctaDemo.title}</p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{ctaDemo.description}</p>
                </div>
                <Button
                  asChild
                  className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 text-white border-0"
                >
                  <Link href={ctaDemo.url}>
                    {ctaDemo.buttonText}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>
            </div>
          )}

          <Separator className="my-12 bg-gray-200 dark:border-white/10" />

          {/* Content Sections */}
          <div className="prose prose-lg dark:prose-invert max-w-none">
            {sections.map((section) => (
              <div key={section.id} id={section.id} className="mb-12">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3 mb-6">
                  <span className="text-teal-500">{section.number}</span> {section.title}
                </h2>
                <div className="text-gray-600 dark:text-gray-400 leading-relaxed">
                  {section.content}
                </div>
                <Separator className="my-12 bg-gray-200 dark:border-white/10" />
              </div>
            ))}
          </div>

          {/* Comments Section */}
          <div id="comments" className="my-16">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-3">
              <MessageSquare className="h-6 w-6 text-teal-500" />
              Discussion & Feedback
            </h2>

            <Card className="border-gray-200 dark:border-white/10 mb-8">
              <CardContent className="py-8">
                <form onSubmit={handleSubmitComment}>
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="comment" className="text-gray-900 dark:text-white">
                        Share your thoughts on this whitepaper
                      </Label>
                      <Textarea
                        id="comment"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Your feedback, questions, or additional perspectives..."
                        className="mt-2 min-h-[120px]"
                        required
                      />
                    </div>

                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name" className="text-gray-900 dark:text-white">
                          Name (optional)
                        </Label>
                        <Input
                          id="name"
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Your name"
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label htmlFor="email" className="text-gray-900 dark:text-white">
                          Email (optional, never shared)
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="your@email.com"
                          className="mt-2"
                        />
                      </div>
                    </div>

                    <div className="flex items-start gap-2 text-xs text-gray-500 dark:text-gray-500 bg-gray-50 dark:bg-white/[0.02] p-3 rounded-lg">
                      <Shield className="h-4 w-4 flex-shrink-0 mt-0.5" />
                      <p>
                        <strong>Privacy Notice:</strong> Your email is optional and will only be
                        used to respond to your comment if needed. We do not share, sell, or track
                        your data.
                      </p>
                    </div>

                    <Button
                      type="submit"
                      disabled={submitCommentMutation.isPending}
                      className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 text-white border-0"
                    >
                      {submitCommentMutation.isPending ? "Submitting..." : "Post Comment"}
                      <Send className="ml-2 h-4 w-4" />
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>

            {/* Display comments */}
            {comments.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Comments ({comments.length})
                </h3>
                {comments.map((c) => (
                  <Card key={c.id} className="border-gray-200 dark:border-white/10">
                    <CardContent className="py-4">
                      <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-full bg-teal-500/20 flex items-center justify-center flex-shrink-0">
                          <Users className="h-5 w-5 text-teal-500" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="font-semibold text-gray-900 dark:text-white">
                              {c.author}
                            </span>
                            <span className="text-xs text-gray-500 dark:text-gray-500">
                              {c.timestamp}
                            </span>
                          </div>
                          <p className="text-gray-600 dark:text-gray-400 text-sm">{c.content}</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          <Separator className="my-12 bg-gray-200 dark:border-white/10" />

          {/* Bottom CTA */}
          {ctaDemo && ctaSecondary && (
            <div className="rounded-xl border border-gray-200 dark:border-white/10 bg-white/50 dark:bg-white/[0.02] p-8 text-center">
              <h3 className="text-2xl font-bold mb-4 text-gray-900 dark:text-white">
                {ctaDemo.title}
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">{ctaDemo.description}</p>
              <div className="flex flex-wrap justify-center gap-4">
                <Button
                  asChild
                  className="bg-gradient-to-r from-teal-600 to-teal-500 hover:from-teal-500 hover:to-teal-400 text-white border-0"
                >
                  <Link href={ctaDemo.url}>
                    {ctaDemo.buttonText}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href={ctaSecondary.url}>{ctaSecondary.text}</Link>
                </Button>
              </div>
            </div>
          )}

          {/* Methodology Note */}
          <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-6 my-12">
            <h4 className="font-bold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Methodology & Data Sources
            </h4>
            <p className="text-sm text-gray-700 dark:text-gray-300">{methodologyNote}</p>
          </div>

          {/* Research Foundation & Citations */}
          <div className="rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50/50 dark:bg-white/[0.02] p-8 my-12">
            <h3 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
              Research Foundation & Citations
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6 text-sm">
              This whitepaper builds on peer-reviewed regulatory frameworks, published research, and
              authoritative data sources:
            </p>
            <ul className="space-y-3 text-sm text-gray-600 dark:text-gray-400">
              {citations.map((citation, index) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle2 className="h-4 w-4 text-teal-500 mt-0.5 flex-shrink-0" />
                  <span>
                    <a
                      href={citation.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-teal-600 dark:text-teal-400 hover:underline font-semibold"
                    >
                      {citation.title}
                    </a>
                    <span className="text-gray-900 dark:text-white"> - {citation.description}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </article>
    </PublicLayout>
  );
}
