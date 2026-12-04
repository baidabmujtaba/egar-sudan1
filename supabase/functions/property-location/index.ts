import { createClient } from 'npm:@supabase/supabase-js@2';
import { z } from 'npm:zod@3';
import { corsHeaders } from 'npm:@supabase/supabase-js@2/cors';
Deno.serve(async req => {
  const json=(body:unknown,status=200)=>new Response(JSON.stringify(body),{status,headers:{...corsHeaders,'Content-Type':'application/json'}});
  if(req.method==='OPTIONS')return new Response('ok',{headers:corsHeaders});
  if(req.method!=='POST')return json({error:'Method not allowed'},405);
  try {
    const auth=req.headers.get('Authorization');
    if(!auth?.startsWith('Bearer '))return json({error:'Sign in required'},401);
    const client=createClient(Deno.env.get('SUPABASE_URL') || '',Deno.env.get('SUPABASE_ANON_KEY') || '');
    const {data,error}=await client.auth.getUser(auth.slice(7));
    if(error || !data.user)return json({error:'Sign in required'},401);
    const parsed=z.object({action:z.literal('search'),query:z.string().trim().min(3).max(200)}).safeParse(await req.json());
    if(!parsed.success)return json({error:parsed.error.flatten().fieldErrors},400);
    const body=parsed.data;
    const key=Deno.env.get('GOOGLE_MAPS_API_KEY'),lovable=Deno.env.get('LOVABLE_API_KEY');
    if(!key || !lovable)return json({error:'Google Maps is not configured'},503);
    const response=await fetch('https://connector-gateway.lovable.dev/google_maps/places/v1/places:searchText',{
      method:'POST',headers:{Authorization:`Bearer ${lovable}`,'X-Connection-Api-Key':key,'Content-Type':'application/json','X-Goog-FieldMask':'places.id,places.displayName,places.formattedAddress,places.location'},
      body:JSON.stringify({textQuery:body.query.trim(),pageSize:5,languageCode:'ar',locationBias:{circle:{center:{latitude:15.5,longitude:32.56},radius:50000}}}),
    });
    if(!response.ok){const details=await response.text();console.error(`Maps [${response.status}]: ${details}`);
      if(response.status===403){let reason='';try{reason=JSON.parse(details)?.error?.details?.find((d:any)=>d.reason)?.reason || '';}catch{}
        return json({error:reason==='API_KEY_HTTP_REFERRER_BLOCKED'?'Google Maps server key is referrer-restricted. Set its restrictions to None or IP addresses in Google Cloud Console.':reason==='API_KEY_SERVICE_BLOCKED'?'Google Maps server key must allow Places API (New) in Google Cloud Console.':'Google Maps request denied. Check the server key restrictions.',status:403,details},403);
      }
      return json({error:'Google Maps request failed',status:response.status,details},response.status);
    }
    return json(await response.json());
  }catch(e){return json({error:e instanceof Error?e.message:'Unable to search'},400);}
});
