import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { VisualChoice } from '@/components/order/visual-choice';
import { Camera, Check, ChevronDown, Minus, Plus, Trash2 } from 'lucide-react';

export type RequestItem = {
  id: string;
  category: string;
  name: string;
  quantity: number;
  widthIn: string;
  heightIn: string;
  depthIn: string;
  woodSpecies: string;
};

export type RequestPhoto = { itemId: string; file: File };
export type RequestCategory = { value: string; label: string; icon: typeof Camera };
export type WoodDetail = { description: string; detail: string; swatch: string };

function isPositiveFinite(value: string) {
  const parsed = Number(value);
  return value.trim() !== '' && Number.isFinite(parsed) && parsed > 0;
}

function Completion({ item, photos }: { item: RequestItem; photos: RequestPhoto[] }) {
  const completed = [
    Boolean(item.category),
    photos.length > 0,
    [item.widthIn, item.heightIn, item.depthIn].every(isPositiveFinite),
    Boolean(item.woodSpecies),
  ];
  const names = ['Type', 'Photo', 'Dimensions', 'Materials'];
  return (
    <div data-testid="item-completion" className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5" aria-label={`${completed.filter(Boolean).length} of 4 details added`}>
      <span className="text-[11px] font-semibold text-[#71695e]">{completed.filter(Boolean).length} of 4 details added</span>
      {names.map((name, index) => (
        <span key={name} className={`inline-flex items-center gap-1.5 text-[11px] font-medium ${completed[index] ? 'text-[#526b5a]' : 'text-[#928b7e]'}`}>
          <span className={`flex h-4 w-4 items-center justify-center rounded-full ${completed[index] ? 'bg-[#e2ece3]' : 'bg-[#eeeae2]'}`}>
            {completed[index] ? <Check className="h-2.5 w-2.5" /> : <span className="h-1 w-1 rounded-full bg-current" />}
          </span>
          {name}
        </span>
      ))}
    </div>
  );
}

