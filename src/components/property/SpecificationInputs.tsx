import { Input } from '@/components/ui/input';
import { specificationFields } from '@/lib/property-features';
export default function SpecificationInputs({value,onChange}: {value: Record<string,string>; onChange: (value: Record<string,string>) => void}) {
  return <section className="space-y-3 border-y py-5"><h2 className="font-bold">مواصفات العقار</h2><div className="grid grid-cols-2 gap-3">{specificationFields.map(f => <div key={f.key}><label htmlFor={`spec-${f.key}`} className="mb-1 block text-sm">{f.label}</label><Input id={`spec-${f.key}`} type="number" min={f.key === 'floor_number' ? -5 : f.key === 'area_sqm' ? 0.01 : 0} max={f.max} step={f.key === 'area_sqm' ? '0.01' : '1'} value={value[f.key] || ''} onChange={e => onChange({...value,[f.key]:e.target.value})}/></div>)}</div></section>;
}
