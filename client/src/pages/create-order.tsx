import { useState, useEffect } from 'react';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { BuilderAvailabilityModal } from "@/components/builder-availability-modal";
import {
  Wand2,
  FileText,
  Camera,
  Upload,
  X,
  DollarSign,
  ArrowLeft,
  ArrowRight,
  Ruler,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';

// ── Form schema ─────────────────────────────────────────────────────────────
const orderFormSchema = z.object({
  zipCode:     z.string().regex(/^\d{5}(?:-\d{4})?$/, 'Enter a valid ZIP code'),
  title:       z.string().min(1, 'Title is required'),
  description: z.string().min(10, 'Describe your piece in at least 10 characters'),
  category:    z.string().min(1, 'Category is required'),
  budget:      z.string().optional(),
  widthIn:     z.string().optional(),
  heightIn:    z.string().optional(),
  depthIn:     z.string().optional(),
  woodSpecies: z.string().optional(),
  finish:      z.string().optional(),
  options:     z.array(z.string()).default([]),
});

type OrderFormData = z.infer<typeof orderFormSchema>;

// ── Static data ──────────────────────────────────────────────────────────────
const categories = [
  { value: 'dining_table',    label: 'Dining Table',    emoji: '🍽️' },
  { value: 'coffee_table',    label: 'Coffee Table',    emoji: '☕' },
  { value: 'desk',            label: 'Desk / Workstation', emoji: '💻' },
  { value: 'bed_frame',       label: 'Bed Frame',       emoji: '🛏️' },
  { value: 'shelving',        label: 'Shelving / Bookcase', emoji: '📚' },
  { value: 'cabinet',         label: 'Cabinet / Storage', emoji: '🗄️' },
  { value: 'chair',           label: 'Chair / Seating', emoji: '🪑' },
  { value: 'bench',           label: 'Bench',           emoji: '🪵' },
  { value: 'outdoor',         label: 'Outdoor Furniture', emoji: '🌿' },
  { value: 'custom_built_in', label: 'Custom Built-in', emoji: '🏠' },
  { value: 'other',           label: 'Other',           emoji: '✨' },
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
  { id: 'mortise_tenon',    label: 'Mortise & Tenon joinery' },
  { id: 'dovetail',         label: 'Dovetail drawers' },
  { id: 'live_edge',        label: 'Live edge slab' },
  { id: 'adjustable_shelf', label: 'Adjustable shelves' },
  { id: 'soft_close',       label: 'Soft-close hardware' },
  { id: 'breadboard_ends',  label: 'Breadboard ends' },
  { id: 'inlay',            label: 'Inlay / marquetry' },
  { id: 'metal_accents',    label: 'Metal accents / legs' },
];

// ── Fair price estimate logic ─────────────────────────────────────────────────
const BASE_PRICE: Record<string, [number, number]> = {
  dining_table:    [900,  4500],
  coffee_table:    [450,  2000],
  desk:            [550,  2800],
  bed_frame:       [650,  3200],
  shelving:        [350,  1600],
  cabinet:         [550,  2800],
  chair:           [350,  1600],
  bench:           [250,  1100],
  outdoor:         [450,  2200],
  custom_built_in: [1200, 7000],
  other:           [500,  3000],
};

const PREMIUM_WOODS = new Set(['Walnut', 'Cherry', 'Teak', 'Mahogany']);

function getPriceEstimate(
  category: string,
  woodSpecies: string,
  options: string[],
): [number, number] | null {
  if (!category) return null;
  const [low, high] = BASE_PRICE[category] ?? [500, 3000];
  const woodMult  = PREMIUM_WOODS.has(woodSpecies) ? 1.35 : 1.0;
  const optMult   = 1 + options.length * 0.06;
  const round100  = (n: number) => Math.round(n / 100) * 100;
  return [round100(low * woodMult * optMult), round100(high * woodMult * optMult)];
}

// ── Step wizard sub-component ─────────────────────────────────────────────────
function StepIndicator({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-1 mb-6">
      {Array.from({ length: total }).map((_, i) => (
        <div key={i} className="flex items-center gap-1">
          <div className={`h-2 rounded-full transition-all duration-300 ${
            i < current ? 'bg-primary w-6' : i === current ? 'bg-primary w-4' : 'bg-gray-200 w-4'
          }`} />
        </div>
      ))}
      <span className="ml-2 text-xs text-neutral-light">Step {current + 1} of {total}</span>
    </div>
  );
}

// ── Step 1: Category picker ──────────────────────────────────────────────────
function Step1Category({
  value, zipCode, onChange, onZipChange, onNext,
}: {
  value: string;
  zipCode: string;
  onChange: (v: string) => void;
  onZipChange: (v: string) => void;
  onNext: () => void;
}) {
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-neutral mb-1">What are you building?</h2>
        <p className="text-sm text-neutral-light">Start with the piece and where it will be delivered.</p>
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
          onChange={e => onZipChange(e.target.value.replace(/[^\d-]/g, '').slice(0, 10))}
        />
        <p className="text-xs text-neutral-light">We use this to connect you with nearby builders.</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {categories.map(c => (
          <button
            key={c.value}
            type="button"
            onClick={() => onChange(c.value)}
            className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition-all text-left ${
              value === c.value
                ? 'border-primary bg-primary/5 shadow-sm'
                : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            <span className="text-2xl">{c.emoji}</span>
            <span className="text-xs font-medium text-neutral text-center leading-tight">{c.label}</span>
          </button>
        ))}
      </div>
      <Button
        className="w-full mt-2"
        disabled={!value || !/^\d{5}(?:-\d{4})?$/.test(zipCode)}
        onClick={onNext}
      >
        Continue <ArrowRight className="h-4 w-4 ml-1.5" />
      </Button>
    </div>
  );
}

// ── Step 2: Dimensions + Wood ────────────────────────────────────────────────
function Step2Materials({
  form, onNext, onBack,
}: { form: any; onNext: () => void; onBack: () => void }) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-neutral mb-1">Size & Materials</h2>
        <p className="text-sm text-neutral-light">These help builders quote accurately. All fields are optional.</p>
      </div>

      {/* Dimensions */}
      <div className="space-y-2">
        <Label className="flex items-center gap-1.5"><Ruler className="h-4 w-4" /> Dimensions (inches)</Label>
        <div className="grid grid-cols-3 gap-3">
          {(['widthIn', 'heightIn', 'depthIn'] as const).map((field, i) => (
            <div key={field}>
              <Label htmlFor={field} className="text-xs text-neutral-light mb-1 block">
                {['Width', 'Height', 'Depth'][i]}
              </Label>
              <Input id={field} type="number" min="0" placeholder={['72', '30', '36'][i]} {...form.register(field)} />
            </div>
          ))}
        </div>
      </div>

      {/* Wood species */}
      <div className="space-y-1.5">
        <Label>Preferred Wood Species</Label>
        <Select onValueChange={v => form.setValue('woodSpecies', v)} value={form.watch('woodSpecies')}>
          <SelectTrigger><SelectValue placeholder="Any species / builder's choice" /></SelectTrigger>
          <SelectContent>
            {woodSpeciesOptions.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
          </SelectContent>
        </Select>
        {PREMIUM_WOODS.has(form.watch('woodSpecies')) && (
          <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-1">
            Premium species — expect a higher price range.
          </p>
        )}
      </div>

      <div className="flex gap-3 pt-2">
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

// ── Step 3: Finish + Options ─────────────────────────────────────────────────
function Step3Options({
  form, onNext, onBack,
}: { form: any; onNext: () => void; onBack: () => void }) {
  const watchedOptions = form.watch('options') ?? [];
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-neutral mb-1">Finish & Options</h2>
        <p className="text-sm text-neutral-light">Pick a surface finish and any special joinery or hardware.</p>
      </div>

      <div className="space-y-1.5">
        <Label>Preferred Finish</Label>
        <Select onValueChange={v => form.setValue('finish', v)} value={form.watch('finish')}>
          <SelectTrigger><SelectValue placeholder="Builder's recommendation / open" /></SelectTrigger>
          <SelectContent>
            {finishOptions.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        <Label>Special Options</Label>
        <div className="grid grid-cols-2 gap-2">
          {optionItems.map(opt => (
            <div key={opt.id} className="flex items-center gap-2">
              <Checkbox
                id={opt.id}
                checked={watchedOptions.includes(opt.id)}
                onCheckedChange={(checked) => {
                  const current = form.getValues('options') ?? [];
                  form.setValue(
                    'options',
                    checked ? [...current, opt.id] : current.filter((o: string) => o !== opt.id)
                  );
                }}
              />
              <Label htmlFor={opt.id} className="text-sm font-normal cursor-pointer">{opt.label}</Label>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-3 pt-2">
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

// ── Step 4: Details + Estimate + Submit ───────────────────────────────────────
function Step4Details({
  form, onBack, onSubmit, isPending, estimate, isAuthenticated,
}: {
  form: any;
  onBack: () => void;
  onSubmit: () => void;
  isPending: boolean;
  estimate: [number, number] | null;
  isAuthenticated: boolean;
}) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-neutral mb-1">Final details</h2>
        <p className="text-sm text-neutral-light">Give your project a name and describe it so builders know what you need.</p>
      </div>

      {/* Fair price estimate */}
      {estimate && (
        <div className="rounded-xl border border-teal-200 bg-teal-50 p-4 flex items-start gap-3">
          <TrendingUp className="h-5 w-5 text-teal-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-teal-900">Fair Price Estimate</p>
            <p className="text-2xl font-bold text-teal-800 mt-0.5">
              ${estimate[0].toLocaleString()} – ${estimate[1].toLocaleString()}
            </p>
            <p className="text-xs text-teal-700 mt-1">
              Ballpark based on your category, wood choice, and options. Builder quotes may vary.
              No commitment required — this is just a reference.
            </p>
          </div>
        </div>
      )}

      {/* Title */}
      <div className="space-y-1">
        <Label htmlFor="title">Project Title *</Label>
        <Input id="title" placeholder="e.g., Walnut dining table for 8" {...form.register('title')} />
        {form.formState.errors.title && (
          <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>
        )}
      </div>

      {/* Description */}
      <div className="space-y-1">
        <Label htmlFor="description">Description *</Label>
        <Textarea
          id="description"
          placeholder="Describe what you want — style, intended use, any special features, joinery preferences, etc."
          className="min-h-[100px]"
          {...form.register('description')}
        />
        {form.formState.errors.description && (
          <p className="text-xs text-destructive">{form.formState.errors.description.message}</p>
        )}
      </div>

      {/* Budget */}
      <div className="space-y-1">
        <Label htmlFor="budget">Target Budget <span className="text-neutral-light font-normal">(optional)</span></Label>
        <div className="relative">
          <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-light" />
          <Input id="budget" className="pl-8" placeholder="e.g., 2500" {...form.register('budget')} />
        </div>
        <p className="text-xs text-neutral-light">Non-binding. Helps builders tailor their quotes.</p>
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
        <p className="text-xs text-center text-neutral-light">
          You can complete your request first. We’ll ask you to sign in before sending it to builders.
        </p>
      )}
    </div>
  );
}

// ── Main component ───────────────────────────────────────────────────────────
export default function CreateOrder() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();

  const [activeTab,      setActiveTab]      = useState('form');
  const [step,           setStep]           = useState(0);
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [aiPrompt,       setAiPrompt]       = useState('');
  const [isGenerating,   setIsGenerating]   = useState(false);

  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);
  const [currentZipCode,        setCurrentZipCode]        = useState('');
  const [orderData,             setOrderData]             = useState<any>(null);

  const form = useForm<OrderFormData>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      zipCode: '', title: '', description: '', category: '', budget: '',
      widthIn: '', heightIn: '', depthIn: '',
      woodSpecies: '', finish: '', options: [],
    },
  });

  // Pre-populate from URL params
  useEffect(() => {
    const p          = new URLSearchParams(window.location.search);
    const resume     = p.get('resume') === '1';
    const method     = p.get('method');
    const zip        = p.get('zipCode');
    const type       = p.get('type');
    const transcript = p.get('transcription');
    const draftRaw   = resume ? sessionStorage.getItem('orderDraft') : null;

    if (draftRaw) {
      try {
        const draft = JSON.parse(draftRaw);
        if (draft.form) form.reset(draft.form);
        if (draft.activeTab) setActiveTab(draft.activeTab);
        setStep(typeof draft.step === 'number' ? draft.step : 3);
        sessionStorage.removeItem('orderDraft');
      } catch {
        sessionStorage.removeItem('orderDraft');
      }
    } else if (method === 'form' && type) {
      form.setValue('category', type);
      form.setValue('title', `Custom ${type.replace(/_/g, ' ')}`);
      setStep(1); // Skip to step 2 if category is already known
    } else if (method === 'voice' && transcript) {
      setAiPrompt(transcript);
      setActiveTab('ai');
    } else if (method === 'upload') {
      setActiveTab('photo');
    }
    if (zip) {
      setCurrentZipCode(zip);
      form.setValue('zipCode', zip);
    }
  }, []);

  // Live estimate
  const category    = form.watch('category');
  const woodSpecies = form.watch('woodSpecies');
  const options     = form.watch('options') ?? [];
  const estimate    = getPriceEstimate(category ?? '', woodSpecies ?? '', options);

  // AI generation
  async function generateOrderFromAI() {
    if (!aiPrompt.trim()) return;
    setIsGenerating(true);
    try {
      const r = await fetch('/api/generate-order-from-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: aiPrompt }),
      });
      if (!r.ok) throw new Error('AI generation failed');
      const data = await r.json();
      form.setValue('title',       data.title       ?? '');
      form.setValue('description', data.description ?? '');
      form.setValue('category',    data.category    ?? '');
      if (data.woodSpecies) form.setValue('woodSpecies', data.woodSpecies);
      setActiveTab('form');
      setStep(3); // Jump to final details step
      toast({ title: 'Order generated!', description: 'Review the details below and submit.' });
    } catch {
      toast({ title: 'Generation failed', description: 'Please describe your piece manually.', variant: 'destructive' });
    } finally {
      setIsGenerating(false);
    }
  }

  // Image handling
  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    setSelectedImages(prev => [...prev, ...files].slice(0, 5));
  }
  function removeImage(index: number) {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  }

  // Mutation
  const createOrderMutation = useMutation({
    mutationFn: async (data: OrderFormData) => {
      const formData = new FormData();
      formData.append('zipCode',     data.zipCode);
      formData.append('title',       data.title);
      formData.append('description', data.description);
      formData.append('category',    data.category);
      if (data.budget) formData.append('budget', data.budget);

      const dims: string[] = [];
      if (data.widthIn)  dims.push(`W ${data.widthIn}"`);
      if (data.heightIn) dims.push(`H ${data.heightIn}"`);
      if (data.depthIn)  dims.push(`D ${data.depthIn}"`);
      if (dims.length)   formData.append('dimensions', dims.join(' × '));

      const params: Record<string, any> = {};
      if (data.widthIn)     params.width_in     = Number(data.widthIn);
      if (data.heightIn)    params.height_in    = Number(data.heightIn);
      if (data.depthIn)     params.depth_in     = Number(data.depthIn);
      if (data.woodSpecies) params.wood_species  = data.woodSpecies;
      if (data.finish)      params.finish        = data.finish;
      if (data.options?.length) params.options   = data.options;
      if (data.budget)      params.target_budget = data.budget;
      params.zip_code = data.zipCode;
      if (Object.keys(params).length) formData.append('parameters', JSON.stringify(params));

      selectedImages.forEach(img => formData.append('images', img));

      const r = await fetch('/api/orders', { method: 'POST', body: formData });
      if (!r.ok) throw new Error('Failed to create order');
      return r.json();
    },
    onSuccess: (order) => {
      queryClient.invalidateQueries({ queryKey: ['/api/orders'] });
      toast({ title: 'Order Created!', description: 'Your request has been submitted to builders.' });
      setLocation(`/order-tracking/${order.id}`);
    },
    onError: () => {
      toast({ title: 'Error', description: 'Failed to create order. Please try again.', variant: 'destructive' });
    },
  });

  function handleFormSubmit() {
    form.handleSubmit((data) => {
      if (!isAuthenticated) {
        sessionStorage.setItem('orderDraft', JSON.stringify({
          form: data,
          activeTab,
          step,
        }));
        window.location.href = `/api/login?returnTo=${encodeURIComponent('/create-order?resume=1')}`;
        return;
      }
      createOrderMutation.mutate(data);
    })();
  }

  const TOTAL_STEPS = 4;

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">

        <button
          onClick={() => step > 0 && activeTab === 'form' ? setStep(s => s - 1) : setLocation('/')}
          className="flex items-center gap-1 text-sm text-neutral-light hover:text-neutral mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        <div className="mb-8">
          <h1 className="font-playfair text-3xl font-bold text-neutral mb-1">Create a Custom Order</h1>
          <p className="text-neutral-light">Describe what you'd like built and local craftspeople will quote it for you.</p>
        </div>

        <Tabs value={activeTab} onValueChange={(v) => { setActiveTab(v); if (v === 'form') setStep(0); }}>
          <TabsList className="grid grid-cols-3 mb-6">
            <TabsTrigger value="form"  className="gap-2"><FileText className="h-4 w-4" /> Describe</TabsTrigger>
            <TabsTrigger value="ai"   className="gap-2"><Wand2    className="h-4 w-4" /> AI Assist</TabsTrigger>
            <TabsTrigger value="photo" className="gap-2"><Camera  className="h-4 w-4" /> Photo Upload</TabsTrigger>
          </TabsList>

          {/* ── FORM TAB — step wizard ── */}
          <TabsContent value="form">
            <Card>
              <CardContent className="p-6">
                <StepIndicator current={step} total={TOTAL_STEPS} />

                {step === 0 && (
                  <Step1Category
                    value={form.watch('category')}
                    zipCode={form.watch('zipCode')}
                    onChange={v => form.setValue('category', v)}
                    onZipChange={v => {
                      form.setValue('zipCode', v, { shouldValidate: true });
                      setCurrentZipCode(v);
                    }}
                    onNext={() => setStep(1)}
                  />
                )}

                {step === 1 && (
                  <Step2Materials
                    form={form}
                    onNext={() => setStep(2)}
                    onBack={() => setStep(0)}
                  />
                )}

                {step === 2 && (
                  <Step3Options
                    form={form}
                    onNext={() => setStep(3)}
                    onBack={() => setStep(1)}
                  />
                )}

                {step === 3 && (
                  <Step4Details
                    form={form}
                    onBack={() => setStep(2)}
                    onSubmit={handleFormSubmit}
                    isPending={createOrderMutation.isPending}
                    estimate={estimate}
                    isAuthenticated={isAuthenticated}
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── AI ASSIST TAB ── */}
          <TabsContent value="ai">
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Wand2 className="h-5 w-5" /> Describe It — AI Fills the Form</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-neutral-light">
                  Describe your piece in plain language. Our AI will generate a full order draft for you to review.
                </p>
                <Textarea
                  value={aiPrompt}
                  onChange={e => setAiPrompt(e.target.value)}
                  placeholder="e.g., I want a large dining table for 8, solid walnut, with a natural oil finish and mortise and tenon legs…"
                  className="min-h-[140px]"
                />
                <Button onClick={generateOrderFromAI} disabled={isGenerating || !aiPrompt.trim()} className="w-full">
                  {isGenerating ? 'Generating…' : 'Generate Order Details'}
                  <Wand2 className="h-4 w-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── PHOTO UPLOAD TAB ── */}
          <TabsContent value="photo">
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Camera className="h-5 w-5" /> Show Us a Photo</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-neutral-light">
                  Upload a photo of something you love — from a magazine, a showroom, or your own sketch. Builders will reference it when quoting.
                </p>

                <label className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-xl p-10 cursor-pointer hover:border-primary/40 transition-colors">
                  <Upload className="h-8 w-8 text-gray-400 mb-2" />
                  <p className="text-sm text-neutral-light">Click to upload or drag and drop</p>
                  <p className="text-xs text-gray-400 mt-1">PNG, JPG, WEBP up to 10MB each (max 5)</p>
                  <input type="file" accept="image/*" multiple className="hidden" onChange={handleImageUpload} />
                </label>

                {selectedImages.length > 0 && (
                  <div className="grid grid-cols-3 gap-3">
                    {selectedImages.map((img, i) => (
                      <div key={i} className="relative">
                        <img
                          src={URL.createObjectURL(img)}
                          alt={`Upload ${i + 1}`}
                          className="w-full h-28 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(i)}
                          className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {selectedImages.length > 0 && (
                  <Button onClick={() => setActiveTab('form')} className="w-full" variant="outline">
                    Continue to Order Details
                  </Button>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

      <BuilderAvailabilityModal
        isOpen={showAvailabilityModal}
        onClose={() => setShowAvailabilityModal(false)}
        zipCode={currentZipCode}
        furnitureType={orderData?.category}
        budget={orderData?.budget}
        description={orderData?.description}
      />
    </div>
  );
}
