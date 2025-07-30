import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Bell, CheckCircle } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface BuilderAvailabilityModalProps {
  isOpen: boolean;
  onClose: () => void;
  zipCode: string;
  furnitureType?: string;
  budget?: number;
  description?: string;
}

export function BuilderAvailabilityModal({
  isOpen,
  onClose,
  zipCode,
  furnitureType = "",
  budget = 0,
  description = ""
}: BuilderAvailabilityModalProps) {
  const [radius, setRadius] = useState("25");
  const [localFurnitureType, setLocalFurnitureType] = useState(furnitureType);
  const [localBudget, setLocalBudget] = useState(budget?.toString() || "");
  const [localDescription, setLocalDescription] = useState(description);
  const [isSuccess, setIsSuccess] = useState(false);
  const { toast } = useToast();

  const createNotificationMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/builder-notifications", data);
      return response.json();
    },
    onSuccess: () => {
      setIsSuccess(true);
      toast({
        title: "Notification Created",
        description: "We'll notify you when builders become available in your area.",
      });
    },
    onError: (error: any) => {
      console.error("Error creating notification:", error);
      toast({
        title: "Error",
        description: "Failed to create notification. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    createNotificationMutation.mutate({
      zipCode,
      radius: parseInt(radius),
      furnitureType: localFurnitureType || null,
      budget: localBudget ? parseFloat(localBudget) : null,
      description: localDescription || null,
    });
  };

  if (isSuccess) {
    return (
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <DialogTitle className="text-xl font-medium text-neutral">
              You're All Set!
            </DialogTitle>
            <DialogDescription className="text-neutral-light">
              We'll send you an email notification as soon as builders become available in your area.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-center pt-4">
            <Button onClick={onClose} className="w-full bg-primary hover:bg-primary/90">
              Got It
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100">
            <Bell className="h-6 w-6 text-amber-600" />
          </div>
          <DialogTitle className="text-xl font-medium text-neutral text-center">
            No Builders Available
          </DialogTitle>
          <DialogDescription className="text-neutral-light text-center">
            Unfortunately, there are no verified builders in your area ({zipCode}) right now. 
            But don't worry – we're constantly growing our network!
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          <div className="space-y-2">
            <Label htmlFor="radius">Search Radius</Label>
            <Select value={radius} onValueChange={setRadius}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="10">10 miles</SelectItem>
                <SelectItem value="25">25 miles</SelectItem>
                <SelectItem value="50">50 miles</SelectItem>
                <SelectItem value="100">100 miles</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="furnitureType">Furniture Type (Optional)</Label>
            <Input
              id="furnitureType"
              placeholder="e.g., dining table, bookshelf, custom cabinet"
              value={localFurnitureType}
              onChange={(e) => setLocalFurnitureType(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="budget">Budget Range (Optional)</Label>
            <Input
              id="budget"
              type="number"
              placeholder="e.g., 1500"
              value={localBudget}
              onChange={(e) => setLocalBudget(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Project Description (Optional)</Label>
            <Textarea
              id="description"
              placeholder="Brief description of what you're looking for..."
              value={localDescription}
              onChange={(e) => setLocalDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="bg-sage-light p-4 rounded-lg">
            <h4 className="font-medium text-neutral mb-2">What happens next?</h4>
            <ul className="text-sm text-neutral-light space-y-1">
              <li>• We'll monitor builder availability in your area</li>
              <li>• You'll get an email when new builders join your region</li>
              <li>• Your request details will be shared with newly verified builders</li>
              <li>• You can manage your notifications anytime in your dashboard</li>
            </ul>
          </div>
        </div>

        <div className="flex gap-3 pt-4">
          <Button variant="outline" onClick={onClose} className="flex-1">
            Maybe Later
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={createNotificationMutation.isPending}
            className="flex-1 bg-primary hover:bg-primary/90"
          >
            {createNotificationMutation.isPending ? "Setting Up..." : "Notify Me"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}