import { useEffect, useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { useAuth } from '@/hooks/useAuth';
import { UnifiedHeader } from '@/components/unified-header';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { VisualChoice } from '@/components/order/visual-choice';
import { useToast } from '@/hooks/use-toast';
import { OrderItemList } from '@/components/order/order-item-list';
import {
  Camera,
  ChevronRight,
  Coffee,
  Archive,
  Armchair,
  Bed,
  BookOpen,
  Home,
  Minus,
  Monitor,
  Package,
  PenTool,
  Plus,
  Ruler,
  Sparkles,
  Table,
  Trash2,
  Trees,
  ArrowLeft,
  ArrowRight,
  TrendingUp,
  X,
  DoorOpen,
  Layers3,
  CircleDot,
  SquareStack,
} from 'lucide-react';

const orderFormSchema = z.object({
  zipCode: z.string().regex(/^\d{5}(?:-\d{4})?$/, 'Enter a valid ZIP code'),
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(10, 'Describe your project in at least 10 characters'),
  budget: z.string().optional(),
  finish: z.string().optional(),
  options: z.array(z.string()).default([]),
});

type OrderFormData = z.infer<typeof orderFormSchema>;

type OrderItem = {
  id: string;
  category: string;
  name: string;
  quantity: number;
  widthIn: string;
  heightIn: string;
  depthIn: string;
  woodSpecies: string;
};

type OrderPhoto = {
  itemId: string;
  file: File;
};

const MAX_ITEMS = 8;
const DRAFT_IMAGE_DB = 'built-in-order-draft';
const DRAFT_IMAGE_STORE = 'images';
let draftImageSaveQueue: Promise<void> = Promise.resolve();

function openDraftImageDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DRAFT_IMAGE_DB, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(DRAFT_IMAGE_STORE)) {
        request.result.createObjectStore(DRAFT_IMAGE_STORE, { keyPath: 'index' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function saveDraftImages(images: OrderPhoto[]) {
  if (typeof indexedDB === 'undefined') return;
  const db = await openDraftImageDb();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(DRAFT_IMAGE_STORE, 'readwrite');
    const store = transaction.objectStore(DRAFT_IMAGE_STORE);
    store.clear();
    images.forEach((image, index) => store.put({ index, itemId: image.itemId, file: image.file }));
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
  db.close();
}

function queueDraftImageSave(images: OrderPhoto[]) {
  const snapshot = images.slice();
  draftImageSaveQueue = draftImageSaveQueue
    .catch(() => {})
    .then(() => saveDraftImages(snapshot));
  return draftImageSaveQueue;
}

async function restoreDraftImages(): Promise<OrderPhoto[]> {
  if (typeof indexedDB === 'undefined') return [];
  const db = await openDraftImageDb();
  const records = await new Promise<Array<{ itemId: string; file: File }>>((resolve, reject) => {
    const transaction = db.transaction(DRAFT_IMAGE_STORE, 'readonly');
    const request = transaction.objectStore(DRAFT_IMAGE_STORE).getAll();
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  db.close();
  return records
    .filter(record => record.file instanceof File)
    .map(record => ({ itemId: record.itemId, file: record.file }));
}

async function clearDraftImages() {
  if (typeof indexedDB === 'undefined') return;
  const db = await openDraftImageDb();
  await new Promise<void>((resolve, reject) => {
    const transaction = db.transaction(DRAFT_IMAGE_STORE, 'readwrite');
    transaction.objectStore(DRAFT_IMAGE_STORE).clear();
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
  db.close();
}

const categories = [
  { value: 'dining_table', label: 'Dining Table', icon: Table },
  { value: 'coffee_table', label: 'Coffee Table', icon: Coffee },
  { value: 'desk', label: 'Desk / Workstation', icon: Monitor },
  { value: 'bed_frame', label: 'Bed Frame', icon: Bed },
  { value: 'shelving', label: 'Shelving / Bookcase', icon: BookOpen },
  { value: 'cabinet', label: 'Cabinet / Storage', icon: Archive },
  { value: 'chair', label: 'Dining Chair / Seating', icon: Armchair },
  { value: 'bench', label: 'Bench', icon: Package },
  { value: 'outdoor', label: 'Outdoor Furniture', icon: Trees },
  { value: 'custom_built_in', label: 'Custom Built-in', icon: Home },
  { value: 'other', label: 'Other', icon: Sparkles },
];

const woodSpeciesOptions = [
  'White Oak', 'Red Oak', 'Walnut', 'Maple', 'Cherry',
  'Ash', 'Hickory', 'Pine', 'Cedar', 'Teak', 'Mahogany', 'Other',
];

const woodDetails: Record<string, { description: string; detail: string; swatch: string }> = {
  'White Oak': { description: 'Light, calm grain with a modern feel.', detail: 'A dependable hardwood with visible grain and excellent everyday durability. It takes clear finishes beautifully.', swatch: 'bg-[#d9bb83]' },
  'Red Oak': { description: 'Warm, expressive grain and a classic look.', detail: 'A strong, familiar hardwood with a little more pink warmth than white oak. A practical choice for larger pieces.', swatch: 'bg-[#bc8053]' },
  Walnut: { description: 'Deep brown tones and quietly dramatic grain.', detail: 'A premium hardwood that brings natural contrast without needing a dark stain. It is especially lovely on tabletops and cabinets.', swatch: 'bg-[#654530]' },
  Maple: { description: 'Pale, smooth, and clean-lined.', detail: 'A hard, fine-grained species that works well for contemporary furniture and painted pieces.', swatch: 'bg-[#e4c995]' },
  Cherry: { description: 'Warm amber color that grows richer over time.', detail: 'A premium hardwood that develops a beautiful russet patina with age and sunlight.', swatch: 'bg-[#a95f43]' },
  Ash: { description: 'Bright wood with a lively, open grain.', detail: 'Strong and light in appearance, ash is a thoughtful alternative when you want oak-like grain with a paler starting point.', swatch: 'bg-[#d5b780]' },
  Hickory: { description: 'Bold grain with natural character marks.', detail: 'Exceptionally hard and full of personality. Color variation is part of its charm.', swatch: 'bg-[#b98a59]' },
  Pine: { description: 'Soft, approachable, and budget-friendly.', detail: 'A lighter softwood with visible knots and a relaxed character. Great for painted or rustic work.', swatch: 'bg-[#e2c27e]' },
  Cedar: { description: 'Aromatic, warm, and naturally resilient.', detail: 'A naturally rot-resistant option that is especially useful for outdoor or closet projects.', swatch: 'bg-[#bd744d]' },
  Teak: { description: 'Rich, oily grain for demanding spaces.', detail: 'A premium, naturally moisture-resistant hardwood suited to outdoor furniture and heirloom pieces.', swatch: 'bg-[#a6763c]' },
  Mahogany: { description: 'Even grain with a refined reddish warmth.', detail: 'A premium hardwood with a smooth, elegant surface and excellent stability.', swatch: 'bg-[#793f32]' },
  Other: { description: 'I have another material in mind.', detail: 'Tell your builder what you are imagining in the project description, and they can help identify the best match.', swatch: 'bg-[repeating-linear-gradient(135deg,#c9bda8_0_5px,#e4dccc_5px_10px)]' },
};

const finishOptions = [
  'Natural / Unfinished', 'Oil (Hardwax)', 'Water-based Polyurethane',
  'Oil-based Polyurethane', 'Lacquer', 'Milk Paint', 'Chalk Paint',
  'Stain + Topcoat', 'Wax Only', 'Custom / Discuss with builder',
];

const finishDetails: Record<string, { description: string; detail: string; swatch: string }> = {
  'Natural / Unfinished': { description: 'Raw wood, ready to age naturally.', detail: 'The most tactile option, but it offers the least protection from moisture and marks.', swatch: 'bg-[#d9bd88]' },
  'Oil (Hardwax)': { description: 'Soft sheen that keeps the grain feeling close.', detail: 'A repairable, hand-rubbed finish with a natural look. Small areas can usually be refreshed without stripping the whole piece.', swatch: 'bg-[#b58b58]' },
  'Water-based Polyurethane': { description: 'Clear, durable protection with low odor.', detail: 'A good all-around choice when you want the wood color to stay light and the surface to stand up to daily use.', swatch: 'bg-[#c9ad77]' },
  'Oil-based Polyurethane': { description: 'Durable protection with an amber glow.', detail: 'Adds warmth over time and provides excellent resistance for busy tabletops.', swatch: 'bg-[#a8794e]' },
  Lacquer: { description: 'Smooth, refined, and quick-drying.', detail: 'Often used for a polished, furniture-store-smooth surface. Your builder can recommend the right sheen.', swatch: 'bg-[#bca483]' },
  'Milk Paint': { description: 'Soft, layered color with old-world character.', detail: 'A breathable, low-build paint that can show subtle variation and brush character.', swatch: 'bg-[#81918a]' },
  'Chalk Paint': { description: 'Matte, velvety color with a relaxed feel.', detail: 'A forgiving painted finish that suits vintage-inspired or highly colorful pieces.', swatch: 'bg-[#7c8880]' },
  'Stain + Topcoat': { description: 'Change the color, then protect it.', detail: 'Useful when you love the grain but want a specific tone. The topcoat determines the final durability and sheen.', swatch: 'bg-[#76503d]' },
  'Wax Only': { description: 'A low-sheen, touchable surface.', detail: 'Best for lightly used pieces or a soft, hand-finished look; it needs more ongoing care than a film finish.', swatch: 'bg-[#c6a878]' },
  'Custom / Discuss with builder': { description: 'Let the craftsperson guide the finish.', detail: 'Share the look and use case in your description. Your builder can suggest a finish that fits both.', swatch: 'bg-[linear-gradient(135deg,#d0b78c,#899a91)]' },
};

const optionItems = [
  { id: 'mortise_tenon', label: 'Mortise & Tenon joinery' },
  { id: 'dovetail', label: 'Dovetail drawers' },
  { id: 'live_edge', label: 'Live edge slab' },
  { id: 'adjustable_shelf', label: 'Adjustable shelves' },
  { id: 'soft_close', label: 'Soft-close hardware' },
  { id: 'breadboard_ends', label: 'Breadboard ends' },
  { id: 'inlay', label: 'Inlay / marquetry' },
  { id: 'metal_accents', label: 'Metal accents / legs' },
];

const optionDetails: Record<string, { description: string; detail: string; icon: typeof Layers3; illustration: string }> = {
  mortise_tenon: { description: 'Strong, traditional wood-to-wood joints.', detail: 'A time-tested joint where one piece fits into another. It is especially useful for tables, chairs, and frames.', icon: Layers3, illustration: 'mortise_tenon' },
  dovetail: { description: 'Interlocking joints for hardworking drawers.', detail: 'The distinctive fan-shaped joint resists being pulled apart and is a mark of careful drawer construction.', icon: SquareStack, illustration: 'dovetail' },
  live_edge: { description: 'Keep the natural edge of the slab.', detail: 'The outside edge of the tree remains visible. Each piece is unique, with more organic variation than a straight edge.', icon: Trees, illustration: 'live_edge' },
  adjustable_shelf: { description: 'Move shelves as your storage needs change.', detail: 'A flexible choice for cabinets and bookcases. Your builder can help choose a pin style that suits the design.', icon: Ruler, illustration: 'adjustable_shelf' },
  soft_close: { description: 'Drawers and doors close quietly.', detail: 'Modern dampers slow the final few inches so hardware feels calm and substantial in daily use.', icon: DoorOpen, illustration: 'soft_close' },
  breadboard_ends: { description: 'Classic end caps for a table top.', detail: 'End pieces help visually frame a tabletop and can bring traditional craft detail to a simple design.', icon: Table, illustration: 'breadboard_ends' },
  inlay: { description: 'A small, precise decorative detail.', detail: 'Contrasting wood or another material is fitted into the surface for a line, pattern, or personal mark.', icon: CircleDot, illustration: 'inlay' },
  metal_accents: { description: 'Add a metal detail or leg.', detail: 'Useful for a lighter, architectural look. Mention the preferred metal or color in your project description.', icon: PenTool, illustration: 'metal_accents' },
};

const legOptions = [
  { id: 'leg_tapered_wood', label: 'Tapered wood', illustration: 'tapered_wood', description: 'Simple, gently narrowing wood legs.', detail: 'A versatile mid-century-inspired profile that keeps the piece feeling light.' },
  { id: 'leg_turned_wood', label: 'Turned wood', illustration: 'turned_wood', description: 'Rounded, shaped wood with craft detail.', detail: 'Made on a lathe, this traditional profile adds warmth and a more decorative silhouette.' },
  { id: 'leg_metal_hairpin', label: 'Metal hairpin', illustration: 'hairpin', description: 'Slim, angled metal rods.', detail: 'An airy, graphic base often used for desks, benches, and coffee tables.' },
  { id: 'leg_trestle', label: 'Trestle', illustration: 'trestle', description: 'Sturdy end supports joined by a stretcher.', detail: 'A strong, flexible base that leaves comfortable legroom and suits dining tables especially well.' },
  { id: 'leg_pedestal', label: 'Pedestal', illustration: 'pedestal', description: 'A central sculptural support.', detail: 'A single center base can make seating more flexible around a table and create a strong focal point.' },
];
const legOptionIds = legOptions.map(option => option.id);

const BASE_PRICE: Record<string, [number, number]> = {
  dining_table: [900, 4500],
  coffee_table: [450, 2000],
  desk: [550, 2800],
  bed_frame: [650, 3200],
  shelving: [350, 1600],
  cabinet: [550, 2800],
  chair: [350, 1600],
  bench: [250, 1100],
  outdoor: [450, 2200],
  custom_built_in: [1200, 7000],
  other: [500, 3000],
};

const PREMIUM_WOODS = new Set(['Walnut', 'Cherry', 'Teak', 'Mahogany']);
const MAX_ESTIMATE_RANGE_RATIO = 2;
const REFERENCE_DIMENSIONS: Record<string, [number, number, number]> = {
  dining_table: [72, 30, 36],
  coffee_table: [48, 18, 24],
  desk: [60, 30, 30],
  bed_frame: [80, 14, 60],
  shelving: [36, 72, 14],
  cabinet: [48, 36, 18],
  chair: [20, 36, 22],
  bench: [48, 18, 16],
  outdoor: [72, 30, 36],
  custom_built_in: [60, 84, 24],
};

type EstimateResult = {
  range: [number, number] | null;
  reason: 'missing-details' | 'wide-range' | null;
};

function newItem(index = 0): OrderItem {
  return {
    id: `item-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 7)}`,
    category: '',
    name: '',
    quantity: 1,
    widthIn: '',
    heightIn: '',
    depthIn: '',
    woodSpecies: '',
  };
}

function categoryLabel(category: string) {
  return categories.find(item => item.value === category)?.label || category;
}

function parsePositiveId(value: unknown): number | null {
  if (typeof value !== 'string' && typeof value !== 'number') return null;
  const raw = String(value);
  if (!/^\d+$/.test(raw)) return null;
  const id = Number(raw);
  return Number.isSafeInteger(id) && id > 0 ? id : null;
}

function categoryIcon(category: string) {
  return categories.find(item => item.value === category)?.icon || PenTool;
}

function CountStepper({
  value,
  min,
  max,
  label,
  onChange,
}: {
  value: number;
  min: number;
  max: number;
  label: string;
  onChange: (value: number) => void;
}) {
  return (
    <div className="flex items-center rounded-lg border border-gray-200 bg-white overflow-hidden">
      <button
        type="button"
        aria-label={`Decrease ${label}`}
        disabled={value <= min}
        onClick={() => onChange(Math.max(min, value - 1))}
        className="h-10 w-9 flex items-center justify-center text-neutral-light hover:bg-gray-50 hover:text-neutral disabled:opacity-30 transition-colors"
      >
        <Minus className="h-4 w-4" />
      </button>
      <span aria-label={label} className="min-w-9 text-center text-sm font-semibold text-neutral tabular-nums">{value}</span>
      <button
        type="button"
        aria-label={`Increase ${label}`}
        disabled={value >= max}
        onClick={() => onChange(Math.min(max, value + 1))}
        className="h-10 w-9 flex items-center justify-center text-neutral-light hover:bg-gray-50 hover:text-neutral disabled:opacity-30 transition-colors"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

function getPriceEstimate(
  items: OrderItem[],
  options: string[],
  finish: string,
  description: string,
): EstimateResult {
  const hasRequiredDetails = Boolean(description.trim()) &&
    Boolean(finish) &&
    items.length > 0 &&
    items.every(item =>
      item.category &&
      item.category !== 'other' &&
      item.quantity > 0 &&
      Number(item.widthIn) > 0 &&
      Number(item.heightIn) > 0 &&
      Number(item.depthIn) > 0 &&
      Boolean(item.woodSpecies)
    );

  if (!hasRequiredDetails) {
    return { range: null, reason: 'missing-details' };
  }

  const multiplier = 1 + options.length * 0.06;
  let low = 0;
  let high = 0;

  for (const item of items) {
    const [itemLow, itemHigh] = BASE_PRICE[item.category] ?? [500, 3000];
    const referenceDimensions = REFERENCE_DIMENSIONS[item.category] ?? [48, 30, 24];
    const requestedVolume = Number(item.widthIn) * Number(item.heightIn) * Number(item.depthIn);
    const referenceVolume = referenceDimensions[0] * referenceDimensions[1] * referenceDimensions[2];
    const sizeMultiplier = Math.min(1.75, Math.max(0.65, Math.cbrt(requestedVolume / referenceVolume)));
    const woodMultiplier = PREMIUM_WOODS.has(item.woodSpecies) ? 1.35 : 1;
    const detailedBasePrice = ((itemLow + itemHigh) / 2) * sizeMultiplier * woodMultiplier;
    low += detailedBasePrice * 0.7 * item.quantity;
    high += detailedBasePrice * 1.3 * item.quantity;
  }

  const round100 = (value: number) => Math.round((value * multiplier) / 100) * 100;
  const range: [number, number] = [round100(low), round100(high)];
  if (range[0] <= 0 || range[1] / range[0] > MAX_ESTIMATE_RANGE_RATIO) {
    return { range: null, reason: 'wide-range' };
  }

  return { range, reason: null };
}

function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-1 mb-6">
      {Array.from({ length: total }).map((_, index) => (
        <div key={index} className={`h-2 rounded-full transition-all duration-300 ${
          index < current ? 'bg-primary w-6' : index === current ? 'bg-primary w-4' : 'bg-gray-200 w-4'
        }`} />
      ))}
      <span className="ml-2 text-xs text-neutral-light">Step {current + 1} of {total}</span>
    </div>
  );
}

function Step1Items({
  items,
  zipCode,
  onZipChange,
  onCountChange,
  onUpdate,
  onRemove,
  onNext,
}: {
  items: OrderItem[];
  zipCode: string;
  onZipChange: (value: string) => void;
  onCountChange: (count: number) => void;
  onUpdate: (id: string, changes: Partial<OrderItem>) => void;
  onRemove: (id: string) => void;
  onNext: () => void;
}) {
  const canContinue = /^\d{5}(?:-\d{4})?$/.test(zipCode) &&
    items.length > 0 &&
    items.every(item => item.category && item.quantity > 0);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-neutral mb-1">What are you building?</h2>
        <p className="text-sm text-neutral-light">Add each type of piece you want included in this request.</p>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="zipCode">Delivery ZIP code *</Label>
        <Input
          id="zipCode"
          inputMode="numeric"
          autoComplete="postal-code"
          maxLength={10}
          placeholder="e.g., 90210"
          value={zipCode}
          onChange={event => onZipChange(event.target.value.replace(/[^\d-]/g, '').slice(0, 10))}
        />
        <p className="text-xs text-neutral-light">We use this to connect you with nearby builders.</p>
      </div>

      <div className="flex items-center justify-between gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3">
        <div>
          <p className="text-sm font-semibold text-neutral">Different pieces in this request</p>
          <p className="text-xs text-neutral-light">For example, a table and a set of chairs.</p>
        </div>
        <CountStepper
          value={items.length}
          min={1}
          max={MAX_ITEMS}
          label="Number of different pieces"
          onChange={onCountChange}
        />
      </div>

      <div className="space-y-3">
        {items.map((item, index) => (
          <Card key={item.id} className="border-gray-200 shadow-none">
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-widest text-gray-400">Piece {index + 1}</p>
                {items.length > 1 && (
                  <Button type="button" variant="ghost" size="sm" onClick={() => onRemove(item.id)} className="h-8 px-2 text-gray-400 hover:text-red-600">
                    <Trash2 className="h-4 w-4 mr-1" /> Remove
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_88px]">
                <div className="space-y-1.5">
                  <Label>What is this piece? *</Label>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {categories.map(category => {
                      const Icon = category.icon;
                      return (
                        <VisualChoice
                          key={category.value}
                          value={category.value}
                          label={category.label}
                          description={category.value === 'custom_built_in' ? 'Made for your space.' : 'A starting point for your idea.'}
                          selected={item.category === category.value}
                          onSelect={() => onUpdate(item.id, {
                            category: category.value,
                            name: item.name || categoryLabel(category.value),
                          })}
                          icon={Icon}
                          className="[&>button]:p-2 [&_span:first-child]:h-9 [&_span:first-child]:w-9 [&_span:nth-child(2)]:text-[11px] [&_span:nth-child(2)>span:last-child]:hidden"
                        />
                      );
                    })}
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 sm:block sm:space-y-1.5">
                  <Label htmlFor={`quantity-${item.id}`}>Quantity *</Label>
                  <CountStepper
                    value={item.quantity}
                    min={1}
                    max={999}
                    label={`Quantity for ${item.name || categoryLabel(item.category)}`}
                    onChange={value => onUpdate(item.id, { quantity: value })}
                  />
                </div>
              </div>

              {item.category && (
                <div className="space-y-1.5">
                  <Label htmlFor={`name-${item.id}`}>Item label <span className="font-normal text-neutral-light">(optional)</span></Label>
                  <Input
                    id={`name-${item.id}`}
                    value={item.name}
                    placeholder={categoryLabel(item.category)}
                    onChange={event => onUpdate(item.id, { name: event.target.value })}
                  />
                  <p className="text-xs text-neutral-light">
                    This will appear to builders as <strong>{item.name || categoryLabel(item.category)} × {item.quantity}</strong>.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {items.length < MAX_ITEMS && (
        <Button type="button" variant="outline" onClick={() => onCountChange(items.length + 1)} className="w-full">
          <Plus className="h-4 w-4 mr-1.5" /> Add another piece
        </Button>
      )}

      <Button className="w-full" disabled={!canContinue} onClick={onNext}>
        Continue to sizes & photos <ArrowRight className="h-4 w-4 ml-1.5" />
      </Button>
    </div>
  );
}

function Step2Specifications({
  items,
  photos,
  onUpdate,
  onUpload,
  onRemovePhoto,
  onNext,
  onBack,
}: {
  items: OrderItem[];
  photos: OrderPhoto[];
  onUpdate: (id: string, changes: Partial<OrderItem>) => void;
  onUpload: (itemId: string, files: FileList | null) => void;
  onRemovePhoto: (index: number) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-neutral mb-1">Size, materials & photos</h2>
        <p className="text-sm text-neutral-light">Add details for each piece so builders can quote the complete request.</p>
      </div>

      {items.map(item => {
        const itemPhotos = photos
          .map((photo, index) => ({ photo, index }))
          .filter(({ photo }) => photo.itemId === item.id);

        return (
          <Card key={item.id} className="border-gray-200 shadow-none">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center justify-between gap-3">
                <span>{item.name || categoryLabel(item.category)} <span className="text-primary">× {item.quantity}</span></span>
                <span className="text-xs font-normal text-neutral-light">{categoryLabel(item.category)}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <Label className="flex items-center gap-1.5"><Ruler className="h-4 w-4" /> Dimensions (inches)</Label>
                <div className="grid grid-cols-3 gap-3">
                  {(['widthIn', 'heightIn', 'depthIn'] as const).map((field, index) => (
                    <div key={field}>
                      <Label htmlFor={`${field}-${item.id}`} className="text-xs text-neutral-light mb-1 block">
                        {['Width', 'Height', 'Depth'][index]}
                      </Label>
                      <Input
                        id={`${field}-${item.id}`}
                        type="number"
                        min="0"
                        placeholder={['72', '30', '36'][index]}
                        value={item[field]}
                        onChange={event => onUpdate(item.id, { [field]: event.target.value })}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Preferred wood/material</Label>
                <p className="text-xs text-muted-foreground">Not sure of the name? Choose the look and your builder can refine it.</p>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {woodSpeciesOptions.map(species => (
                    <VisualChoice
                      key={species}
                      value={species}
                      label={species}
                      description={woodDetails[species].description}
                      detail={woodDetails[species].detail}
                      swatch={woodDetails[species].swatch}
                      selected={item.woodSpecies === species}
                      onSelect={() => onUpdate(item.id, { woodSpecies: species })}
                    />
                  ))}
                </div>
                {PREMIUM_WOODS.has(item.woodSpecies) && (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1">
                    Premium species — expect a higher price range.
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Reference photos for this piece</Label>
                <label htmlFor={`photos-${item.id}`} className="flex items-center justify-center gap-2 border-2 border-dashed border-gray-300 rounded-xl p-4 cursor-pointer hover:border-primary/40 transition-colors">
                  <Camera className="h-5 w-5 text-gray-400" />
                  <span className="text-sm text-neutral-light">Add photos for {item.name || categoryLabel(item.category)}</span>
                  <input
                    id={`photos-${item.id}`}
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    multiple
                    className="hidden"
                    onChange={event => {
                      onUpload(item.id, event.target.files);
                      event.currentTarget.value = '';
                    }}
                  />
                </label>
                {itemPhotos.length > 0 && (
                  <div className="grid grid-cols-3 gap-3">
                    {itemPhotos.map(({ photo, index }) => (
                      <div key={`${photo.file.name}-${index}`} className="relative">
                        <img src={URL.createObjectURL(photo.file)} alt={`${item.name || categoryLabel(item.category)} reference ${index + 1}`} className="w-full h-24 object-cover rounded-lg" />
                        <button type="button" onClick={() => onRemovePhoto(index)} className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-1" aria-label="Remove photo">
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}

      <div className="flex gap-3 pt-1">
        <Button variant="outline" onClick={onBack} className="flex-1">
          <ArrowLeft className="h-4 w-4 mr-1.5" /> Back
        </Button>
        <Button onClick={onNext} className="flex-1">
          Continue <ArrowRight className="h-4 w-4 ml-1.5" />
        </Button>
      </div>
    </div>
  );
}

function BudgetPicker({ form }: { form: any }) {
  const rawBudget = form.watch('budget') as string | undefined;
  const budget = rawBudget ? Number(rawBudget) : 0;
  const sliderValue = budget >= 15000 ? 15000 : Math.max(0, budget);
  const budgetLabel = budget === 0
    ? 'I’m open to guidance'
    : budget >= 15000
      ? '$15,000+'
      : `$${budget.toLocaleString()}`;

  return (
    <div className="space-y-3 rounded-xl border border-border bg-muted/35 p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <Label htmlFor="budget-slider">Target budget <span className="font-normal text-muted-foreground">(optional)</span></Label>
          <p className="mt-1 text-xs text-muted-foreground">A comfortable starting point, not a promise or a limit.</p>
        </div>
        <span className="whitespace-nowrap rounded-full bg-primary/10 px-3 py-1 text-sm font-semibold text-primary">{budgetLabel}</span>
      </div>
      <Slider
        id="budget-slider"
        min={0}
        max={15000}
        step={250}
        value={[sliderValue]}
        onValueChange={value => form.setValue('budget', value[0] ? String(value[0]) : '', { shouldDirty: true })}
        aria-label="Target budget"
        className="py-3"
      />
      <div className="flex justify-between text-[11px] font-medium text-muted-foreground">
        <span>Open to guidance</span>
        <span>$5k</span>
        <span>$10k</span>
        <span>$15k+</span>
      </div>
    </div>
  );
}

function Step3Details({
  form,
  onSubmit,
  isPending,
  estimate,
  isAuthenticated,
}: {
  form: any;
  onSubmit: () => void;
  isPending: boolean;
  estimate: EstimateResult;
  isAuthenticated: boolean;
}) {
  const watchedOptions: string[] = form.watch('options') ?? [];
  const [constructionOpen, setConstructionOpen] = useState(true);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-neutral mb-1">Finish & final details</h2>
        <p className="text-sm text-neutral-light">Add project-wide preferences, then review and send your complete request.</p>
      </div>

      {estimate.range ? (
        <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 flex items-start gap-3">
          <TrendingUp className="h-5 w-5 text-teal-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-teal-900">Planning Estimate</p>
            <p className="text-2xl font-bold text-teal-800 mt-0.5">${estimate.range[0].toLocaleString()} – ${estimate.range[1].toLocaleString()}</p>
            <p className="text-xs text-teal-700 mt-1">A planning range based on the details you provided. This is not a builder quote.</p>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 flex items-start gap-3">
          <Ruler className="h-5 w-5 text-gray-500 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-neutral">No planning estimate yet</p>
            <p className="text-xs text-neutral-light mt-1">
              {estimate.reason === 'wide-range'
                ? 'The possible range is too broad to be useful. Builders will review the complete request and provide quotes.'
                : 'Add dimensions, a preferred material, a finish, and a project description for a useful planning range.'}
            </p>
          </div>
        </div>
      )}

      <div className="space-y-1">
        <Label htmlFor="title">Project Title *</Label>
        <Input id="title" placeholder="e.g., Dining room set for eight" {...form.register('title')} />
        {form.formState.errors.title && <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>}
      </div>

      <div className="space-y-1">
        <Label htmlFor="description">Project Description *</Label>
        <Textarea
          id="description"
          placeholder="Describe the overall project, style, intended use, delivery needs, and anything else builders should know."
          className="min-h-[110px]"
          {...form.register('description')}
        />
        {form.formState.errors.description && <p className="text-xs text-destructive">{form.formState.errors.description.message}</p>}
      </div>

      <BudgetPicker form={form} />

      <div className="space-y-2">
        <Label>Preferred finish <span className="font-normal text-muted-foreground">(optional for submission; needed for a planning estimate)</span></Label>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {finishOptions.map(option => (
            <VisualChoice
              key={option}
              value={option}
              label={option}
              description={finishDetails[option].description}
              detail={finishDetails[option].detail}
              swatch={finishDetails[option].swatch}
              selected={form.watch('finish') === option}
              onSelect={() => form.setValue('finish', option)}
            />
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label>Special Options</Label>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {optionItems.map(option => (
            <VisualChoice
              key={option.id}
              value={option.id}
              label={option.label}
              description={optionDetails[option.id].description}
              detail={optionDetails[option.id].detail}
              icon={optionDetails[option.id].icon}
              illustration={optionDetails[option.id].illustration}
              selected={watchedOptions.includes(option.id)}
              onSelect={() => {
                const current = form.getValues('options') ?? [];
                form.setValue('options', watchedOptions.includes(option.id)
                  ? current.filter((value: string) => value !== option.id)
                  : [...current, option.id], { shouldDirty: true });
              }}
            />
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-border">
        <button
          type="button"
          aria-expanded={constructionOpen}
          onClick={() => setConstructionOpen(open => !open)}
          className="flex w-full items-center justify-between gap-3 bg-muted/35 px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span>
            <span className="block text-sm font-semibold text-foreground">Legs & base style</span>
            <span className="mt-0.5 block text-xs text-muted-foreground">Choose the silhouette that feels right. One base per request.</span>
          </span>
          <ArrowRight className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${constructionOpen ? 'rotate-90' : ''}`} />
        </button>
        {constructionOpen && (
          <div className="grid grid-cols-1 gap-2 border-t border-border p-3 sm:grid-cols-2">
            {legOptions.map(option => (
              <VisualChoice
                key={option.id}
                value={option.id}
                label={option.label}
                description={option.description}
                detail={option.detail}
                illustration={option.illustration}
                selected={watchedOptions.includes(option.id)}
                onSelect={() => {
                  const next = watchedOptions.includes(option.id)
                    ? watchedOptions.filter(value => value !== option.id)
                    : [...watchedOptions.filter(value => !legOptionIds.includes(value)), option.id];
                  form.setValue('options', next, { shouldDirty: true });
                }}
                className="[&>button]:items-center [&_span:first-child]:h-16 [&_span:first-child]:w-20"
              />
            ))}
          </div>
        )}
      </div>

      <div className="border-t border-[#e9e1d4] pt-5">
        <Button onClick={onSubmit} disabled={isPending} className="w-full sm:w-auto sm:min-w-56">
          {isPending ? 'Submitting…' : isAuthenticated ? 'Submit Request' : 'Sign in to submit'}
          {!isPending && <ChevronRight className="h-4 w-4 ml-1.5" />}
        </Button>
      </div>
      {!isAuthenticated && (
        <p className="text-xs text-center text-neutral-light">You can complete the request first. We’ll ask you to sign in before sending it to builders.</p>
      )}
    </div>
  );
}

export default function CreateOrder() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const builderIdParam = new URLSearchParams(window.location.search).get('builderId');
  const queryBuilderId = parsePositiveId(builderIdParam);
  const [draftBuilderId, setDraftBuilderId] = useState<number | null>(null);
  const selectedBuilderId = queryBuilderId ?? draftBuilderId;
  const { data: selectedBuilderData, isLoading: isBuilderLoading, isError: isBuilderError } = useQuery<any>({
    queryKey: ['/api/builders', selectedBuilderId],
    queryFn: async () => {
      const response = await fetch(`/api/builders/${selectedBuilderId}`);
      if (!response.ok) throw new Error('Could not load the selected builder');
      return response.json();
    },
    enabled: selectedBuilderId !== null,
  });
  const selectedBuilder = selectedBuilderData?.builder ?? selectedBuilderData;
  const selectedBuilderName = selectedBuilder?.businessName ||
    [selectedBuilder?.user?.firstName, selectedBuilder?.user?.lastName].filter(Boolean).join(' ') ||
    'your selected builder';
  const [items, setItems] = useState<OrderItem[]>([newItem()]);
  const [activeItemId, setActiveItemId] = useState(() => items[0].id);
  const [photos, setPhotos] = useState<OrderPhoto[]>([]);
  const [isResumedDraft, setIsResumedDraft] = useState(false);
  const [draftHydrated, setDraftHydrated] = useState(
    () => new URLSearchParams(window.location.search).get('resume') !== '1',
  );
  const [draftImagesReady, setDraftImagesReady] = useState(false);

  const form = useForm<OrderFormData>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      zipCode: '',
      title: '',
      description: '',
      budget: '',
      finish: '',
      options: [],
    },
  });
  const draftFormValues = useWatch({ control: form.control });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const resume = params.get('resume') === '1';
    const draftRaw = resume ? sessionStorage.getItem('orderDraft') : null;
    const method = params.get('method');
    const zip = params.get('zipCode');
    const type = params.get('type');
    const transcription = params.get('transcription');
    const reference = params.get('reference');

    if (draftRaw) {
      try {
        const draft = JSON.parse(draftRaw);
        const savedBuilderId = parsePositiveId(draft.builderId);
        if (savedBuilderId !== null) setDraftBuilderId(savedBuilderId);
        setIsResumedDraft(true);
        if (draft.form) form.reset(draft.form);
        const restoredItems = Array.isArray(draft.items) && draft.items.length > 0
          ? draft.items as OrderItem[]
          : [];
        if (restoredItems.length > 0) setItems(restoredItems);
        const savedActiveItemId = typeof draft.activeItemId === 'string' ? draft.activeItemId : '';
        if (restoredItems.length > 0) {
          setActiveItemId(restoredItems.some(item => item.id === savedActiveItemId)
            ? savedActiveItemId
            : restoredItems[0].id);
        }
        restoreDraftImages()
          .then(savedPhotos => {
            const itemIds = new Set(restoredItems.map(item => item.id));
            setPhotos(savedPhotos.filter(photo => itemIds.has(photo.itemId)));
            setDraftImagesReady(true);
          })
          .catch(() => {
            // Keep the saved draft intact if browser file storage is unavailable.
          })
          .finally(() => setDraftHydrated(true));
      } catch {
        // Leave an unreadable draft untouched; never discard recovery data automatically.
        setDraftHydrated(true);
      }
    } else {
      setDraftHydrated(true);
      if (type) {
        const normalizedType = type.replace(/-/g, '_');
        const prefetchedItem = { ...newItem(), category: normalizedType, name: categoryLabel(normalizedType) };
        setItems([prefetchedItem]);
        setActiveItemId(prefetchedItem.id);
      }
      if (reference) {
        try {
          const parsed: unknown = JSON.parse(reference);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            const details = parsed as { title?: unknown; description?: unknown };
            if (typeof details.title === 'string') {
              form.setValue('title', details.title.slice(0, 200));
            }
            if (typeof details.description === 'string') {
              form.setValue('description', details.description.slice(0, 5000));
            }
          }
        } catch {
          // Ignore malformed reference context; the request form remains available.
        }
      }
    }

    if (zip) form.setValue('zipCode', zip);
    if (method === 'voice' && transcription) {
      form.setValue('description', transcription);
    }
  }, []);

  useEffect(() => {
    if (!isResumedDraft || !draftHydrated) return;
    try {
      sessionStorage.setItem('orderDraft', JSON.stringify({
        form: draftFormValues,
        items,
        activeItemId,
        builderId: selectedBuilderId ?? undefined,
      }));
    } catch {
      // Keep the in-memory form usable if session storage is unavailable.
    }
  }, [draftFormValues, items, activeItemId, isResumedDraft, draftHydrated, selectedBuilderId]);

  useEffect(() => {
    if (!isResumedDraft || !draftHydrated || !draftImagesReady) return;
    queueDraftImageSave(photos).catch(() => {
      // Keep the draft form usable if IndexedDB writes are unavailable.
    });
  }, [photos, isResumedDraft, draftHydrated, draftImagesReady]);

  const options = form.watch('options') ?? [];
  const finish = form.watch('finish') ?? '';
  const description = form.watch('description') ?? '';
  const estimate = getPriceEstimate(items, options, finish, description);

  function updateItem(id: string, changes: Partial<OrderItem>) {
    setItems(current => current.map(item => item.id === id ? { ...item, ...changes } : item));
  }

  function changeItemCount(rawCount: number) {
    const count = Math.min(MAX_ITEMS, Math.max(1, Number.isFinite(rawCount) ? Math.round(rawCount) : 1));
    setItems(current => {
      if (count === current.length) return current;
      if (count > current.length) {
        const additions = Array.from({ length: count - current.length }, (_, index) => newItem(current.length + index));
        setActiveItemId(additions[additions.length - 1].id);
        return [...current, ...additions];
      }
      const retained = current.slice(0, count);
      const retainedIds = new Set(retained.map(item => item.id));
      setPhotos(existing => existing.filter(photo => retainedIds.has(photo.itemId)));
      if (!retainedIds.has(activeItemId)) setActiveItemId(retained[retained.length - 1].id);
      return retained;
    });
  }

  function addItem() {
    if (items.length >= MAX_ITEMS) return;
    const item = newItem(items.length);
    setItems(current => [...current, item]);
    setActiveItemId(item.id);
  }

  function removeItem(id: string) {
    if (items.length === 1) return;
    const remaining = items.filter(item => item.id !== id);
    setItems(current => current.filter(item => item.id !== id));
    setPhotos(current => current.filter(photo => photo.itemId !== id));
    if (activeItemId === id) setActiveItemId(remaining[0].id);
  }

  function uploadPhotos(itemId: string, files: FileList | null) {
    if (!files) return;
    const additions = Array.from(files)
      .filter(file => file.type.startsWith('image/'))
      .slice(0, 5 - photos.length)
      .map(file => ({ itemId, file }));
    setPhotos(current => [...current, ...additions].slice(0, 5));
  }

  const createOrderMutation = useMutation({
    mutationFn: async ({ data, currentItems, currentPhotos }: { data: OrderFormData; currentItems: OrderItem[]; currentPhotos: OrderPhoto[] }) => {
      const formData = new FormData();
      const itemPayload = currentItems.map(item => ({
        id: item.id,
        category: item.category,
        name: item.name || categoryLabel(item.category),
        quantity: item.quantity,
        dimensions: {
          widthIn: item.widthIn ? Number(item.widthIn) : undefined,
          heightIn: item.heightIn ? Number(item.heightIn) : undefined,
          depthIn: item.depthIn ? Number(item.depthIn) : undefined,
        },
        woodSpecies: item.woodSpecies || undefined,
      }));
      const dimensions = itemPayload.map(item => {
        const size = [
          item.dimensions.widthIn ? `W ${item.dimensions.widthIn}"` : '',
          item.dimensions.heightIn ? `H ${item.dimensions.heightIn}"` : '',
          item.dimensions.depthIn ? `D ${item.dimensions.depthIn}"` : '',
        ].filter(Boolean).join(' × ');
        return `${item.name} × ${item.quantity}${size ? ` (${size})` : ''}`;
      }).join('; ');
      const materials = Array.from(new Set(
        itemPayload.map(item => item.woodSpecies).filter((species): species is string => Boolean(species))
      ));

      formData.append('zipCode', data.zipCode);
      formData.append('title', data.title);
      formData.append('description', data.description);
      formData.append('category', currentItems[0].category);
      if (selectedBuilderId !== null) formData.append('builderId', String(selectedBuilderId));
      if (data.budget) formData.append('budget', data.budget);
      if (dimensions) formData.append('dimensions', dimensions);
      formData.append('materials', JSON.stringify(materials));
      formData.append('imageItemIds', JSON.stringify(currentPhotos.map(photo => photo.itemId)));
      formData.append('parameters', JSON.stringify({
        zipCode: data.zipCode,
        items: itemPayload,
        finish: data.finish || undefined,
        options: data.options,
        targetBudget: data.budget || undefined,
      }));
      currentPhotos.forEach(photo => formData.append('images', photo.file));

      const response = await fetch('/api/orders', { method: 'POST', body: formData });
      if (!response.ok) throw new Error('Failed to create order');
      return response.json();
    },
    onSuccess: order => {
      sessionStorage.removeItem('orderDraft');
      draftImageSaveQueue.catch(() => {}).then(() => clearDraftImages()).catch(() => {});
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      toast({ title: 'Order Created!', description: 'Your request has been submitted to builders.' });
      setLocation(`/orders/${order.id}`);
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to create order. Please try again.', variant: 'destructive' });
    },
  });

  function handleSubmit() {
    form.handleSubmit(async data => {
      const invalidItem = items.find(item => !item.category || !Number.isFinite(item.quantity) || item.quantity < 1);
      if (invalidItem) {
        setActiveItemId(invalidItem.id);
        window.requestAnimationFrame(() => {
          const row = document.querySelector<HTMLElement>(`[data-item-id="${CSS.escape(invalidItem.id)}"]`);
          row?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          row?.querySelector<HTMLButtonElement>('button[aria-expanded]')?.focus();
        });
        toast({ title: 'Add your pieces first', description: 'Choose a furniture type and quantity for every piece.', variant: 'destructive' });
        return;
      }

      if (!isAuthenticated) {
        sessionStorage.setItem('orderDraft', JSON.stringify({
          form: data, items, activeItemId, builderId: selectedBuilderId ?? undefined,
        }));
        try {
          await queueDraftImageSave(photos);
        } catch {
          toast({
            title: 'Photos could not be saved',
            description: 'You can still sign in, but please reattach your photos before submitting.',
            variant: 'destructive',
          });
        }
        const returnParams = new URLSearchParams({ resume: '1' });
        if (selectedBuilderId !== null) returnParams.set('builderId', String(selectedBuilderId));
        window.location.href = `/api/login?returnTo=${encodeURIComponent(`/create-order?${returnParams.toString()}`)}`;
        return;
      }

      createOrderMutation.mutate({ data, currentItems: items, currentPhotos: photos });
    }, errors => {
      if (errors.zipCode) document.getElementById('zipCode')?.focus();
      else if (errors.title) document.getElementById('title')?.focus();
      else if (errors.description) document.getElementById('description')?.focus();
    })();
  }

  return (
    <div className="min-h-[100dvh] bg-[#faf8f3]">
      <UnifiedHeader />
      <div className="mx-auto max-w-5xl px-4 pb-12 pt-5 sm:px-6 sm:pb-16 sm:pt-8">
        <section className="relative mb-6 min-h-[180px] overflow-hidden rounded-2xl bg-[#514538] sm:mb-8 sm:min-h-[220px]">
          <img
            src="/attached_assets/iStock-1479649126_1753193061035.jpg"
            alt="A furniture maker shaping a wooden chair in their workshop"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#201d18]/85 via-[#28231d]/55 to-[#28231d]/15" />
          <div className="relative flex min-h-[180px] max-w-2xl flex-col justify-center px-6 py-7 text-white sm:min-h-[220px] sm:px-10">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.19em] text-white/75">A project begins here</p>
            <h1 className="font-display text-3xl leading-tight sm:text-5xl">Get It Built</h1>
            <p className="mt-2 max-w-lg text-sm leading-6 text-white/85 sm:text-base">
              Share what you have in mind. Local makers can learn about your project and help shape what comes next.
            </p>
          </div>
        </section>

        <div className="mx-auto max-w-3xl">
        {selectedBuilderId !== null && (
          <div className="mb-5 flex flex-col gap-3 rounded-xl border border-[#d9cbb5] bg-[#f2ecdf] px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#8b765d]">Your request is directed to</p>
              <p className="mt-1 text-base font-semibold text-neutral">
                {isBuilderLoading ? 'Loading builder…' : isBuilderError ? 'Your selected builder' : selectedBuilderName}
              </p>
              {isBuilderError && <p className="mt-1 text-xs text-[#766c5e]">The selection is saved with your request.</p>}
            </div>
            <a
              href={`/builder/${selectedBuilderId}`}
              className="inline-flex min-h-10 shrink-0 items-center justify-center rounded-full border border-[#cdbb9f] bg-white/70 px-4 text-sm font-semibold text-neutral transition-colors hover:bg-white"
            >
              View builder profile
            </a>
          </div>
        )}
        <div className="mb-4 flex items-center gap-2 sm:mb-5">
          <button
            type="button"
            onClick={() => setLocation('/')}
            aria-label="Exit order flow to home"
            title="Exit order flow to home"
            className="flex h-10 w-10 items-center justify-center rounded-full text-[#766c5e] transition-colors hover:bg-[#eee7db] hover:text-neutral"
          >
            <Home className="h-4 w-4" />
          </button>
          <p className="text-xs text-[#887e70]">Your request stays editable as you go.</p>
        </div>

        <Card className="overflow-hidden rounded-2xl border-[#e7ddcd] bg-white shadow-[0_20px_60px_-42px_rgba(55,42,25,.42)]">
          <CardContent className="p-4 sm:p-7">
            {!draftHydrated ? (
              <div className="animate-pulse space-y-5" role="status" aria-live="polite" aria-label="Restoring your saved request">
                <div className="h-2 w-32 rounded-full bg-[#e9e2d6]" />
                <div className="h-7 w-2/3 rounded-lg bg-[#eee8de]" />
                <div className="h-4 w-4/5 rounded bg-[#f1ede6]" />
                <div className="h-24 rounded-xl bg-[#f4f0e9]" />
                <div className="h-24 rounded-xl bg-[#f4f0e9]" />
              </div>
            ) : (
              <>
                <div className="space-y-8">
                  <div className="space-y-1.5">
                    <Label htmlFor="zipCode">Delivery ZIP code <span className="font-normal text-[#8d8579]">(required)</span></Label>
                    <Input
                      id="zipCode"
                      inputMode="numeric"
                      autoComplete="postal-code"
                      maxLength={10}
                      placeholder="e.g., 90210"
                      {...form.register('zipCode', {
                        onChange: event => form.setValue('zipCode', event.target.value.replace(/[^\d-]/g, '').slice(0, 10), { shouldValidate: true }),
                      })}
                    />
                    {form.formState.errors.zipCode && <p role="alert" className="text-xs text-destructive">{form.formState.errors.zipCode.message}</p>}
                    <p className="text-xs text-[#82796d]">We use this to connect your request with nearby makers.</p>
                  </div>
                  <OrderItemList
                    items={items}
                    photos={photos}
                    activeItemId={activeItemId}
                    categories={categories}
                    woodSpeciesOptions={woodSpeciesOptions}
                    woodDetails={woodDetails}
                    onActiveChange={setActiveItemId}
                    onUpdate={updateItem}
                    onAdd={addItem}
                    onRemove={removeItem}
                    onUpload={uploadPhotos}
                    onRemovePhoto={index => setPhotos(current => current.filter((_, photoIndex) => photoIndex !== index))}
                  />
                  <div className="h-px bg-[#e9e1d4]" />
                  <Step3Details
                    form={form}
                    onSubmit={handleSubmit}
                    isPending={createOrderMutation.isPending}
                    estimate={estimate}
                    isAuthenticated={isAuthenticated}
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>
        </div>
      </div>
    </div>
  );
}