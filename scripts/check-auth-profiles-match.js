const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://vifmpywgilbmximlonii.supabase.co';
const SUPABASE_KEY = 'sb_publishable_jm242S47ixZQ35ZQGTfVQQ_pn7S1htS';

async function check() {
  const anon = createClient(SUPABASE_URL, SUPABASE_KEY);

  // Sign in as one of the existing users
  // Let's use test_c_1794128101512 or create a test session
  const timestamp = Date.now();
  const testEmail = `inspector_${timestamp}@baatchit.test`;
  const password = `TestPass#${timestamp}`;

  const { data: signUpData, error: signUpErr } = await anon.auth.signUp({
    email: testEmail,
    password: password,
    options: {
      data: { display_name: 'Inspector User', preferred_language: 'en' }
    }
  });

  if (signUpErr) {
    console.error('SignUp error:', signUpErr);
    return;
  }

  const client = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  await client.auth.setSession({
    access_token: signUpData.session.access_token,
    refresh_token: signUpData.session.refresh_token
  });

  // Query profiles
  const { data: profiles, error: pErr } = await client
    .from('profiles')
    .select(`
      id,
      display_name,
      avatar_url,
      preferred_language,
      region,
      state,
      bio,
      is_onboarded,
      user_languages (language, proficiency, is_preferred),
      user_interests (interest)
    `);

  console.log('Query result:');
  console.log('  Count:', profiles?.length);
  console.log('  Error:', pErr);
  console.log('  First 3 profiles:', JSON.stringify(profiles?.slice(0, 3), null, 2));
}

check().catch(console.error);
