import { useEffect, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { UserRound, Camera, Save } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { toast } from 'sonner';
export default function OwnerProfileEditor(){
  const {user}=useAuth();const qc=useQueryClient();const [bio,setBio]=useState('');const [image,setImage]=useState('');const [busy,setBusy]=useState(false);
  const {data}=useQuery({queryKey:['own-owner-profile',user?.id],enabled:!!user,queryFn:async()=>{const {data,error}=await supabase.from('owner_profiles').select('bio,profile_image').eq('user_id',user?.id || '').maybeSingle();if(error)throw error;return data;}});
  useEffect(()=>{setBio(data?.bio || '');setImage(data?.profile_image || '');},[data]);
  async function upload(file?:File){if(!file || !user)return;if(!file.type.startsWith('image/') || file.size>5*1024*1024)return toast.error('اختر صورة أقل من 5 ميجا');setBusy(true);try{const path=`${user.id}/profile-${crypto.randomUUID()}.${file.name.split('.').pop()}`;const {error}=await supabase.storage.from('property-images').upload(path,file);if(error)throw error;setImage(supabase.storage.from('property-images').getPublicUrl(path).data.publicUrl);}catch(e:any){toast.error(e.message);}finally{setBusy(false);}}
  async function save(){if(!user)return;setBusy(true);const {error}=await supabase.from('owner_profiles').upsert({user_id:user.id,bio:bio.trim(),profile_image:image || null},{onConflict:'user_id'});setBusy(false);if(error)return toast.error(error.message);qc.invalidateQueries({queryKey:['own-owner-profile',user.id]});qc.invalidateQueries({queryKey:['owner-public',user.id]});toast.success('تم حفظ الملف الشخصي');}
  return <section className="space-y-4 border-y py-6"><h2 className="text-xl font-bold">ملفي كمعلن</h2><div className="flex items-center gap-4">{image?<img src={image} alt="صورتي" className="h-20 w-20 rounded-full object-cover"/>:<UserRound className="h-20 w-20 rounded-full bg-muted p-5"/>}<label className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-4 text-sm"><Camera className="h-4 w-4"/>تغيير الصورة<input disabled={busy} type="file" accept="image/*" className="hidden" onChange={e=>upload(e.target.files?.[0])}/></label></div><label className="block text-sm" htmlFor="owner-bio">نبذة عني</label><Textarea id="owner-bio" maxLength={2000} rows={3} value={bio} onChange={e=>setBio(e.target.value)}/><Button disabled={busy} onClick={save}><Save className="h-4 w-4"/>حفظ الملف</Button></section>;
}
