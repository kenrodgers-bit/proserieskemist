import { serve } from 'https://deno.land/std@0.238.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.28.1';

const supabaseUrl = Deno.env.get('SUPABASE_URL');
const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase service role credentials');
}

const supabase = createClient(supabaseUrl, supabaseKey);

serve(async (req) => {
  try {
    const { email, full_name, role, password } = await req.json();

    if (!email || !full_name || !role || !password) {
      return new Response(JSON.stringify({ error: 'Missing required fields.' }), { status: 400 });
    }

    const { data: userData, error: userError } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { full_name, role }
    });

    if (userError) {
      return new Response(JSON.stringify({ error: userError.message }), { status: 500 });
    }

    const userId = userData.user?.id;
    if (!userId) {
      return new Response(JSON.stringify({ error: 'Failed to create auth user.' }), { status: 500 });
    }

    const { error: profileError } = await supabase.from('profiles').insert({
      id: userId,
      email,
      full_name,
      role,
      active: true
    });

    if (profileError) {
      return new Response(JSON.stringify({ error: profileError.message }), { status: 500 });
    }

    return new Response(JSON.stringify({ success: true, user_id: userId }), { status: 200 });
  } catch (error) {
    return new Response(JSON.stringify({ error: (error as Error).message }), { status: 500 });
  }
});
