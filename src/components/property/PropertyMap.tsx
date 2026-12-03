import { useEffect, useRef, useState } from 'react';
import { MapPin, ExternalLink, Search, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/integrations/supabase/client';
import { mapsLink } from '@/lib/property-features';
import { toast } from 'sonner';
export type MapLocation = {latitude: number | null; longitude: number | null; formatted_address: string};
declare global { interface Window { google?: any; egarkMapReady?: () => void; } }
let mapsPromise: Promise<void> | null = null;
function loadMaps() {
  if (window.google?.maps?.Map) return Promise.resolve();
  if (mapsPromise) return mapsPromise;
  mapsPromise = new Promise<void>((resolve,reject) => {
    const key = import.meta.env['VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY'];
    if (!key) { reject(new Error('Maps not configured')); return; }
    window.egarkMapReady = () => resolve();
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&loading=async&callback=egarkMapReady&language=ar&region=SD&channel=${encodeURIComponent(import.meta.env['VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID'] || '')}`;
    script.async = true;
    script.onerror = () => reject(new Error('Maps unavailable'));
    document.head.append(script);
  });
  return mapsPromise;
}
export default function PropertyMap({value,location,editable=false,onChange}: {value: MapLocation; location: string; editable?: boolean; onChange?: (v:MapLocation)=>void}) {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<any>(null);
  const marker = useRef<any>(null);
  const change = useRef(onChange); change.current = onChange;
  const current = useRef(value); current.current = value;
  const [active,setActive] = useState(false);
  const [failed,setFailed] = useState(false);
  const [address,setAddress] = useState('');
  const [searching,setSearching] = useState(false);
  const [results,setResults] = useState<any[]>([]);
  const [lat,setLat] = useState(value.latitude?.toString() || '');
  const [lng,setLng] = useState(value.longitude?.toString() || '');
  useEffect(() => {setLat(value.latitude?.toString() || ''); setLng(value.longitude?.toString() || '');},[value.latitude,value.longitude]);
  useEffect(() => {
    if (!active) return;
    let cancelled=false;
    loadMaps().then(() => {
      if (cancelled || !el.current) return;
      const g=window.google.maps;
      const pos={lat:current.current.latitude ?? 15.5,lng:current.current.longitude ?? 32.56};
      map.current=new g.Map(el.current,{center:pos,zoom:current.current.latitude != null ? 16 : 11,clickableIcons:false});
      marker.current=new g.Marker({map:map.current,position:pos,draggable:editable,visible:editable || current.current.latitude != null});
      if(editable) {
        const update=(p:any) => { if (!p) return; change.current?.({latitude:p.lat(),longitude:p.lng(),formatted_address:current.current.formatted_address}); };
        marker.current.addListener('dragend',(e:any)=>update(e.latLng));
        map.current.addListener('click',(e:any)=>{if(e.latLng){marker.current.setPosition(e.latLng);update(e.latLng);}});
      }
    }).catch(()=>setFailed(true));
    return ()=>{cancelled=true; marker.current?.setMap(null);};
  },[active,editable]);
  useEffect(()=>{if(value.latitude != null && value.longitude != null && map.current){const p={lat:value.latitude,lng:value.longitude};marker.current?.setPosition(p);marker.current?.setVisible(true);map.current.panTo(p);}},[value.latitude,value.longitude]);
  async function search() {
    if(address.trim().length<3) return;
    setSearching(true); setResults([]);
    try {
      const {data,error}=await supabase.functions.invoke('property-location',{body:{action:'search',query:address.trim()}});
      if(error){let details=error.message; if('context' in error && error.context instanceof Response) details=await error.context.text(); throw new Error(details);}
      if(data.error) throw new Error(data.error);
      setResults(data.places || []);
      if(!data.places?.length) toast.info('لا توجد نتائج لهذا العنوان');
    } catch(e:any){toast.error(e.message || 'تعذر البحث؛ أدخل الإحداثيات أو استخدم رابط خرائط Google');} finally{setSearching(false);}
  }
  return <section className="space-y-4 border-t py-6"><h2 className="flex items-center gap-2 text-lg font-bold"><MapPin className="h-5 w-5 text-primary"/>الموقع</h2>
    {editable && <><div className="flex gap-2"><Input aria-label="البحث عن عنوان" placeholder="ابحث عن موقع أو عنوان" value={address} onChange={e=>setAddress(e.target.value)}/><Button type="button" variant="outline" size="icon" aria-label="البحث عن الموقع" disabled={searching} onClick={search}>{searching?<Loader2 className="animate-spin"/>:<Search/>}</Button></div>
      {results.map(p=><Button key={p.id} type="button" variant="outline" className="h-auto w-full whitespace-normal text-right" onClick={()=>{onChange?.({latitude:p.location.latitude,longitude:p.location.longitude,formatted_address:p.formattedAddress || p.displayName?.text || address});setResults([]);setActive(true);}}>{p.formattedAddress || p.displayName?.text}</Button>)}
      <div className="grid grid-cols-2 gap-3"><div><label className="text-sm">خط العرض</label><Input aria-label="خط العرض" type="number" step="any" min="-90" max="90" value={lat} onChange={e=>setLat(e.target.value)}/></div><div><label className="text-sm">خط الطول</label><Input aria-label="خط الطول" type="number" step="any" min="-180" max="180" value={lng} onChange={e=>setLng(e.target.value)}/></div></div>
      <Button type="button" variant="outline" onClick={()=>{const latitude=Number(lat),longitude=Number(lng);if(!lat || !lng || !Number.isFinite(latitude)||!Number.isFinite(longitude)||Math.abs(latitude)>90||Math.abs(longitude)>180)return toast.error('أدخل إحداثيات صحيحة');onChange?.({latitude,longitude,formatted_address:value.formatted_address || location});}}>حفظ الإحداثيات</Button>
    </>}
    <p className="text-sm text-muted-foreground">{value.formatted_address || location}</p>
    {!active && <Button type="button" variant="secondary" className="h-12 w-full" onClick={()=>setActive(true)}><MapPin/>عرض الخريطة التفاعلية</Button>}
    {active && !failed && <div ref={el} className="h-72 w-full overflow-hidden rounded-2xl border"/>}
    {failed && <p className="text-sm text-muted-foreground">الخريطة غير متاحة الآن؛ يمكنك فتح الموقع في خرائط Google.</p>}
    <Button asChild variant="outline" className="min-h-11"><a href={mapsLink(value.latitude,value.longitude,value.formatted_address || location)} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4"/>افتح في خرائط Google</a></Button>
  </section>;
}
