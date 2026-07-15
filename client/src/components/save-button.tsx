import { useState } from "react";
import { Heart } from "lucide-react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { AuthGateModal } from "./auth-gate-modal";
import { cn } from "@/lib/utils";

interface SaveButtonProps {
  itemType: "portfolio_item" | "marketplace_listing";
  itemId: number;
  className?: string;
  size?: "sm" | "md";
}

export function SaveButton({ itemType, itemId, className, size = "md" }: SaveButtonProps) {
  const { isAuthenticated } = useAuth();
  const [showGate, setShowGate] = useState(false);
  const queryClient = useQueryClient();

  const { data: saveData } = useQuery({
    queryKey: ["/api/saves/check", itemType, itemId],
    queryFn: () =>
      fetch(`/api/saves/check?itemType=${itemType}&itemId=${itemId}`)
        .then((r) => r.json()),
    enabled: isAuthenticated,
    staleTime: 30000,
  });

  const saved = isAuthenticated ? !!saveData?.saved : false;

  const toggle = useMutation({
    mutationFn: () =>
      apiRequest("POST", "/api/saves/toggle", { itemType, itemId }).then((r) => r.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/saves/check", itemType, itemId] });
      queryClient.invalidateQueries({ queryKey: ["/api/saves"] });
    },
  });

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      setShowGate(true);
      return;
    }
    toggle.mutate();
  };

  const iconSize = size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4";
  const btnSize = size === "sm" ? "w-7 h-7" : "w-9 h-9";

  return (
    <>
      <button
        onClick={handleClick}
        className={cn(
          btnSize,
          "rounded-full bg-white/90 backdrop-blur-sm shadow-sm flex items-center justify-center transition-all hover:scale-110 active:scale-95",
          className
        )}
        aria-label={saved ? "Remove from inspiration" : "Save to inspiration"}
      >
        <Heart
          className={cn(
            iconSize,
            "transition-colors",
            saved ? "fill-red-500 text-red-500" : "text-neutral/70"
          )}
        />
      </button>
      <AuthGateModal open={showGate} onClose={() => setShowGate(false)} action="save" />
    </>
  );
}
