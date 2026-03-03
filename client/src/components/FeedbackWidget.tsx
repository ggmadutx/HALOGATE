import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { MessageSquareHeart, Star, Send, CheckCircle2, X } from "lucide-react";

function StarRating({ rating, onRate }: { rating: number; onRate: (r: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          data-testid={`star-${star}`}
          className="p-1 transition-transform hover:scale-110"
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onRate(star)}
        >
          <Star
            className={`h-7 w-7 transition-colors ${
              star <= (hover || rating)
                ? "fill-amber-400 text-amber-400"
                : "text-muted-foreground/40"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

const RATING_LABELS: Record<number, string> = {
  1: "Very Dissatisfied",
  2: "Dissatisfied",
  3: "Neutral",
  4: "Satisfied",
  5: "Very Satisfied",
};

export default function FeedbackWidget() {
  const [open, setOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [rating, setRating] = useState(0);
  const [category, setCategory] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState("csat");
  const { toast } = useToast();

  const submitMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("POST", "/api/feedback", {
        type,
        rating: rating || undefined,
        message: message || undefined,
        category: category || undefined,
        source: "widget",
      });
    },
    onSuccess: () => {
      setSubmitted(true);
      queryClient.invalidateQueries({ queryKey: ["/api/feedback"] });
      toast({ title: "Thank you!", description: "Your feedback has been submitted." });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to submit feedback. Please try again.", variant: "destructive" });
    },
  });

  const handleReset = () => {
    setRating(0);
    setCategory("");
    setMessage("");
    setType("csat");
    setSubmitted(false);
  };

  const handleClose = () => {
    setOpen(false);
    setTimeout(handleReset, 300);
  };

  return (
    <>
      <Button
        data-testid="feedback-widget-trigger"
        onClick={() => setOpen(true)}
        className="fixed bottom-6 right-6 z-50 rounded-full h-12 w-12 p-0 shadow-lg hover:shadow-xl transition-all hover:scale-105"
        size="icon"
      >
        <MessageSquareHeart className="h-5 w-5" />
      </Button>

      <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); else setOpen(true); }}>
        <DialogContent className="sm:max-w-md" data-testid="feedback-dialog">
          {submitted ? (
            <div className="py-8 text-center" data-testid="feedback-success">
              <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Thank You!</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Your feedback helps us improve Halogate for everyone.
              </p>
              <div className="flex gap-2 justify-center">
                <Button variant="outline" onClick={handleReset} data-testid="submit-another-btn">
                  Submit Another
                </Button>
                <Button onClick={handleClose} data-testid="close-feedback-btn">
                  Done
                </Button>
              </div>
            </div>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <MessageSquareHeart className="h-5 w-5 text-primary" />
                  Share Your Feedback
                </DialogTitle>
                <DialogDescription>
                  Help us improve Halogate. Your feedback is valued and reviewed by our team.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4 pt-2">
                <div>
                  <label className="text-sm font-medium mb-2 block">Feedback Type</label>
                  <Select value={type} onValueChange={setType}>
                    <SelectTrigger data-testid="feedback-type-select">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="csat">Satisfaction Rating</SelectItem>
                      <SelectItem value="feature_request">Feature Request</SelectItem>
                      <SelectItem value="bug_report">Bug Report</SelectItem>
                      <SelectItem value="general">General Feedback</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {(type === "csat" || type === "general") && (
                  <div>
                    <label className="text-sm font-medium mb-2 block">How would you rate your experience?</label>
                    <StarRating rating={rating} onRate={setRating} />
                    {rating > 0 && (
                      <p className="text-xs text-muted-foreground mt-1">{RATING_LABELS[rating]}</p>
                    )}
                  </div>
                )}

                <div>
                  <label className="text-sm font-medium mb-2 block">Category</label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger data-testid="feedback-category-select">
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="compliance">Compliance Features</SelectItem>
                      <SelectItem value="usability">Usability & UX</SelectItem>
                      <SelectItem value="performance">Performance</SelectItem>
                      <SelectItem value="documentation">Documentation</SelectItem>
                      <SelectItem value="support">Support Experience</SelectItem>
                      <SelectItem value="blockchain">Blockchain Features</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    {type === "feature_request" ? "Describe the feature you'd like" :
                     type === "bug_report" ? "Describe the issue" : "Your message (optional)"}
                  </label>
                  <Textarea
                    data-testid="feedback-message"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      type === "feature_request" ? "I'd love to see..." :
                      type === "bug_report" ? "When I try to..." : "Tell us what you think..."
                    }
                    rows={4}
                  />
                </div>

                <Button
                  data-testid="submit-feedback-btn"
                  className="w-full"
                  onClick={() => submitMutation.mutate()}
                  disabled={submitMutation.isPending || (!rating && !message)}
                >
                  {submitMutation.isPending ? (
                    "Submitting..."
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      Submit Feedback
                    </>
                  )}
                </Button>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
