import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Heart, Share2 } from "lucide-react";

interface AuthGateModalProps {
  open: boolean;
  onClose: () => void;
  action?: "save" | "share";
}

export function AuthGateModal({ open, onClose, action = "save" }: AuthGateModalProps) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-sm text-center">
        <DialogHeader className="items-center pb-2">
          <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-3">
            {action === "save" ? (
              <Heart className="h-6 w-6 text-primary" />
            ) : (
              <Share2 className="h-6 w-6 text-primary" />
            )}
          </div>
          <DialogTitle className="font-display text-xl text-neutral">
            {action === "save" ? "Save to your inspiration" : "Share this piece"}
          </DialogTitle>
          <DialogDescription className="text-sm text-neutral-light leading-relaxed">
            {action === "save"
              ? "Sign in to save pieces you love and revisit them anytime."
              : "Sign in to share this piece with friends and the community."}
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-2 pt-2">
          <Button
            className="w-full bg-primary hover:bg-primary/90 text-white"
            onClick={() => { window.location.href = "/api/login"; }}
          >
            Sign in
          </Button>
          <Button variant="ghost" className="w-full text-neutral-light" onClick={onClose}>
            Not now
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
