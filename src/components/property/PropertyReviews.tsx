import { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { Star, UserRound, Pencil, Trash2, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { toast } from 'sonner';
const categories=[['rating','التجربة العامة'],['cleanliness_rating','النظافة'],['location_rating','الموقع'],['accuracy_rating','دقة الإعلان'],['communication_rating','التواصل مع المالك']] as const;
const initial={rating:5,cleanliness_rating:5,location_rating:5,accuracy_rating:5,communication_rating:5,comment:''};
export default function PropertyReviews({propertyId,ownerId}: {propertyId:string;ownerId:string}) {
  const {user,profile}=useAuth();
  const qc=useQueryClient();
  const [form,setForm]=useState(initial);
  const [editing,setEditing]=useState<string|null>(null);
  const [saving,setSaving]=useState(false);
  const [expanded,setExpanded]=useState(false);
  const {data:reviews=[]}=useQuery({queryKey:['reviews',propertyId],queryFn:async()=>{const {data,error}=await supabase.rpc('get_property_reviews',{_property_id:propertyId});if(error)throw error;return data || [];}});
  const {data:summary}=useQuery({queryKey:['rating-summary',propertyId],queryFn:async()=>{const {data,error}=await supabase.rpc('get_property_rating_summary',{_property_id:propertyId}).maybeSingle();if(error)throw error;return data;}});
  const {data:confirmation}=useQuery({queryKey:['rental-confirmation',propertyId,user?.id],enabled:!!user,queryFn:async()=>{const {data,error}=await supabase.from('rental_confirmations').select('id,status').eq('property_id',propertyId).eq('tenant_id',user?.id || '').maybeSingle();if(error)throw error;return data;}});
  const mine=reviews.find(r=>r.reviewer_id===user?.id);
  const refresh=()=>{qc.invalidateQueries({queryKey:['reviews',propertyId]});qc.invalidateQueries({queryKey:['rating-summary',propertyId]});qc.invalidateQueries({queryKey:['owner-public',ownerId]});};
  async function requestConfirmation(){if(!user)return;setSaving(true);const {error}=await supabase.from('rental_confirmations').insert({property_id:propertyId,tenant_id:user.id,owner_id:ownerId});setSaving(false);if(error)return toast.error(error.message);toast.success('تم إرسال طلب تأكيد الإيجار للمالك');qc.invalidateQueries({queryKey:['rental-confirmation',propertyId,user.id]});}
  async function submit(e:React.FormEvent){e.preventDefault();if(!user)return;setSaving(true);const values={...form,comment:form.comment.trim(),property_id:propertyId,reviewer_id:user.id};const {error}=editing?await supabase.from('property_reviews').update(values).eq('id',editing):await supabase.from('property_reviews').insert(values);setSaving(false);if(error)return toast.error(error.message);setEditing(null);setForm(initial);refresh();toast.success('تم حفظ التقييم');}
  async function remove(id:string){if(!window.confirm('حذف هذا التقييم؟'))return;const {error}=await supabase.from('property_reviews').delete().eq('id',id);if(error)return toast.error(error.message);refresh();}
  return <section className="space-y-5 border-t py-7"><div className="flex items-center gap-2"><Star className="h-5 w-5 text-primary"/><h2 className="text-xl font-bold">التقييمات</h2>{Number(summary?.review_count)>0 && <span className="text-sm text-muted-foreground">{Number(summary?.average_rating).toFixed(2)} · {summary?.review_count} تقييمات</span>}</div>
    {Number(summary?.review_count)>0 && <div className="grid grid-cols-2 gap-3 text-sm text-muted-foreground">{[['cleanliness','النظافة'],['location','الموقع'],['accuracy','دقة الإعلان'],['communication','التواصل']].map(([key,label])=><p key={key} className="flex justify-between gap-2"><span>{label}</span><strong>{Number(summary?.[key as keyof typeof summary]).toFixed(1)}</strong></p>)}</div>}
    {!reviews.length && <p className="text-sm text-muted-foreground">لا توجد تقييمات بعد</p>}
    <div className="grid gap-5 sm:grid-cols-2">{(expanded?reviews:reviews.slice(0,4)).map(r=><article key={r.id} className="border-b pb-4"><div className="flex items-center gap-3">{r.reviewer_image?<img src={r.reviewer_image} alt="" className="h-10 w-10 rounded-full object-cover"/>:<UserRound className="h-10 w-10 rounded-full bg-muted p-2"/>}<div><h3 className="font-bold">{r.reviewer_name}</h3><p className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString('ar',{year:'numeric',month:'long',day:'numeric'})}</p></div></div><p className="my-2 flex items-center gap-1 text-sm"><Star className="h-4 w-4 text-primary"/>{r.rating} / 5</p><p className="whitespace-pre-line break-words text-sm leading-7">{r.comment}</p>{r.reviewer_id===user?.id && <div className="mt-2 flex gap-2"><Button variant="ghost" size="icon" aria-label="تعديل التقييم" onClick={()=>{setEditing(r.id);setForm({rating:r.rating,cleanliness_rating:r.cleanliness_rating,location_rating:r.location_rating,accuracy_rating:r.accuracy_rating,communication_rating:r.communication_rating,comment:r.comment || ''});}}><Pencil className="h-4 w-4"/></Button><Button variant="ghost" size="icon" aria-label="حذف التقييم" onClick={()=>remove(r.id)}><Trash2 className="h-4 w-4"/></Button></div>}</article>)}</div>
    {reviews.length>4 && <Button variant="outline" onClick={()=>setExpanded(!expanded)}>{expanded?'عرض أقل':`عرض التقييمات (${reviews.length})`}</Button>}
    {!user?<Button asChild variant="outline"><Link to="/login" state={{from:`/property/${propertyId}`}}>سجّل الدخول لإضافة تقييم</Link></Button>:user.id!==ownerId && profile?.role==='tenant' && (!mine || editing) && <>
      {confirmation?.status==='confirmed' || editing?<form onSubmit={submit} className="space-y-4 rounded-xl border p-4"><h3 className="font-bold">{editing?'تعديل تقييمك':'قيّم تجربتك'}</h3><div className="grid grid-cols-2 gap-3">{categories.map(([key,label])=><div key={key}><label className="mb-1 block text-sm">{label}</label><Select value={String(form[key])} onValueChange={v=>setForm({...form,[key]:Number(v)})}><SelectTrigger aria-label={label}><SelectValue/></SelectTrigger><SelectContent>{[1,2,3,4,5].map(n=><SelectItem value={String(n)} key={n}>{n} / 5</SelectItem>)}</SelectContent></Select></div>)}</div><Textarea aria-label="تعليق التقييم" maxLength={2000} value={form.comment} onChange={e=>setForm({...form,comment:e.target.value})}/><div className="flex gap-2"><Button type="submit" disabled={saving}>حفظ التقييم</Button>{editing&&<Button variant="outline" type="button" onClick={()=>setEditing(null)}>إلغاء</Button>}</div></form>:confirmation?<p className="flex items-center gap-2 text-sm text-muted-foreground"><CheckCircle2 className="h-4 w-4"/>{confirmation.status==='pending'?'طلب تأكيد الإيجار قيد المراجعة لدى المالك':'لم يتم تأكيد الإيجار؛ تواصل مع المالك'}</p>:<Button variant="outline" disabled={saving} onClick={requestConfirmation}>استأجرت هذا العقار — طلب تأكيد الإيجار</Button>}
    </>}
  </section>;
}
