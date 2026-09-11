import { useState } from 'react';
import { Check, ChevronDown, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ConstructionIllustration } from '@/components/order/construction-illustration';

type VisualChoiceProps = {
  value: string;
  label: string;
  description: string;
  detail?: string;
  selected: boolean;
  onSelect: () => void;
  icon?: LucideIcon;
  swatch?: string;
  className?: string;
  illustration?: string;
};

export function VisualChoice({
  value,
  label,
  description,
  detail,
  selected,
  onSelect,
  icon: Icon,
  swatch,
  className,
  illustration,
}: VisualChoiceProps) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className={cn(
      'rounded-xl border bg-card transition-all duration-200',
      selected ? 'border-primary ring-2 ring-primary/15 shadow-sm' : 'border-border hover:border-primary/45',
      className,
    )}>
      <button
        type="button"
        data-choice-value={value}
        aria-pressed={selected}
        aria-label={`${label}${selected ? ', selected' : ''}`}
        onClick={onSelect}
        className="flex w-full items-start gap-3 p-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <span className={cn(
          'relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-black/10',
          swatch || 'bg-muted',
        )}>
          {illustration ? <ConstructionIllustration kind={illustration} /> : Icon && <Icon className="h-5 w-5 text-primary" strokeWidth={1.8} />}
          {selected && (
            <span className="absolute inset-0 flex items-center justify-center bg-primary/90 text-primary-foreground">
              <Check className="h-5 w-5" />
            </span>
          )}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-sm font-semibold text-foreground">
            {label}
            {selected && <span className="text-[10px] font-bold uppercase tracking-wider text-primary">Selected</span>}
          </span>
          <span className="mt-0.5 block text-xs leading-snug text-muted-foreground">{description}</span>
        </span>
      </button>
      {detail && (
        <button
          type="button"
          onClick={() => setExpanded(value => !value)}
          aria-expanded={expanded}
          className="flex w-full items-center justify-between border-t border-border/70 px-3 py-2 text-left text-[11px] font-medium text-primary hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span>{expanded ? 'Less about this choice' : 'Learn a little more'}</span>
          <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', expanded && 'rotate-180')} />
        </button>
      )}
      {expanded && detail && (
        <p className="border-t border-border/50 px-3 pb-3 pt-2 text-xs leading-relaxed text-muted-foreground">
          {detail}
        </p>
      )}
    </div>
  );
}