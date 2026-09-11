import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'wouter';
import { useAuth } from '@/hooks/useAuth';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import {
  Camera,
  ChevronRight,
  Coffee,
  DollarSign,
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

const finishOptions = [
  'Natural / Unfinished', 'Oil (Hardwax)', 'Water-based Polyurethane',
  'Oil-based Polyurethane', 'Lacquer', 'Milk Paint', 'Chalk Paint',
  'Stain + Topcoat', 'Wax Only', 'Custom / Discuss with builder',
];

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

              <div className="grid grid-cols-[1fr_88px] gap-3">
                <div className="space-y-1.5">
                  <Label>What is this piece? *</Label>
                  <Select
                    value={item.category}
                    onValueChange={value => onUpdate(item.id, {
                      category: value,
                      name: item.name || categoryLabel(value),
                    })}
                  >
                    <SelectTrigger><SelectValue placeholder="Select furniture type" /></SelectTrigger>
                    <SelectContent>
                      {categories.map(category => {
                        const Icon = category.icon;
                        return (
                          <SelectItem key={category.value} value={category.value}>
                            <span className="flex items-center gap-2">
                              <Icon className="h-4 w-4 text-neutral-light" />
                              {category.label}
                            </span>
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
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
                <Label htmlFor={`wood-${item.id}`}>Preferred wood/material</Label>
                <Select value={item.woodSpecies} onValueChange={value => onUpdate(item.id, { woodSpecies: value })}>
                  <SelectTrigger id={`wood-${item.id}`}><SelectValue placeholder="Any species / builder's choice" /></SelectTrigger>
                  <SelectContent>
                    {woodSpeciesOptions.map(species => <SelectItem key={species} value={species}>{species}</SelectItem>)}
                  </SelectContent>
                </Select>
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

function Step3Details({
  form,
  onBack,
  onSubmit,
  isPending,
  estimate,
  isAuthenticated,
}: {
  form: any;
  onBack: () => void;
  onSubmit: () => void;
  isPending: boolean;
  estimate: EstimateResult;
  isAuthenticated: boolean;
}) {
  const watchedOptions = form.watch('options') ?? [];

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

      <div className="space-y-1">
        <Label htmlFor="budget">Target Budget <span className="text-neutral-light font-normal">(optional)</span></Label>
        <div className="relative">
          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-light" />
          <Input id="budget" className="pl-8" placeholder="e.g., 5000 for the full request" {...form.register('budget')} />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Preferred Finish</Label>
        <Select onValueChange={value => form.setValue('finish', value)} value={form.watch('finish')}>
          <SelectTrigger><SelectValue placeholder="Builder's recommendation / open" /></SelectTrigger>
          <SelectContent>{finishOptions.map(finish => <SelectItem key={finish} value={finish}>{finish}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Special Options</Label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {optionItems.map(option => (
            <div key={option.id} className="flex items-center gap-2">
              <Checkbox
                id={option.id}
                checked={watchedOptions.includes(option.id)}
                onCheckedChange={checked => {
                  const current = form.getValues('options') ?? [];
                  form.setValue('options', checked ? [...current, option.id] : current.filter((value: string) => value !== option.id));
                }}
              />
              <Label htmlFor={option.id} className="text-sm font-normal cursor-pointer">{option.label}</Label>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <Button variant="outline" onClick={onBack} className="flex-1">
          <ArrowLeft className="h-4 w-4 mr-1.5" /> Back
        </Button>
        <Button onClick={onSubmit} disabled={isPending} className="flex-1">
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
  const [step, setStep] = useState(0);
  const [items, setItems] = useState<OrderItem[]>([newItem()]);
  const [photos, setPhotos] = useState<OrderPhoto[]>([]);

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

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const resume = params.get('resume') === '1';
    const draftRaw = resume ? sessionStorage.getItem('orderDraft') : null;
    const method = params.get('method');
    const zip = params.get('zipCode');
    const type = params.get('type');
    const transcription = params.get('transcription');

    if (draftRaw) {
      try {
        const draft = JSON.parse(draftRaw);
        if (draft.form) form.reset(draft.form);
        if (Array.isArray(draft.items) && draft.items.length > 0) {
          setItems(draft.items);
          restoreDraftImages()
            .then(savedPhotos => {
              const itemIds = new Set(draft.items.map((item: OrderItem) => item.id));
              setPhotos(savedPhotos.filter(photo => itemIds.has(photo.itemId)));
              return clearDraftImages();
            })
            .catch(() => {
              // The form draft remains usable even if browser file storage is unavailable.
            });
        }
        setStep(typeof draft.step === 'number' ? Math.min(2, Math.max(0, draft.step)) : 2);
        sessionStorage.removeItem('orderDraft');
      } catch {
        sessionStorage.removeItem('orderDraft');
      }
    } else if (type) {
      const normalizedType = type.replace(/-/g, '_');
      setItems([{ ...newItem(), category: normalizedType, name: categoryLabel(normalizedType) }]);
    }

    if (zip) form.setValue('zipCode', zip);
    if (method === 'voice' && transcription) {
      form.setValue('description', transcription);
      setStep(2);
    }
    if (method === 'upload') setStep(1);
  }, []);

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
        return [...current, ...Array.from({ length: count - current.length }, (_, index) => newItem(current.length + index))];
      }
      const retained = current.slice(0, count);
      const retainedIds = new Set(retained.map(item => item.id));
      setPhotos(existing => existing.filter(photo => retainedIds.has(photo.itemId)));
      return retained;
    });
  }

  function removeItem(id: string) {
    if (items.length === 1) return;
    setItems(current => current.filter(item => item.id !== id));
    setPhotos(current => current.filter(photo => photo.itemId !== id));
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
      clearDraftImages().catch(() => {});
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      toast({ title: 'Order Created!', description: 'Your request has been submitted to builders.' });
      setLocation(`/order-tracking/${order.id}`);
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to create order. Please try again.', variant: 'destructive' });
    },
  });

  function handleSubmit() {
    form.handleSubmit(async data => {
      if (!items.every(item => item.category && item.quantity > 0)) {
        setStep(0);
        toast({ title: 'Add your pieces first', description: 'Choose a furniture type and quantity for every piece.', variant: 'destructive' });
        return;
      }

      if (!isAuthenticated) {
        sessionStorage.setItem('orderDraft', JSON.stringify({ form: data, items, step: 2 }));
        try {
          await saveDraftImages(photos);
        } catch {
          toast({
            title: 'Photos could not be saved',
            description: 'You can still sign in, but please reattach your photos before submitting.',
            variant: 'destructive',
          });
        }
        window.location.href = `/api/login?returnTo=${encodeURIComponent('/create-order?resume=1')}`;
        return;
      }

      createOrderMutation.mutate({ data, currentItems: items, currentPhotos: photos });
    })();
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        <button
          onClick={() => step > 0 ? setStep(current => current - 1) : setLocation('/')}
          aria-label={step > 0 ? 'Back to previous step' : 'Exit order flow to home'}
          title={step > 0 ? 'Back to previous step' : 'Exit order flow to home'}
          className="flex items-center justify-center h-9 w-9 rounded-full text-neutral-light hover:text-neutral hover:bg-gray-100 mb-6 transition-colors"
        >
          {step > 0 ? <ArrowLeft className="h-4 w-4" /> : <Home className="h-4 w-4" />}
        </button>

        <div className="mb-8">
          <h1 className="font-playfair text-3xl font-bold text-neutral mb-1">Create a Custom Order</h1>
          <p className="text-neutral-light">Tell builders exactly what you want made, one piece at a time.</p>
        </div>

        <Card>
          <CardContent className="p-6">
            <StepIndicator current={step} total={3} />
            {step === 0 && (
              <Step1Items
                items={items}
                zipCode={form.watch('zipCode')}
                onZipChange={value => form.setValue('zipCode', value, { shouldValidate: true })}
                onCountChange={changeItemCount}
                onUpdate={updateItem}
                onRemove={removeItem}
                onNext={() => setStep(1)}
              />
            )}
            {step === 1 && (
              <Step2Specifications
                items={items}
                photos={photos}
                onUpdate={updateItem}
                onUpload={uploadPhotos}
                onRemovePhoto={index => setPhotos(current => current.filter((_, photoIndex) => photoIndex !== index))}
                onNext={() => setStep(2)}
                onBack={() => setStep(0)}
              />
            )}
            {step === 2 && (
              <Step3Details
                form={form}
                onBack={() => setStep(1)}
                onSubmit={handleSubmit}
                isPending={createOrderMutation.isPending}
                estimate={estimate}
                isAuthenticated={isAuthenticated}
              />
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}