function PhotoPreview({ file, alt, onRemove }: { file: File; alt: string; onRemove: () => void }) {
  const [src, setSrc] = useState('');
  useEffect(() => {
    const url = URL.createObjectURL(file);
    setSrc(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return (
    <div className="relative overflow-hidden rounded-lg border border-[#e7ddcd]">
      {src && <img src={src} alt={alt} className="h-24 w-full object-cover" />}
      <button type="button" onClick={onRemove} aria-label={`Remove ${alt}`} className="absolute right-1.5 top-1.5 rounded-full bg-[#352e27]/80 p-1.5 text-white hover:bg-[#352e27]">
        <Trash2 className="h-3 w-3" />
      </button>
    </div>
  );
}

export function OrderItemList({
  items, photos, activeItemId, categories, woodSpeciesOptions, woodDetails, onActiveChange, onUpdate, onAdd, onRemove, onUpload, onRemovePhoto,
}: {
  items: RequestItem[];
  photos: RequestPhoto[];
  activeItemId: string;
  categories: RequestCategory[];
  woodSpeciesOptions: string[];
  woodDetails: Record<string, WoodDetail>;
  onActiveChange: (id: string) => void;
  onUpdate: (id: string, changes: Partial<RequestItem>) => void;
  onAdd: () => void;
  onRemove: (id: string) => void;
  onUpload: (id: string, files: FileList | null) => void;
  onRemovePhoto: (index: number) => void;
}) {
  return (
    <section aria-labelledby="pieces-heading" className="space-y-4">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#95856e]">Your pieces</p>
          <h2 id="pieces-heading" className="mt-1 font-display text-2xl text-[#332d26]">Build the request, piece by piece</h2>
        </div>
        <p className="max-w-sm text-xs leading-5 text-[#776f63]">Photos, dimensions and materials help makers quote accurately. They’re optional to send.</p>
      </div>
      <div className="space-y-3">
        {items.map((item, index) => {
          const active = item.id === activeItemId;
          const itemName = item.name.trim() || (categories.find(category => category.value === item.category)?.label ?? 'New piece');
          const itemPhotos = photos.map((photo, photoIndex) => ({ photo, photoIndex })).filter(({ photo }) => photo.itemId === item.id);
          return (
            <article key={item.id} data-testid="order-item-row" data-item-id={item.id} className={`overflow-hidden rounded-xl border transition-colors ${active ? 'border-[#c6b79e] bg-[#fffefa] shadow-[0_10px_30px_-25px_rgba(69,51,30,.5)]' : 'border-[#e9e1d4] bg-[#fbf9f5]'}`}>
              <div className="flex items-start gap-3 p-4 sm:items-center sm:px-5">
                <span className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-mono text-xs ${active ? 'bg-[#e9e0d1] text-[#594a37]' : 'bg-[#f0ece4] text-[#8e8578]'}`}>{String(index + 1).padStart(2, '0')}</span>
                <button type="button" aria-label={`Edit ${itemName}`} aria-expanded={active} onClick={() => onActiveChange(item.id)} className="min-w-0 flex-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7c8b79]">
                  <span className="block truncate text-base font-semibold text-[#373129]">{itemName} <span className="font-normal text-[#887e70]">× {item.quantity}</span></span>
                  <span className="mt-0.5 block text-xs text-[#8e8578]">{item.category ? categories.find(category => category.value === item.category)?.label : 'Choose a furniture type'}</span>
                  <Completion item={item} photos={itemPhotos.map(entry => entry.photo)} />
                </button>
                {items.length > 1 && (
                  <Button type="button" variant="ghost" size="sm" aria-label={`Remove ${itemName}`} onClick={() => onRemove(item.id)} className="h-9 shrink-0 px-2 text-[#8d8172] hover:bg-[#f5e9e5] hover:text-[#994c3d]">
                    <Trash2 className="h-4 w-4" /><span className="sr-only">Remove</span>
                  </Button>
                )}
                <ChevronDown className={`mt-2 h-4 w-4 shrink-0 text-[#8d8172] transition-transform ${active ? 'rotate-180' : ''}`} />
              </div>
              {active && (
                <div className="space-y-6 border-t border-[#eee7dc] bg-white/70 px-4 py-5 sm:px-5">
                  <div className="space-y-2">
                    <Label>Furniture type <span className="font-normal text-[#8d8579]">(required)</span></Label>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                      {categories.map(category => {
                        const Icon = category.icon;
                        return <VisualChoice key={category.value} value={category.value} label={category.label} description={category.value === 'custom_built_in' ? 'Made for your space.' : 'A starting point for your idea.'} selected={item.category === category.value} onSelect={() => onUpdate(item.id, { category: category.value, name: item.name || category.label })} icon={Icon} className="[&>button]:p-2 [&_span:first-child]:h-9 [&_span:first-child]:w-9 [&_span:nth-child(2)]:text-[11px] [&_span:nth-child(2)>span:last-child]:hidden" />;
                      })}
                    </div>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-[1fr_auto]">
                    <div className="space-y-1.5">
                      <Label htmlFor={`name-${item.id}`}>Item label <span className="font-normal text-[#8d8579]">(optional)</span></Label>
                      <Input id={`name-${item.id}`} value={item.name} placeholder={item.category ? categories.find(category => category.value === item.category)?.label : 'e.g. Reading nook bench'} onChange={event => onUpdate(item.id, { name: event.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <Label>Quantity <span className="font-normal text-[#8d8579]">(required)</span></Label>
                      <div className="flex h-10 items-center overflow-hidden rounded-md border border-input bg-background">
                        <button type="button" aria-label={`Decrease quantity for ${itemName}`} disabled={item.quantity <= 1} onClick={() => onUpdate(item.id, { quantity: Math.max(1, item.quantity - 1) })} className="flex h-full w-10 items-center justify-center text-[#71695e] hover:bg-[#f5f1e9] disabled:opacity-30"><Minus className="h-4 w-4" /></button>
                        <span className="min-w-10 text-center text-sm font-semibold tabular-nums">{item.quantity}</span>
                        <button type="button" aria-label={`Increase quantity for ${itemName}`} disabled={item.quantity >= 999} onClick={() => onUpdate(item.id, { quantity: Math.min(999, item.quantity + 1) })} className="flex h-full w-10 items-center justify-center text-[#71695e] hover:bg-[#f5f1e9] disabled:opacity-30"><Plus className="h-4 w-4" /></button>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <Label>Reference photos <span className="font-normal text-[#8d8579]">(optional)</span></Label>
                      <p className="mt-1 text-xs text-[#82796d]">An inspiration image or a sketch gives your maker a useful starting point.</p>
                    </div>
                    <label htmlFor={`photos-${item.id}`} className="flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#d8cdbb] bg-[#fbf9f4] px-4 py-3 text-sm text-[#706758] transition-colors hover:border-[#9f8d70] hover:bg-[#f7f3eb]">
                      <Camera className="h-4 w-4" /><span>Add photos for {itemName}</span>
                      <input id={`photos-${item.id}`} aria-label={`Add reference photos for ${itemName}`} type="file" accept="image/jpeg,image/png,image/gif,image/webp" multiple className="sr-only" onChange={event => { onUpload(item.id, event.currentTarget.files); event.currentTarget.value = ''; }} />
                    </label>
                    {itemPhotos.length > 0 && <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">{itemPhotos.map(({ photo, photoIndex }, index) => <PhotoPreview key={`${photo.file.name}-${photoIndex}`} file={photo.file} alt={`${itemName} reference photo ${index + 1}`} onRemove={() => onRemovePhoto(photoIndex)} />)}</div>}
                  </div>
                  <div className="space-y-2">
                    <div>
                      <Label>Dimensions <span className="font-normal text-[#8d8579]">(inches, optional)</span></Label>
                      <p className="mt-1 text-xs text-[#82796d]">All three measurements help determine scale and price.</p>
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                      {(['widthIn', 'heightIn', 'depthIn'] as const).map((field, index) => <div key={field} className="space-y-1"><Label htmlFor={`${field}-${item.id}`} className="text-xs text-[#71695e]">{['Width', 'Height', 'Depth'][index]}</Label><Input id={`${field}-${item.id}`} type="number" min="0" step="any" placeholder={['72', '30', '36'][index]} value={item[field]} onChange={event => onUpdate(item.id, { [field]: event.target.value })} /></div>)}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <Label>Preferred wood / material <span className="font-normal text-[#8d8579]">(optional)</span></Label>
                      <p className="mt-1 text-xs text-[#82796d]">Choose the look you like. Your maker can refine the material with you.</p>
                    </div>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{woodSpeciesOptions.map(species => <VisualChoice key={species} value={species} label={species} description={woodDetails[species].description} detail={woodDetails[species].detail} swatch={woodDetails[species].swatch} selected={item.woodSpecies === species} onSelect={() => onUpdate(item.id, { woodSpecies: species })} />)}</div>
                  </div>
                </div>
              )}
            </article>
          );
        })}
      </div>
      {items.length < 8 && <Button type="button" variant="outline" onClick={onAdd} className="w-full border-dashed border-[#cfc2ae] bg-transparent text-[#5e5548] hover:bg-[#f5f0e7]"><Plus className="mr-2 h-4 w-4" />Add another piece</Button>}
    </section>
  );
}