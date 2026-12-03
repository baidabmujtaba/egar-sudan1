import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Check, X, Clock3 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
export default function RentalConfirmations({admin=false}:{admin?:boolean}){
 const {user}=useAuth();const qc=useQueryClient();
 const {data:items=[]}=useQuery({queryKey:['rental-confirmations',user?.id,admin],enabled:!!user,queryFn:async()=>{
 let q=supabase.from('rental_confirmations').select('id,status,tenant_id,created_at,properties(title)').order('created_at',{ascending:false});if(!admin)q=q.eq('owner_id',user?.id || '');const {data,error}=await q;if(error)throw error;
 const ids=[...new Set((data || []).map(r=>r.tenant_id))];const {data:names}=await supabase.rpc('get_advertisers',{_user_ids:ids});return (data || []).map(r=>({...r,tenant_name:names?.find(n=>n.user_id===r.tenant_id)?.full_name || 'مستأجر'}));}});
 async function decide(id:string,status:string){const {error}=await supabase.from('rental_confirmations').update({status}).eq('id',id);if(error)return toast.error(error.message);qc.invalidateQueries({queryKey:['rental-confirmations']});qc.invalidateQueries({queryKey:['rental-confirmation']});toast.success('تم تحديث طلب الإيجار');}
 return <section className="space-y-4 py-6"><h2 className="text-xl font-bold">تأكيد معاملات الإيجار</h2>{!items.length?<p className="text-sm text-muted-foreground">لا توجد طلبات تأكيد</p>:items.map(r=><article key={r.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4"><div><h3 className="font-bold">{r.properties?.title}</h3><p className="text-sm text-muted-foreground">{r.tenant_name} · {new Date(r.created_at).toLocaleDateString('ar')}</p></div>{r.status==='pending'?<div className="flex gap-2"><Button variant="outline" onClick={()=>decide(r.id,'confirmed')}><Check className="h-4 w-4"/>تأكيد الإيجار</Button><Button variant="ghost" onClick={()=>decide(r.id,'rejected')}><X className="h-4 w-4"/>رفض</Button></div>:<p className="flex items-center gap-1 text-sm"><Clock3 className="h-4 w-4"/>{r.status==='confirmed'?'إيجار مؤكد':'مرفوض'}</p>}</article>)}</section>;
}
