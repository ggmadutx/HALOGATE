import { useState } from "react";
import { Mail, MessageCircle, ExternalLink, Clock, Copy, Check } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

interface SupportContactModalProps {
  trigger?: React.ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function SupportContactModal({ trigger, open, onOpenChange }: SupportContactModalProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const supportEmail = "support@halogate.io";

  const copyEmail = () => {
    navigator.clipboard.writeText(supportEmail);
    setCopied(true);
    toast({
      title: "Email Copied",
      description: "Support email has been copied to your clipboard.",
    });
    setTimeout(() => setCopied(false), 2000);
  };

  const content = (
    <DialogContent className="max-w-md" data-testid="modal-support-contact">
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2" data-testid="text-support-modal-title">
          <MessageCircle className="h-5 w-5" />
          Contact Support
        </DialogTitle>
        <DialogDescription data-testid="text-support-modal-description">
          Get help from our team or browse documentation
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-6 py-4">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Mail className="h-4 w-4" />
            Email Support
          </div>
          <div className="flex items-center gap-2 p-3 rounded-lg border bg-muted/30">
            <span className="flex-1 text-sm font-mono" data-testid="text-support-email">
              {supportEmail}
            </span>
            <Button
              size="sm"
              variant="outline"
              onClick={copyEmail}
              data-testid="button-copy-support-email"
            >
              {copied ? (
                <Check className="h-4 w-4 text-green-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        <div className="flex items-start gap-2 p-3 rounded-lg border border-yellow-500/20 bg-yellow-500/5">
          <Clock className="h-4 w-4 text-yellow-600 mt-0.5 shrink-0" />
          <p className="text-sm text-muted-foreground" data-testid="text-support-hours-notice">
            We respond within business hours, prioritized by impact
          </p>
        </div>

        <div className="space-y-3">
          <div className="text-sm font-medium">Documentation & Resources</div>
          <div className="space-y-2">
            <Button
              asChild
              variant="outline"
              className="w-full justify-between"
              data-testid="link-guidance"
            >
              <Link href="/guidance" onClick={() => onOpenChange?.(false)}>
                <span className="flex items-center gap-2">
                  <ExternalLink className="h-4 w-4" />
                  Platform Guidance
                </span>
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="w-full justify-between"
              data-testid="link-customer-portal-manual"
            >
              <Link href="/customer-portal-manual" onClick={() => onOpenChange?.(false)}>
                <span className="flex items-center gap-2">
                  <ExternalLink className="h-4 w-4" />
                  Customer Portal Manual
                </span>
              </Link>
            </Button>
          </div>
        </div>

        <div className="pt-2">
          <a href={`mailto:${supportEmail}`}>
            <Button className="w-full" data-testid="button-send-email">
              <Mail className="h-4 w-4 mr-2" />
              Send Email to Support
            </Button>
          </a>
        </div>
      </div>
    </DialogContent>
  );

  if (open !== undefined && onOpenChange) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
        {content}
      </Dialog>
    );
  }

  return (
    <Dialog>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      {content}
    </Dialog>
  );
}
