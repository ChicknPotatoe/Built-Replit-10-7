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
import { Badge } from '@/components/ui/badge';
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
  Ruler,
} from 'lucide-react';

// ── Discrete-parameter form schema ─────────────────────────────────────────
const orderFormSchema = z.object({
  title:       z.string().min(1, 'Title is required'),
  description: z.string().min(10, 'Describe your piece in at least 10 characters'),
  category:    z.string().min(1, 'Category is required'),
  budget:      z.string().optional(),
  // Dimensions (discrete)
  widthIn:  z.string().optional(),
  heightIn: z.string().optional(),
  depthIn:  z.string().optional(),
  // Materials
  woodSpecies: z.string().optional(),
  finish:      z.string().optional(),
  options:     z.array(z.string()).default([]),
});

type OrderFormData = z.infer<typeof orderFormSchema>;

const categories = [
  { value: 'dining_table',    label: 'Dining Table' },
  { value: 'coffee_table',    label: 'Coffee Table' },
  { value: 'desk',            label: 'Desk / Workstation' },
  { value: 'bed_frame',       label: 'Bed Frame' },
  { value: 'shelving',        label: 'Shelving / Bookcase' },
  { value: 'cabinet',         label: 'Cabinet / Storage' },
  { value: 'chair',           label: 'Chair / Seating' },
  { value: 'bench',           label: 'Bench' },
  { value: 'outdoor',         label: 'Outdoor Furniture' },
  { value: 'custom_built_in', label: 'Custom Built-in' },
  { value: 'other',           label: 'Other' },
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

export default function CreateOrder() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();

  const [activeTab,      setActiveTab]      = useState('form');
  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [aiPrompt,       setAiPrompt]       = useState('');
  const [isGenerating,   setIsGenerating]   = useState(false);

  const [showAvailabilityModal, setShowAvailabilityModal] = useState(false);
  const [currentZipCode,        setCurrentZipCode]        = useState('');
  const [orderData,             setOrderData]             = useState<any>(null);

  const form = useForm<OrderFormData>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: {
      title: '', description: '', category: '', budget: '',
      widthIn: '', heightIn: '', depthIn: '',
      woodSpecies: '', finish: '', options: [],
    },
  });

  // Pre-populate from URL params (coming from landing page)
  useEffect(() => {
    const p       = new URLSearchParams(window.location.search);
    const method  = p.get('method');
    const zip     = p.get('zipCode');
    const type    = p.get('type');
    const transcript = p.get('transcription');
    if (method === 'form' && type) {
      form.setValue('category', type);
      form.setValue('title', `Custom ${type.replace(/_/g, ' ')}`);
    } else if (method === 'voice' && transcript) {
      setAiPrompt(transcript);
      setActiveTab('ai');
    } else if (method === 'upload') {
      setActiveTab('photo');
    }
    if (zip) setCurrentZipCode(zip);
  }, []);

  // ── AI generation ───────────────────────────────────────────────────────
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
      toast({ title: 'Order generated!', description: 'Review the details below and submit.' });
    } catch {
      toast({ title: 'Generation failed', description: 'Please describe your piece manually.', variant: 'destructive' });
    } finally {
      setIsGenerating(false);
    }
  }

  // ── Image handling ──────────────────────────────────────────────────────
  function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    setSelectedImages(prev => [...prev, ...files].slice(0, 5));
  }
  function removeImage(index: number) {
    setSelectedImages(prev => prev.filter((_, i) => i !== index));
  }

  // ── Mutation ────────────────────────────────────────────────────────────
  const createOrderMutation = useMutation({
    mutationFn: async (data: OrderFormData) => {
      const formData = new FormData();
      formData.append('title',       data.title);
      formData.append('description', data.description);
      formData.append('category',    data.category);
      if (data.budget) formData.append('budget', data.budget);

      // Build dimensions string and structured parameters
      const dims: string[] = [];
      if (data.widthIn)  dims.push(`W ${data.widthIn}"`);
      if (data.heightIn) dims.push(`H ${data.heightIn}"`);
      if (data.depthIn)  dims.push(`D ${data.depthIn}"`);
      if (dims.length)   formData.append('dimensions', dims.join(' × '));

      const params: Record<string, any> = {};
      if (data.widthIn)     params.width_in      = Number(data.widthIn);
      if (data.heightIn)    params.height_in     = Number(data.heightIn);
      if (data.depthIn)     params.depth_in      = Number(data.depthIn);
      if (data.woodSpecies) params.wood_species   = data.woodSpecies;
      if (data.finish)      params.finish         = data.finish;
      if (data.options?.length) params.options    = data.options;
      if (data.budget)      params.target_budget  = data.budget;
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

  function onSubmit(data: OrderFormData) {
    if (!isAuthenticated) {
      toast({ title: 'Sign in required', description: 'Please sign in to create an order.', variant: 'destructive' });
      return;
    }
    createOrderMutation.mutate(data);
  }

  const watchedOptions = form.watch('options') ?? [];

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">

        {/* Back link */}
        <button
          onClick={() => setLocation('/')}
          className="flex items-center gap-1 text-sm text-neutral-light hover:text-neutral mb-6 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back
        </button>

        <div className="mb-8">
          <h1 className="font-playfair text-3xl font-bold text-neutral mb-1">Create a Custom Order</h1>
          <p className="text-neutral-light">Describe what you'd like built and local craftspeople will quote it for you.</p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-3 mb-6">
            <TabsTrigger value="form"  className="gap-2"><FileText className="h-4 w-4" /> Describe</TabsTrigger>
            <TabsTrigger value="ai"   className="gap-2"><Wand2    className="h-4 w-4" /> AI Assist</TabsTrigger>
            <TabsTrigger value="photo" className="gap-2"><Camera  className="h-4 w-4" /> Photo Upload</TabsTrigger>
          </TabsList>

          {/* ── FORM TAB ── */}
          <TabsContent value="form">
            <Card>
              <CardHeader><CardTitle>Order Details</CardTitle></CardHeader>
              <CardContent>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">

                  {/* Title */}
                  <div className="space-y-1">
                    <Label htmlFor="title">Project Title *</Label>
                    <Input id="title" placeholder="e.g., Walnut dining table for 8" {...form.register('title')} />
                    {form.formState.errors.title && (
                      <p className="text-xs text-destructive">{form.formState.errors.title.message}</p>
                    )}
                  </div>

                  {/* Category */}
                  <div className="space-y-1">
                    <Label>Category *</Label>
                    <Select onValueChange={v => form.setValue('category', v)} value={form.watch('category')}>
                      <SelectTrigger><SelectValue placeholder="Select furniture type" /></SelectTrigger>
                      <SelectContent>
                        {categories.map(c => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
                      </SelectContent>
                    </Select>
                    {form.formState.errors.category && (
                      <p className="text-xs text-destructive">{form.formState.errors.category.message}</p>
                    )}
                  </div>

                  {/* Description */}
                  <div className="space-y-1">
                    <Label htmlFor="description">Description *</Label>
                    <Textarea
                      id="description"
                      placeholder="Describe what you want. Include style, intended use, any special features, joinery preferences, etc."
                      className="min-h-[110px]"
                      {...form.register('description')}
                    />
                    {form.formState.errors.description && (
                      <p className="text-xs text-destructive">{form.formState.errors.description.message}</p>
                    )}
                  </div>

                  <Separator />

                  {/* Dimensions */}
                  <div className="space-y-2">
                    <Label className="flex items-center gap-1"><Ruler className="h-4 w-4" /> Dimensions (inches)</Label>
                    <div className="grid grid-cols-3 gap-3">
                      <div>
                        <Label htmlFor="widthIn" className="text-xs text-neutral-light">Width</Label>
                        <Input id="widthIn" type="number" min="0" placeholder='e.g. 72' {...form.register('widthIn')} />
                      </div>
                      <div>
                        <Label htmlFor="heightIn" className="text-xs text-neutral-light">Height</Label>
                        <Input id="heightIn" type="number" min="0" placeholder='e.g. 30' {...form.register('heightIn')} />
                      </div>
                      <div>
                        <Label htmlFor="depthIn" className="text-xs text-neutral-light">Depth</Label>
                        <Input id="depthIn" type="number" min="0" placeholder='e.g. 36' {...form.register('depthIn')} />
                      </div>
                    </div>
                  </div>

                  {/* Wood species */}
                  <div className="space-y-1">
                    <Label>Preferred Wood Species</Label>
                    <Select onValueChange={v => form.setValue('woodSpecies', v)} value={form.watch('woodSpecies')}>
                      <SelectTrigger><SelectValue placeholder="Any species / builder's choice" /></SelectTrigger>
                      <SelectContent>
                        {woodSpeciesOptions.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Finish */}
                  <div className="space-y-1">
                    <Label>Preferred Finish</Label>
                    <Select onValueChange={v => form.setValue('finish', v)} value={form.watch('finish')}>
                      <SelectTrigger><SelectValue placeholder="Builder's recommendation / open" /></SelectTrigger>
                      <SelectContent>
                        {finishOptions.map(f => <SelectItem key={f} value={f}>{f}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Options checkboxes */}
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
                                checked ? [...current, opt.id] : current.filter(o => o !== opt.id)
                              );
                            }}
                          />
                          <Label htmlFor={opt.id} className="text-sm font-normal cursor-pointer">{opt.label}</Label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <Separator />

                  {/* Budget */}
                  <div className="space-y-1">
                    <Label htmlFor="budget">Target Budget (optional)</Label>
                    <div className="relative">
                      <DollarSign className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="budget"
                        placeholder="e.g. 2000"
                        className="pl-9"
                        {...form.register('budget')}
                      />
                    </div>
                    <p className="text-xs text-neutral-light">Builders will consider this when quoting, but it's not binding.</p>
                  </div>

                  {/* Submit */}
                  <Button
                    type="submit"
                    className="w-full bg-primary hover:bg-primary/90"
                    disabled={createOrderMutation.isPending}
                  >
                    {createOrderMutation.isPending ? 'Submitting…' : 'Submit Order Request'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── AI TAB ── */}
          <TabsContent value="ai">
            <Card>
              <CardHeader>
                <CardTitle>Describe It — We'll Fill in the Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-neutral-light">
                  Just tell us what you're imagining in plain language. Our AI will draft the order details — you can then edit them on the Describe tab.
                </p>
                <Textarea
                  value={aiPrompt}
                  onChange={e => setAiPrompt(e.target.value)}
                  placeholder="e.g., I need a large dining table in white oak with breadboard ends, seats 8, and I want a matte oil finish. Around 84 inches long."
                  className="min-h-[140px]"
                />
                <Button
                  onClick={generateOrderFromAI}
                  disabled={isGenerating || !aiPrompt.trim()}
                  className="w-full"
                >
                  <Wand2 className="h-4 w-4 mr-2" />
                  {isGenerating ? 'Generating…' : 'Generate Order Details'}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── PHOTO TAB ── */}
          <TabsContent value="photo">
            <Card>
              <CardHeader><CardTitle>Upload Reference Photos</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-neutral-light">
                  Upload photos of furniture you'd like recreated or as inspiration. Then fill in any additional details.
                </p>

                <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                  <Upload className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground mb-3">Up to 5 photos</p>
                  <input
                    id="photo-upload"
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <Button variant="outline" onClick={() => document.getElementById('photo-upload')?.click()}>
                    Choose Photos
                  </Button>
                </div>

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
                  <Button
                    onClick={() => setActiveTab('form')}
                    className="w-full"
                    variant="outline"
                  >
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

function Separator() {
  return <hr className="border-border" />;
}
