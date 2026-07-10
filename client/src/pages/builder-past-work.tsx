import { useState, useRef, useCallback } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { BuilderShell } from "@/components/builder-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
  Upload, Link2, PenLine, X, Wand2, Check, AlertCircle,
  Plus, ArrowRight, Loader2, Image as ImageIcon, Package,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────
interface DraftPiece {
  id: string;
  imageUrl: string;           // object URL (local) or remote URL
  file?: File;
  title: string;
  description: string;
  category: string;
  materials: string[];
  yearBuilt: string;
  sourceType: "upload" | "instagram" | "website" | "manual";
  sourceUrl?: string;
  aiParsed: boolean;
  aiLoading: boolean;
  saved: boolean;
}

const CATEGORIES = [
  { value: "dining_table",    label: "Dining Table" },
  { value: "coffee_table",    label: "Coffee Table" },
  { value: "desk",            label: "Desk / Workstation" },
  { value: "bed_frame",       label: "Bed Frame" },
  { value: "shelving",        label: "Shelving / Bookcase" },
  { value: "cabinet",         label: "Cabinet / Storage" },
  { value: "chair",           label: "Chair / Seating" },
  { value: "bench",           label: "Bench" },
  { value: "outdoor",         label: "Outdoor Furniture" },
  { value: "custom_built_in", label: "Custom Built-in" },
  { value: "other",           label: "Other" },
];

const uid = () => Math.random().toString(36).slice(2, 9);

