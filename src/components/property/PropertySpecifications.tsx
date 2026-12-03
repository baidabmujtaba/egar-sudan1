import { BedDouble, Bath, Sofa, CookingPot, Ruler, Layers } from 'lucide-react';
import { specificationFields, type Specifications } from '@/lib/property-features';
const icons = [BedDouble, Bath, Sofa, CookingPot, Ruler, Layers];
export default function PropertySpecifications({ value, compact = false }: {value: Specifications; compact?: boolean}) {
  const fields = specificationFields.filter(f => value[f.key] != null && (f.key === 'floor_number' || Number(value[f.key]) > 0));
  if (!fields.length) return null;
  return <div className={compact ? 'flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground' : 'grid grid-cols-2 gap-4 sm:grid-cols-3'}>
    {fields.map(f => { const Icon = icons[specificationFields.indexOf(f)]; return <div key={f.key} className={compact ? 'flex items-center gap-1' : 'flex items-center gap-3'} title={f.label}>
      <Icon aria-hidden className={compact ? 'h-3.5 w-3.5 shrink-0' : 'h-6 w-6 shrink-0 text-primary'} />
      <span>{value[f.key]} {compact ? (f.key === 'area_sqm' ? 'م²' : f.key === 'floor_number' ? 'طابق' : '') : f.label.replace(' (م²)', ' م²')}</span>
    </div>; })}
  </div>;
}
