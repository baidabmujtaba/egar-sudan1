import { useQuery } from '@tanstack/react-query';
import { ShieldCheck, UserRound, Star, Home, CalendarDays, MessageCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
export default function OwnerProfile({ownerId,contact,onContact}: {ownerId:string;contact:string;onContact?:()=>void}) {
  const {data:owner,isLoading}=useQuery({queryKey:['owner-public',ownerId],queryFn:async()=>{const {data,error}=await supabase.rpc('get_owner_public_profile',{_user_id:ownerId}).maybeSingle();if(error)throw error;return data;}});
  if(isLoading)return <div className="h-40 animate-pulse rounded-2xl bg-muted"/>;
  if(!owner)return null;
  return <section className="border-t py-7"><h2 className="mb-5 text-xl font-bold">تعرّف على المالك</h2><div className="flex flex-wrap items-center gap-6 rounded-2xl border bg-card p-6">
    <div className="flex min-w-0 flex-1 items-center gap-4"><div className="relative shrink-0">{owner.profile_image?<img src={owner.profile_image} alt={owner.full_name} className="h-20 w-20 rounded-full object-cover"/>:<div className="grid h-20 w-20 place-items-center rounded-full bg-primary/10 text-primary"><UserRound className="h-9 w-9"/></div>}{owner.verified && <ShieldCheck className="absolute -bottom-1 -left-1 h-7 w-7 rounded-full bg-background text-primary"/>}</div><div className="min-w-0"><h3 className="break-words text-xl font-extrabold">{owner.full_name}</h3>{owner.verified && <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-primary"><ShieldCheck className="h-4 w-4"/>مالك موثّق</p>}</div></div>
    <div className="space-y-2 text-sm"><p className="flex items-center gap-2"><Home className="h-4 w-4"/>{owner.listings_count} عقارات منشورة</p>{owner.average_rating != null && <p className="flex items-center gap-2"><Star className="h-4 w-4 text-primary"/>{Number(owner.average_rating).toFixed(2)} · {owner.reviews_count} تقييمات</p>}<p className="flex items-center gap-2"><CalendarDays className="h-4 w-4"/>عضو منذ {new Date(owner.member_since).toLocaleDateString('ar',{year:'numeric',month:'long'})}</p></div>
    {owner.bio && <div className="w-full border-t pt-4"><h3 className="mb-2 font-bold">عن المالك</h3><p className="whitespace-pre-line text-sm leading-7 text-muted-foreground">{owner.bio}</p></div>}
    {contact && <Button asChild className="min-h-11 rounded-full"><a href={contact} target="_blank" rel="noopener noreferrer" onClick={onContact}><MessageCircle/>تواصل مع المالك</a></Button>}
  </div></section>;
}
