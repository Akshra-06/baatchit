const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://vifmpywgilbmximlonii.supabase.co';
const SUPABASE_KEY = 'sb_publishable_jm242S47ixZQ35ZQGTfVQQ_pn7S1htS';

async function diagnose() {
  console.log('--- 1. Querying with Anon client ---');
  const anon = createClient(SUPABASE_URL, SUPABASE_KEY);

  // Check what happens if anon queries profiles
  const { data: anonProfiles, error: anonErr } = await anon.from('profiles').select('*');
  console.log('Anon query profiles count:', anonProfiles ? anonProfiles.length : 0, 'Error:', anonErr);

  console.log('\n--- 2. Registering / Logging in as an authenticated user ---');
  const timestamp = Date.now();
  const testEmail = `diag_user_${timestamp}@baatchit.test`;
  const password = `DiagPass#${timestamp}`;

  const { data: signUpData, error: signUpErr } = await anon.auth.signUp({
    email: testEmail,
    password: password,
    options: {
      data: { display_name: 'Diagnostic Tester', preferred_language: 'hi' }
    }
  });

  if (signUpErr) {
    console.error('Sign up error:', signUpErr);
    return;
  }

  const userId = signUpData.user.id;
  console.log('Authenticated as:', userId, testEmail);

  const authClient = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  await authClient.auth.setSession({
    access_token: signUpData.session.access_token,
    refresh_token: signUpData.session.refresh_token
  });

  console.log('\n--- 3. Querying profiles as authenticated user ---');
  const { data: profiles, error: profErr } = await authClient
    .from('profiles')
    .select('*');
  
  if (profErr) {
    console.error('Error fetching profiles:', profErr);
  } else {
    console.log(`Fetched ${profiles.length} profiles from database:`);
    profiles.forEach(p => {
      console.log(`  - [${p.id}] ${p.display_name} | lang: ${p.preferred_language} | region: ${p.region || p.state || 'N/A'} | onboarded: ${p.is_onboarded}`);
    });
  }

  console.log('\n--- 4. Querying user_languages as authenticated user ---');
  const { data: languages, error: langErr } = await authClient
    .from('user_languages')
    .select('*');
  if (langErr) {
    console.error('Error fetching user_languages:', langErr);
  } else {
    console.log(`Fetched ${languages.length} user_languages:`);
    languages.forEach(l => {
      console.log(`  - user: ${l.user_id} | lang: ${l.language} (${l.proficiency}) preferred: ${l.is_preferred}`);
    });
  }

  console.log('\n--- 5. Querying user_interests as authenticated user ---');
  const { data: interests, error: intErr } = await authClient
    .from('user_interests')
    .select('*');
  if (intErr) {
    console.error('Error fetching user_interests:', intErr);
  } else {
    console.log(`Fetched ${interests.length} user_interests:`);
    interests.forEach(i => {
      console.log(`  - user: ${i.user_id} | interest: ${i.interest}`);
    });
  }

  console.log('\n--- 6. Querying join profiles with languages and interests ---');
  const { data: joined, error: joinErr } = await authClient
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
  if (joinErr) {
    console.error('Error in joined query:', joinErr);
  } else {
    console.log(`Successfully joined ${joined.length} profiles with user_languages and user_interests`);
    console.log('Sample joined record:', JSON.stringify(joined[0], null, 2));
  }
}

diagnose().catch(console.error);
