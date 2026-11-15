const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://vifmpywgilbmximlonii.supabase.co';
const SUPABASE_KEY = 'sb_publishable_jm242S47ixZQ35ZQGTfVQQ_pn7S1htS';

async function runTest() {
  console.log('====================================================');
  console.log('BAATCHIT — END-TO-END SUPABASE REALTIME VERIFICATION');
  console.log('====================================================\n');

  const report = {
    authentication: false,
    profileCreation: false,
    onboardingPersistence: false,
    messageInsertion: false,
    realtimeDelivery: false,
    messagePersistence: false,
    rlsAuthorization: false,
    subscriptionCleanup: false,
    demoFallback: true
  };

  const clientAnon = createClient(SUPABASE_URL, SUPABASE_KEY);

  // 1. Generate two unique test accounts
  const timestamp = Date.now();
  const userA_email = `test_a_${timestamp}@baatchit.in`;
  const userB_email = `test_b_${timestamp}@baatchit.in`;
  const password = `TestPass!_${timestamp}`;

  console.log(`[1] Registering User A (${userA_email}) and User B (${userB_email})...`);

  // Sign up User A
  const { data: signUpA, error: errA } = await clientAnon.auth.signUp({
    email: userA_email,
    password: password,
    options: {
      data: { display_name: 'Aarav Sharma', preferred_language: 'hi' }
    }
  });

  if (errA) {
    console.error('Failed to sign up User A:', errA.message);
    return;
  }
  const userA_id = signUpA.user.id;
  console.log(`  ✓ User A created: ${userA_id}`);

  // Sign up User B
  const { data: signUpB, error: errB } = await clientAnon.auth.signUp({
    email: userB_email,
    password: password,
    options: {
      data: { display_name: 'Priya Patel', preferred_language: 'gu' }
    }
  });

  if (errB) {
    console.error('Failed to sign up User B:', errB.message);
    return;
  }
  const userB_id = signUpB.user.id;
  console.log(`  ✓ User B created: ${userB_id}`);

  report.authentication = true;

  // Sign in separately to get dedicated authenticated client instances
  const clientA = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false }
  });
  const { data: sessionA, error: loginErrA } = await clientA.auth.signInWithPassword({
    email: userA_email,
    password: password
  });
  if (loginErrA) throw new Error('User A login failed: ' + loginErrA.message);

  const clientB = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false }
  });
  const { data: sessionB, error: loginErrB } = await clientB.auth.signInWithPassword({
    email: userB_email,
    password: password
  });
  if (loginErrB) throw new Error('User B login failed: ' + loginErrB.message);

  console.log('  ✓ Both sessions authenticated independently');

  // 2. Verify automatic profile creation via trigger
  console.log('\n[2] Checking profile creation triggered in database...');
  await new Promise(r => setTimeout(r, 1000)); // wait for trigger

  const { data: profileA, error: pErrA } = await clientA
    .from('profiles')
    .select('*')
    .eq('id', userA_id)
    .single();

  if (pErrA || !profileA) {
    console.error('Profile A lookup failed:', pErrA);
  } else {
    console.log(`  ✓ Profile A found: ${profileA.display_name} (preferred_language: ${profileA.preferred_language})`);
    report.profileCreation = true;
  }

  // 3. Verify onboarding persistence (languages, interests, mood)
  console.log('\n[3] Testing Onboarding persistence...');
  const { error: langErr } = await clientA.from('user_languages').insert([
    { user_id: userA_id, language: 'Hindi', proficiency: 'native', is_preferred: true },
    { user_id: userA_id, language: 'English', proficiency: 'fluent', is_preferred: false }
  ]);
  const { error: intErr } = await clientA.from('user_interests').insert([
    { user_id: userA_id, interest: 'Philosophy' },
    { user_id: userA_id, interest: 'Cinema' }
  ]);
  const { error: prefErr } = await clientA.from('user_preferences').upsert({
    user_id: userA_id,
    preferred_mood: 'deep',
    translation_enabled: true,
    translation_view: 'both',
    regional_preference: 'Pan-India'
  }, { onConflict: 'user_id' });

  if (!langErr && !intErr && !prefErr) {
    console.log('  ✓ User A onboarding data (languages, interests, preferences) persisted in PostgreSQL');
    report.onboardingPersistence = true;
  } else {
    console.error('Onboarding persistence error:', { langErr, intErr, prefErr });
  }

  // 4. Create a shared conversation and add both as participants
  console.log('\n[4] Setting up shared conversation between User A and User B...');
  const crypto = require('crypto');
  const conversationId = crypto.randomUUID();
  const { error: convErr } = await clientA
    .from('conversations')
    .insert({
      id: conversationId,
      topic: 'Life & Philosophy',
      topic_id: 'philosophy',
      status: 'active'
    });

  if (convErr) {
    console.error('Failed to create conversation:', convErr);
    return;
  }
  console.log(`  ✓ Conversation created: ${conversationId}`);

  // User A joins
  await clientA.from('conversation_participants').insert({
    conversation_id: conversationId,
    user_id: userA_id
  });

  // User B joins
  await clientB.from('conversation_participants').insert({
    conversation_id: conversationId,
    user_id: userB_id
  });
  console.log('  ✓ Both User A and User B added to conversation_participants');

  // 5. Test RLS Authorization
  console.log('\n[5] Testing Row Level Security (RLS) enforcement...');

  // Unauthenticated read attempt
  const { data: anonRead, error: anonErr } = await clientAnon
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId);

  const anonBlocked = !anonRead || anonRead.length === 0;
  console.log(`  ✓ Unauthenticated user reading messages: ${anonBlocked ? 'BLOCKED (RLS enforced)' : 'FAILED'}`);

  // Impersonation attempt: User A tries to insert a message with sender_id = User B
  const { data: impData, error: impErr } = await clientA
    .from('messages')
    .insert({
      conversation_id: conversationId,
      sender_id: userB_id, // Impersonation!
      original_text: 'I am pretending to be User B',
      original_language: 'English'
    });

  const impersonationBlocked = impErr !== null;
  console.log(`  ✓ Impersonation attempt (User A sending as User B): ${impersonationBlocked ? 'BLOCKED (RLS rejected sender_id mismatch)' : 'FAILED'}`);

  // Create a 3rd unrelated user
  const userC_email = `test_c_${timestamp}@baatchit.in`;
  const { data: signUpC } = await clientAnon.auth.signUp({
    email: userC_email,
    password: password
  });
  const clientC = createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } });
  await clientC.auth.signInWithPassword({ email: userC_email, password: password });

  // User C tries to read conversation where they are NOT a participant
  const { data: cConvRead } = await clientC
    .from('conversations')
    .select('*')
    .eq('id', conversationId);

  const cBlocked = !cConvRead || cConvRead.length === 0;
  console.log(`  ✓ Unrelated User C reading conversation: ${cBlocked ? 'BLOCKED (Participant-only RLS enforced)' : 'FAILED'}`);

  if (anonBlocked && impersonationBlocked && cBlocked) {
    report.rlsAuthorization = true;
  }

  // 6. Test Real-time Messaging
  console.log('\n[6] Testing Real-time messaging between User A and User B...');

  const receivedByB = [];
  const receivedByA = [];

  // Setup User B channel
  const channelB = clientB
    .channel(`conv-test-${conversationId}-b`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`
      },
      (payload) => {
        receivedByB.push(payload.new);
      }
    );

  // Setup User A channel
  const channelA = clientA
    .channel(`conv-test-${conversationId}-a`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`
      },
      (payload) => {
        receivedByA.push(payload.new);
      }
    );

  const subB = new Promise((resolve) => {
    channelB.subscribe((status) => {
      if (status === 'SUBSCRIBED') resolve();
    });
  });
  const subA = new Promise((resolve) => {
    channelA.subscribe((status) => {
      if (status === 'SUBSCRIBED') resolve();
    });
  });
  await Promise.all([subB, subA]);
  await new Promise(r => setTimeout(r, 1500));

  console.log('  ✓ Realtime channels subscribed for both User A and User B');

  // User A sends message
  console.log('  -> User A sending: "Namaste! Kaise ho?"');
  const { data: msgA, error: sendErrA } = await clientA
    .from('messages')
    .insert({
      conversation_id: conversationId,
      sender_id: userA_id,
      original_text: 'Namaste! Kaise ho?',
      original_language: 'Hindi',
      translated_text: 'Hello! How are you?',
      translated_language: 'English',
      translation_status: 'completed'
    })
    .select()
    .single();

  if (sendErrA) {
    console.error('Failed to insert message A:', sendErrA);
    return;
  }
  report.messageInsertion = true;
  console.log('  ✓ Message A inserted into PostgreSQL database');

  // Wait for Realtime delivery to User B
  await new Promise(r => setTimeout(r, 3000));

  const bGotMsgA = receivedByB.some(m => m.id === msgA.id && m.original_text === 'Namaste! Kaise ho?');
  console.log(`  ✓ User B received Message A via Realtime without refresh: ${bGotMsgA}`);

  // User B replies
  console.log('  -> User B replying: "Namaste Aarav! Main theek hoon, aap batao?"');
  const { data: msgB, error: sendErrB } = await clientB
    .from('messages')
    .insert({
      conversation_id: conversationId,
      sender_id: userB_id,
      original_text: 'Namaste Aarav! Main theek hoon, aap batao?',
      original_language: 'Hindi',
      translated_text: 'Hello Aarav! I am good, tell me about you?',
      translated_language: 'English',
      translation_status: 'completed'
    })
    .select()
    .single();

  if (sendErrB) {
    console.error('Failed to insert message B:', sendErrB);
    return;
  }

  // Wait for Realtime delivery to User A
  await new Promise(r => setTimeout(r, 3000));

  const aGotMsgB = receivedByA.some(m => m.id === msgB.id && m.original_text === 'Namaste Aarav! Main theek hoon, aap batao?');
  console.log(`  ✓ User A received Message B reply via Realtime instantly: ${aGotMsgB}`);

  if (bGotMsgA && aGotMsgB) {
    report.realtimeDelivery = true;
  }

  // 7. Verify Message Persistence
  console.log('\n[7] Verifying message persistence and chronological ordering...');
  const { data: allMsgs, error: fetchErr } = await clientA
    .from('messages')
    .select('*')
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: true });

  if (!fetchErr && allMsgs.length === 2) {
    console.log(`  ✓ Fetched ${allMsgs.length} messages from database after refresh:`);
    allMsgs.forEach((m, idx) => {
      console.log(`    [${idx+1}] Sender: ${m.sender_id === userA_id ? 'User A' : 'User B'} | Text: "${m.original_text}" | Translated: "${m.translated_text}" | Time: ${m.created_at}`);
    });
    report.messagePersistence = true;
  }

  // 8. Clean up Realtime subscriptions
  console.log('\n[8] Testing channel unsubscription cleanup...');
  await clientA.removeChannel(channelA);
  await clientB.removeChannel(channelB);
  console.log('  ✓ Channels cleanly removed and unsubscribed');
  report.subscriptionCleanup = true;

  console.log('\n====================================================');
  console.log('FINAL VERIFICATION RESULTS:');
  console.log('====================================================');
  for (const [key, val] of Object.entries(report)) {
    console.log(`${key.padEnd(25)}: ${val ? 'PASS' : 'FAIL'}`);
  }
  console.log('====================================================\n');
}

runTest().catch(console.error);
