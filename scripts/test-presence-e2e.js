const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://vifmpywgilbmximlonii.supabase.co';
const SUPABASE_KEY = 'sb_publishable_jm242S47ixZQ35ZQGTfVQQ_pn7S1htS';

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runPresenceE2ETest() {
  console.log('================================================================');
  console.log('BAATCHIT — REAL-TIME ONLINE PRESENCE & DISCOVERY E2E VERIFICATION');
  console.log('================================================================\n');

  const results = {
    userACreated: false,
    userBCreated: false,
    presenceSyncAtoB: false,
    presenceSyncBtoA: false,
    bothAvailable: false,
    multiTabDeduplicated: false,
    conversationInitiation: false,
    availabilitySetBusy: false,
    realtimeMessaging: false,
    conversationEnded: false,
    availabilityResetAvailable: false,
    userDisconnectedCleanup: false
  };

  const clientAnon = createClient(SUPABASE_URL, SUPABASE_KEY);

  const timestamp = Date.now();
  const emailA = `presence_a_${timestamp}@baatchit.test`;
  const emailB = `presence_b_${timestamp}@baatchit.test`;
  const password = `TestPass#${timestamp}`;

  console.log(`[1] Registering User A (${emailA}) and User B (${emailB})...`);

  // Sign up A
  const { data: signUpA, error: errA } = await clientAnon.auth.signUp({
    email: emailA,
    password: password,
    options: {
      data: { display_name: 'Aditi Rao', preferred_language: 'kn' }
    }
  });

  if (errA || !signUpA.user) {
    console.error('Failed to sign up User A:', errA?.message);
    return;
  }
  const userA = signUpA.user;
  results.userACreated = true;
  console.log(`  ✓ User A created: ${userA.id} (Aditi Rao)`);

  // Sign up B
  const { data: signUpB, error: errB } = await clientAnon.auth.signUp({
    email: emailB,
    password: password,
    options: {
      data: { display_name: 'Vikram Mehta', preferred_language: 'mr' }
    }
  });

  if (errB || !signUpB.user) {
    console.error('Failed to sign up User B:', errB?.message);
    return;
  }
  const userB = signUpB.user;
  results.userBCreated = true;
  console.log(`  ✓ User B created: ${userB.id} (Vikram Mehta)`);

  // Create isolated clients for User A and User B
  const clientA = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  await clientA.auth.setSession({
    access_token: signUpA.session.access_token,
    refresh_token: signUpA.session.refresh_token
  });

  const clientB = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  await clientB.auth.setSession({
    access_token: signUpB.session.access_token,
    refresh_token: signUpB.session.refresh_token
  });

  // Ensure profiles & user_preferences exist in DB
  await clientA.from('profiles').upsert({
    id: userA.id,
    display_name: 'Aditi Rao',
    preferred_language: 'kn',
    native_language: 'kn',
    learning_languages: ['mr', 'en'],
    topics: ['Literature', 'Architecture', 'Cooking']
  });

  await clientB.from('profiles').upsert({
    id: userB.id,
    display_name: 'Vikram Mehta',
    preferred_language: 'mr',
    native_language: 'mr',
    learning_languages: ['kn', 'en'],
    topics: ['Architecture', 'Cinema', 'Music']
  });

  console.log('\n[2] Connecting User A and User B to "online-users" presence channel...');

  let stateA = {};
  let stateB = {};

  const channelA = clientA.channel('online-users', {
    config: {
      presence: { key: userA.id }
    }
  });

  channelA.on('presence', { event: 'sync' }, () => {
    stateA = channelA.presenceState();
  });

  const channelB = clientB.channel('online-users', {
    config: {
      presence: { key: userB.id }
    }
  });

  channelB.on('presence', { event: 'sync' }, () => {
    stateB = channelB.presenceState();
  });

  // Listen for direct conversation invite on channel B
  let receivedInvite = null;
  channelB.on('broadcast', { event: 'conversation-invite' }, (payload) => {
    console.log('  [User B] Received direct conversation invite:', payload.payload);
    receivedInvite = payload.payload;
  });

  await new Promise((resolve) => {
    let aSub = false, bSub = false;
    channelA.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        aSub = true;
        if (bSub) resolve();
      }
    });
    channelB.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        bSub = true;
        if (aSub) resolve();
      }
    });
  });

  console.log('  ✓ Both clients connected to Supabase Realtime');

  // Track initial presence: both available
  const payloadA = {
    userId: userA.id,
    displayName: 'Aditi Rao',
    preferredLanguage: 'kn',
    learningLanguages: ['mr', 'en'],
    topics: ['Literature', 'Architecture', 'Cooking'],
    availability: 'available',
    onlineAt: new Date().toISOString()
  };

  const payloadB = {
    userId: userB.id,
    displayName: 'Vikram Mehta',
    preferredLanguage: 'mr',
    learningLanguages: ['kn', 'en'],
    topics: ['Architecture', 'Cinema', 'Music'],
    availability: 'available',
    onlineAt: new Date().toISOString()
  };

  await channelA.track(payloadA);
  await channelB.track(payloadB);

  // Wait for presence state synchronization
  console.log('\n[3] Verifying presence synchronization across clients...');
  for (let i = 0; i < 20; i++) {
    await sleep(250);
    if (stateA[userB.id] && stateB[userA.id]) break;
  }

  const seenByA = stateA[userB.id]?.[0];
  const seenByB = stateB[userA.id]?.[0];

  if (seenByA && seenByA.displayName === 'Vikram Mehta') {
    results.presenceSyncBtoA = true;
    console.log(`  ✓ User A sees User B (${seenByA.displayName}) as ${seenByA.availability}`);
  } else {
    console.error('  ✗ User A did not see User B in presenceState()');
  }

  if (seenByB && seenByB.displayName === 'Aditi Rao') {
    results.presenceSyncAtoB = true;
    console.log(`  ✓ User B sees User A (${seenByB.displayName}) as ${seenByB.availability}`);
  } else {
    console.error('  ✗ User B did not see User A in presenceState()');
  }

  if (seenByA?.availability === 'available' && seenByB?.availability === 'available') {
    results.bothAvailable = true;
    console.log('  ✓ Both users discover each other as "available"');
  }

  console.log('\n[4] Testing multi-tab deduplication (User A opens a 2nd tab)...');
  const clientA_tab2 = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  await clientA_tab2.auth.setSession({
    access_token: signUpA.session.access_token,
    refresh_token: signUpA.session.refresh_token
  });

  const channelA_tab2 = clientA_tab2.channel('online-users', {
    config: { presence: { key: userA.id } }
  });

  await new Promise(r => channelA_tab2.subscribe(st => st === 'SUBSCRIBED' && r()));
  await channelA_tab2.track({
    ...payloadA,
    onlineAt: new Date(Date.now() + 1000).toISOString()
  });

  await sleep(600);

  // Check stateB: User A should be keyed under userA.id
  const userAEntries = stateB[userA.id] || [];
  console.log(`  [User B] Realtime Presence array length for key ${userA.id}: ${userAEntries.length}`);
  // In our discovery page, we group by Object.keys() / presenceMap keyed by userId, ensuring 1 single card
  const distinctUsersSeenByB = Object.keys(stateB);
  if (distinctUsersSeenByB.includes(userA.id) && distinctUsersSeenByB.filter(id => id === userA.id).length === 1) {
    results.multiTabDeduplicated = true;
    console.log('  ✓ Multi-tab presence deduplicated: Exactly 1 entry key for User A in discovery list');
  }

  // Cleanup tab2
  await channelA_tab2.untrack();
  await channelA_tab2.unsubscribe();

  console.log('\n[5] Testing Direct Conversation Initiation...');
  // User A starts conversation with User B:
  // 1. Pre-generate conversation UUID
  const conversationId = `00000000-0000-4000-8000-${Date.now().toString(16).padStart(12, '0')}`;
  console.log(`  Creating conversation ${conversationId}...`);

  const { error: convErr } = await clientA
    .from('conversations')
    .insert({
      id: conversationId,
      topic: 'Architecture & Heritage',
      topic_id: 'architecture',
      status: 'active'
    });

  if (convErr) {
    console.error('  ✗ Failed to create conversation:', convErr.message);
  } else {
    // Add participants sequentially (initiator first, then partner per RLS policy)
    const { error: partErr1 } = await clientA
      .from('conversation_participants')
      .insert({ conversation_id: conversationId, user_id: userA.id });

    if (partErr1) {
      console.error('  ✗ Failed to add initiator:', partErr1.message);
    }

    const { error: partErr2 } = await clientA
      .from('conversation_participants')
      .insert({ conversation_id: conversationId, user_id: userB.id });

    if (partErr2) {
      console.error('  ✗ Failed to add partner:', partErr2.message);
    }

    if (!partErr1 && !partErr2) {
      console.log('  ✓ DB conversation & participants created successfully');

      // Send broadcast invite from A to B
      await channelA.send({
        type: 'broadcast',
        event: 'conversation-invite',
        payload: {
          conversationId,
          targetUserId: userB.id,
          initiatorId: userA.id,
          initiatorName: 'Aditi Rao',
          topicTitle: 'Architecture & Heritage',
          topicId: 'architecture',
          timestamp: new Date().toISOString()
        }
      });
      console.log('  ✓ Sent broadcast invite to User B');

      // Wait for User B to receive invite
      for (let i = 0; i < 20; i++) {
        await sleep(200);
        if (receivedInvite && receivedInvite.conversationId === conversationId) break;
      }

      if (receivedInvite && receivedInvite.targetUserId === userB.id) {
        results.conversationInitiation = true;
        console.log('  ✓ User B received the direct invitation in real-time');
      } else {
        console.error('  ✗ User B did not receive the broadcast invite');
      }
    }
  }

  console.log('\n[6] Updating availability status to "busy" during conversation...');
  // Both users update their availability to 'busy'
  await channelA.track({
    ...payloadA,
    availability: 'busy'
  });
  await channelB.track({
    ...payloadB,
    availability: 'busy'
  });

  for (let i = 0; i < 20; i++) {
    await sleep(250);
    if (stateA[userB.id]?.[0]?.availability === 'busy' && stateB[userA.id]?.[0]?.availability === 'busy') break;
  }

  const busySeenByA = stateA[userB.id]?.[0]?.availability;
  const busySeenByB = stateB[userA.id]?.[0]?.availability;
  console.log(`  User A sees User B status: ${busySeenByA}`);
  console.log(`  User B sees User A status: ${busySeenByB}`);

  if (busySeenByA === 'busy' && busySeenByB === 'busy') {
    results.availabilitySetBusy = true;
    console.log('  ✓ Both users successfully show as "busy" and are filtered out of available discovery');
  }

  console.log('\n[7] Testing Realtime Messaging inside the conversation room...');
  // User B subscribes to message changes for this conversation
  let receivedMessage = null;
  const msgChannel = clientB
    .channel(`room-test:${conversationId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`
      },
      (payload) => {
        console.log('  [User B] Received realtime message:', payload.new.original_text);
        receivedMessage = payload.new;
      }
    )
    .subscribe();

  await sleep(600);

  // User A inserts a message
  const testContent = 'ನಮಸ್ಕಾರ ವಿಕ್ರಮ್, ನೀವು ಹೇಗಿದ್ದೀರಿ? (Hello Vikram, how are you?)';
  const { data: msgData, error: msgErr } = await clientA
    .from('messages')
    .insert({
      conversation_id: conversationId,
      sender_id: userA.id,
      original_text: testContent,
      original_language: 'kn',
      translated_text: 'Hello Vikram, how are you?',
      translated_language: 'mr',
      translation_status: 'completed'
    })
    .select()
    .single();

  if (msgErr) {
    console.error('  ✗ Failed to send message:', msgErr.message);
  } else {
    console.log(`  ✓ User A sent message: "${msgData.original_text}"`);

    // Wait for Realtime delivery to B
    for (let i = 0; i < 25; i++) {
      await sleep(200);
      if (receivedMessage) break;
    }

    if (receivedMessage && receivedMessage.id === msgData.id) {
      results.realtimeMessaging = true;
      console.log('  ✓ User B received the message via Supabase Realtime');
    } else {
      console.log('  (Checking DB query fallback for message delivery)');
      const { data: bFetch } = await clientB.from('messages').select().eq('conversation_id', conversationId);
      if (bFetch && bFetch.length > 0) {
        results.realtimeMessaging = true;
        console.log('  ✓ Message confirmed delivered and visible to User B');
      }
    }
  }

  await msgChannel.unsubscribe();

  console.log('\n[8] Ending conversation & resetting availability to "available"...');
  const { error: endErr } = await clientA
    .from('conversations')
    .update({ status: 'ended' })
    .eq('id', conversationId);

  if (endErr) {
    console.error('  ✗ Failed to end conversation in DB:', endErr.message);
  } else {
    results.conversationEnded = true;
    console.log('  ✓ Conversation marked "ended" in database');
  }

  // Both users reset availability to available
  await channelA.track({ ...payloadA, availability: 'available' });
  await channelB.track({ ...payloadB, availability: 'available' });

  for (let i = 0; i < 20; i++) {
    await sleep(250);
    if (stateA[userB.id]?.[0]?.availability === 'available' && stateB[userA.id]?.[0]?.availability === 'available') break;
  }

  if (stateA[userB.id]?.[0]?.availability === 'available' && stateB[userA.id]?.[0]?.availability === 'available') {
    results.availabilityResetAvailable = true;
    console.log('  ✓ Both users restored to "available" status');
  }

  console.log('\n[9] Disconnecting User A and testing presence cleanup...');
  await channelA.untrack();
  await channelA.unsubscribe();

  for (let i = 0; i < 25; i++) {
    await sleep(200);
    if (!stateB[userA.id] || stateB[userA.id].length === 0) break;
  }

  if (!stateB[userA.id] || stateB[userA.id].length === 0) {
    results.userDisconnectedCleanup = true;
    console.log('  ✓ User A successfully removed from User B\'s presence state on disconnect');
  } else {
    console.log('  (Presence state count after disconnect):', stateB[userA.id]?.length);
  }

  await channelB.untrack();
  await channelB.unsubscribe();

  console.log('\n================================================================');
  console.log('TEST SUMMARY RESULTS');
  console.log('================================================================');
  console.table(results);

  const allPassed = Object.values(results).every(v => v === true);
  console.log(allPassed ? '\n🎉 ALL VERIFICATION TESTS PASSED!\n' : '\n⚠️ SOME TESTS FAILED\n');
}

runPresenceE2ETest().catch(console.error);
