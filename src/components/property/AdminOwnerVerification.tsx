import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
export default function AdminOwnerVerification({users}:{users:{user_id:string;full_name:string}[]}){
 const qc=useQueryClient();const {data:profiles=[]}=useQuery({queryKey:['admin-owner-profiles'],queryFn:async()=>{const {data,error}=await supabase.from('owner_profiles').select('user_id,verified');if(error)throw error;return data || [];}});
 async function toggle(user_id:string,verified:boolean){const {error}=await supabase.from('owner_profiles').upsert({user_id,verified},{onConflict:'user_id'});if(error)return toast.error(error.message);qc.invalidateQueries({queryKey:['admin-owner-profiles']});qc.invalidateQueries({queryKey:['owner-public',user_id]});toast.success('تم تحديث توثيق المالك');}
 return <section className="space-y-3"><h2 className="text-xl font-bold">توثيق المعلنين</h2>{users.map(u=>{const verified=profiles.find(p=>p.user_id===u.user_id)?.verified || false;return <div key={u.user_id} className="flex items-center justify-between gap-3 rounded-lg border p-3"><p className="flex items-center gap-2">{verified&&<ShieldCheck className="h-5 w-5 text-primary"/>}{u.full_name}</p><Button variant="outline" onClick={()=>toggle(u.user_id,!verified)}>{verified?'إلغاء التوثيق':'توثيق المالك'}</Button></div>;})}</section>;
}