// ─── Main component ───────────────────────────────────────────────────────────
export default function BuilderPastWork() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<"upload" | "url" | "manual">("upload");
  const [drafts, setDrafts] = useState<DraftPiece[]>([]);
  const [urlInput, setUrlInput] = useState("");
  const [urlImageUrl, setUrlImageUrl] = useState("");
  const [isSavingAll, setIsSavingAll] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  // ── Helpers ──────────────────────────────────────────────────────────────
  const updateDraft = (id: string, patch: Partial<DraftPiece>) =>
    setDrafts(prev => prev.map(d => d.id === id ? { ...d, ...patch } : d));

  const removeDraft = (id: string) =>
    setDrafts(prev => prev.filter(d => d.id !== id));

  const addBlankDraft = (): DraftPiece => ({
    id: uid(),
    imageUrl: "",
    title: "",
    description: "",
    category: "other",
    materials: [],
    yearBuilt: "",
    sourceType: "manual",
    aiParsed: false,
    aiLoading: false,
    saved: false,
  });

  // ── AI parse a single file ───────────────────────────────────────────────
  const aiParseFile = useCallback(async (draft: DraftPiece, file: File) => {
    updateDraft(draft.id, { aiLoading: true });
    try {
      const fd = new FormData();
      fd.append("image", file);
      const r = await fetch("/api/portfolio/ai-parse", { method: "POST", body: fd });
      if (!r.ok) throw new Error("parse failed");
      const data = await r.json();
      updateDraft(draft.id, {
        title:       data.title       || draft.title,
        description: data.description || draft.description,
        category:    data.category    || draft.category,
        materials:   data.materials   || [],
        aiParsed:    true,
        aiLoading:   false,
      });
    } catch {
      updateDraft(draft.id, { aiLoading: false });
    }
  }, []);

  // ── File drop / select ───────────────────────────────────────────────────
  const handleFiles = useCallback(async (files: FileList | File[]) => {
    const arr = Array.from(files).filter(f => f.type.startsWith("image/")).slice(0, 10);
    if (!arr.length) return;

    const newDrafts: DraftPiece[] = arr.map(file => ({
      id: uid(),
      imageUrl: URL.createObjectURL(file),
      file,
      title: file.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "),
      description: "",
      category: "other",
      materials: [],
      yearBuilt: "",
      sourceType: "upload" as const,
      aiParsed: false,
      aiLoading: true,
      saved: false,
    }));

    setDrafts(prev => [...prev, ...newDrafts]);

    // Trigger AI parse for each
    for (const d of newDrafts) {
      const file = arr.find(f => URL.createObjectURL(f) === d.imageUrl || d.title === f.name.replace(/\.[^.]+$/, "").replace(/[-_]/g, " "));
      if (file) aiParseFile(d, file);
    }
  }, [aiParseFile]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  }, [handleFiles]);

  // ── URL import ───────────────────────────────────────────────────────────
  const handleUrlAdd = () => {
    if (!urlImageUrl.trim()) {
      toast({ title: "Image URL required", description: "Paste a direct image URL to the piece.", variant: "destructive" });
      return;
    }
    const sourceType = urlInput.includes("instagram") ? "instagram" : "website";
    const newDraft: DraftPiece = {
      id: uid(),
      imageUrl: urlImageUrl.trim(),
      title: "",
      description: "",
      category: "other",
      materials: [],
      yearBuilt: "",
      sourceType,
      sourceUrl: urlInput.trim(),
      aiParsed: false,
      aiLoading: true,
      saved: false,
    };
    setDrafts(prev => [...prev, newDraft]);
    setUrlInput("");
    setUrlImageUrl("");

    // AI parse via URL
    updateDraft(newDraft.id, { aiLoading: true });
    fetch("/api/portfolio/ai-parse", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ imageUrl: newDraft.imageUrl }),
    })
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data) updateDraft(newDraft.id, { ...data, aiParsed: true, aiLoading: false });
        else updateDraft(newDraft.id, { aiLoading: false });
      })
      .catch(() => updateDraft(newDraft.id, { aiLoading: false }));
  };

  // ── Save all drafts ──────────────────────────────────────────────────────
  const handleSaveAll = async () => {
    const unsaved = drafts.filter(d => !d.saved);
    if (!unsaved.length) return;
    setIsSavingAll(true);

    try {
      const fd = new FormData();
      const itemsMeta: any[] = [];

      for (const draft of unsaved) {
        if (draft.file) {
          fd.append("images", draft.file);
          itemsMeta.push({
            title:       draft.title || "Untitled Piece",
            description: draft.description,
            category:    draft.category,
            materials:   draft.materials,
            yearBuilt:   draft.yearBuilt,
            sourceType:  draft.sourceType,
            sourceUrl:   draft.sourceUrl,
          });
        } else {
          // URL-sourced — use the import-url endpoint later in a separate call
          itemsMeta.push({
            title:       draft.title || "Untitled Piece",
            description: draft.description,
            category:    draft.category,
            materials:   draft.materials,
            yearBuilt:   draft.yearBuilt,
            sourceType:  draft.sourceType,
            sourceUrl:   draft.sourceUrl,
            imageUrl:    draft.imageUrl,
          });
        }
      }

      fd.append("items", JSON.stringify(itemsMeta));
      const r = await fetch("/api/portfolio/import", { method: "POST", body: fd });
      if (!r.ok) throw new Error("import failed");
      const result = await r.json();

      setDrafts(prev => prev.map(d => ({ ...d, saved: true })));
      queryClient.invalidateQueries({ queryKey: ["/api/builders"] });

      toast({
        title: `${result.imported} piece${result.imported !== 1 ? "s" : ""} imported!`,
        description: "Your past work is now on your profile.",
      });
    } catch {
      toast({ title: "Import failed", description: "Please try again.", variant: "destructive" });
    } finally {
      setIsSavingAll(false);
    }
  };

  const unsavedCount = drafts.filter(d => !d.saved).length;

  return (
    <BuilderShell>
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-playfair text-3xl font-bold text-neutral mb-2">Import Past Work</h1>
          <p className="text-neutral-light max-w-xl">
            Add photos of pieces you've built before joining the platform. They'll show on your profile
            as <strong>"Built by you"</strong> — not through Built In By For — building your visible history
            from day one.
          </p>
        </div>

        {/* Source tabs */}
        <div className="flex gap-1 p-1 bg-gray-100 rounded-xl mb-6 w-fit">
          {[
            { key: "upload", icon: Upload,  label: "Photo Upload" },
            { key: "url",    icon: Link2,   label: "Link / URL" },
            { key: "manual", icon: PenLine, label: "Manual Entry" },
          ].map(t => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === t.key
                  ? "bg-white text-neutral shadow-sm"
                  : "text-neutral-light hover:text-neutral"
              }`}
            >
              <t.icon className="h-4 w-4" />
              {t.label}
            </button>
          ))}
        </div>

        {/* ── Upload Tab ── */}
        {activeTab === "upload" && (
          <Card>
            <CardContent className="p-6">
              <p className="text-sm text-neutral-light mb-4">
                Drop photos of your past work here. AI will automatically identify the piece type,
                write a description, and extract materials — you can edit anything before saving.
              </p>

              <div
                onDrop={handleDrop}
                onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-colors mb-4 ${
                  dragOver
                    ? "border-primary bg-primary/5"
                    : "border-gray-300 hover:border-gray-400 hover:bg-gray-50"
                }`}
              >
                <Upload className="h-10 w-10 text-gray-400 mx-auto mb-3" />
                <p className="text-sm font-medium text-neutral mb-1">Drop photos here or click to browse</p>
                <p className="text-xs text-neutral-light">PNG, JPG, WEBP — up to 10 photos at once</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  multiple
                  className="hidden"
                  onChange={e => e.target.files && handleFiles(e.target.files)}
                />
              </div>

              {drafts.filter(d => d.sourceType === "upload" || d.file).length === 0 && (
                <div className="text-center py-4 text-neutral-light text-sm">
                  No photos added yet. Drop images above to get started.
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* ── URL Tab ── */}
        {activeTab === "url" && (
          <Card>
            <CardContent className="p-6 space-y-4">
              <p className="text-sm text-neutral-light">
                Paste a link to your Instagram post, personal website portfolio page, or any page
                featuring your work. Then paste a direct image URL for the main photo.
              </p>

              <div className="space-y-3">
                <div>
                  <Label className="mb-1 block">Instagram or website link <span className="text-neutral-light font-normal">(optional — for attribution)</span></Label>
                  <Input
                    value={urlInput}
                    onChange={e => setUrlInput(e.target.value)}
                    placeholder="https://instagram.com/p/ABC… or https://yourwebsite.com/portfolio"
                  />
                </div>
                <div>
                  <Label className="mb-1 block">Direct image URL <span className="text-destructive">*</span></Label>
                  <Input
                    value={urlImageUrl}
                    onChange={e => setUrlImageUrl(e.target.value)}
                    placeholder="https://cdn.example.com/my-table.jpg"
                  />
                  <p className="text-xs text-neutral-light mt-1">
                    Must be a direct link to an image file (.jpg, .png, .webp). AI will analyse it automatically.
                  </p>
                </div>
                <Button onClick={handleUrlAdd} disabled={!urlImageUrl.trim()} className="w-full">
                  <Plus className="h-4 w-4 mr-2" /> Add to Import Queue
                </Button>
              </div>

              <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 flex gap-2">
                <AlertCircle className="h-4 w-4 text-amber-600 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-amber-800">
                  We don't scrape Instagram automatically — paste the image URL directly.
                  Open the photo, right-click the image → "Copy image address."
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* ── Manual Tab ── */}
        {activeTab === "manual" && (
          <Card>
            <CardContent className="p-6">
              <p className="text-sm text-neutral-light mb-4">
                Don't have photos handy? Add a piece manually with a description and we'll show it
                without a photo until you add one later.
              </p>
              <Button
                onClick={() => {
                  setDrafts(prev => [...prev, addBlankDraft()]);
                  setActiveTab("upload"); // Switch to review queue
                }}
                className="w-full"
                variant="outline"
              >
                <Plus className="h-4 w-4 mr-2" /> Add Manual Entry
              </Button>
            </CardContent>
          </Card>
        )}

        {/* ── Draft Queue ── */}
        {drafts.length > 0 && (
          <div className="mt-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-neutral">
                Import Queue
                <span className="ml-2 text-sm font-normal text-neutral-light">
                  {unsavedCount} pending · {drafts.filter(d => d.saved).length} saved
                </span>
              </h2>
              {unsavedCount > 0 && (
                <Button onClick={handleSaveAll} disabled={isSavingAll}>
                  {isSavingAll ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Check className="h-4 w-4 mr-2" />}
                  {isSavingAll ? "Importing…" : `Import All (${unsavedCount})`}
                </Button>
              )}
            </div>

            <div className="space-y-4">
              {drafts.map(draft => (
                <DraftCard
                  key={draft.id}
                  draft={draft}
                  onUpdate={patch => updateDraft(draft.id, patch)}
                  onRemove={() => removeDraft(draft.id)}
                />
              ))}
            </div>

            {unsavedCount > 0 && (
              <div className="mt-6 flex justify-end">
                <Button onClick={handleSaveAll} disabled={isSavingAll} size="lg">
                  {isSavingAll ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <ArrowRight className="h-4 w-4 mr-2" />}
                  {isSavingAll ? "Importing…" : `Save ${unsavedCount} piece${unsavedCount !== 1 ? "s" : ""} to profile`}
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Info callout */}
        <div className="mt-10 rounded-xl border border-teal-200 bg-teal-50 p-5 flex gap-3">
          <Package className="h-5 w-5 text-teal-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-teal-900 mb-1">Why this matters at launch</p>
            <p className="text-sm text-teal-800 leading-relaxed">
              We're building from zero, and an empty website doesn't inspire trust. When you import your
              past work, buyers see a builder with a real history — not someone who just signed up.
              Pieces are labelled <em>"Built by you"</em> so buyers understand you built them before the
              platform existed. Platform orders will carry the Built In By For badge separately.
            </p>
          </div>
        </div>
      </div>
    </BuilderShell>
  );
}

// ─── Draft Card ───────────────────────────────────────────────────────────────
function DraftCard({
  draft,
  onUpdate,
  onRemove,
}: {
  draft: DraftPiece;
  onUpdate: (patch: Partial<DraftPiece>) => void;
  onRemove: () => void;
}) {
  return (
    <Card className={`relative ${draft.saved ? "opacity-60" : ""}`}>
      {draft.saved && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/70 rounded-xl z-10">
          <div className="flex items-center gap-2 bg-green-100 text-green-800 px-4 py-2 rounded-full font-semibold text-sm">
            <Check className="h-4 w-4" /> Saved to profile
          </div>
        </div>
      )}

      <CardContent className="p-4">
        <div className="flex gap-4">
          {/* Image preview */}
          <div className="relative flex-shrink-0 w-28 h-28 rounded-lg overflow-hidden bg-gray-100">
            {draft.imageUrl ? (
              <img src={draft.imageUrl} alt="preview" className="w-full h-full object-cover" />
            ) : (
              <div className="flex items-center justify-center h-full">
                <ImageIcon className="h-8 w-8 text-gray-300" />
              </div>
            )}
            {draft.aiLoading && (
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <Loader2 className="h-5 w-5 text-white animate-spin" />
              </div>
            )}
            {draft.aiParsed && !draft.aiLoading && (
              <div className="absolute bottom-1 right-1">
                <span className="bg-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded flex items-center gap-0.5">
                  <Wand2 className="h-2.5 w-2.5" /> AI
                </span>
              </div>
            )}
          </div>

          {/* Editable fields */}
          <div className="flex-1 min-w-0 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <Input
                  value={draft.title}
                  onChange={e => onUpdate({ title: e.target.value })}
                  placeholder="Piece title"
                  className="font-medium"
                  disabled={draft.aiLoading}
                />
              </div>
              <button onClick={onRemove} className="text-gray-400 hover:text-gray-600 flex-shrink-0 mt-1">
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <Select value={draft.category} onValueChange={v => onUpdate({ category: v })}>
                <SelectTrigger className="h-8 text-sm">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(c => (
                    <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Input
                value={draft.yearBuilt}
                onChange={e => onUpdate({ yearBuilt: e.target.value })}
                placeholder="Year built (optional)"
                type="number"
                min="1950"
                max={new Date().getFullYear()}
                className="h-8 text-sm"
              />
            </div>

            <Textarea
              value={draft.description}
              onChange={e => onUpdate({ description: e.target.value })}
              placeholder="Description of the piece — materials, construction method, client use…"
              className="text-sm min-h-[60px] resize-none"
              disabled={draft.aiLoading}
            />

            {/* Source badge */}
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="text-xs font-normal text-neutral-light">
                {draft.sourceType === "instagram" && "Via Instagram"}
                {draft.sourceType === "website"   && "Via website"}
                {draft.sourceType === "upload"    && "Photo upload"}
                {draft.sourceType === "manual"    && "Manual entry"}
              </Badge>
              <span className="text-xs text-neutral-light">Will show as <strong>"Built by you"</strong> on your profile</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
