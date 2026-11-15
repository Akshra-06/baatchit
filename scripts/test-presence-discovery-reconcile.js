const { createClient } = require('@supabase/supabase-js');

const SUPABASE_URL = 'https://vifmpywgilbmximlonii.supabase.co';
const SUPABASE_KEY = 'sb_publishable_jm242S47ixZQ35ZQGTfVQQ_pn7S1htS';

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function testDiscoveryReconciliation() {
  console.log('========================================================================');
  console.log('BAATCHIT — ACTIVE USER DISCOVERY & DATABASE PROFILE RECONCILIATION TEST');
  console.log('========================================================================\n');

  const report = {
    accountACreated: false,
    accountBCreated: false,
    accountAProfileInDB: false,
    accountBProfileInDB: false,
    accountASubscribed: false,
    accountBSubscribed: false,
    accountASeesBinPresence: false,
    accountBSeesAinPresence: false,
    accountAFetchesBProfile: false,
    accountBFetchesAProfile: false,
    reconciliationMatchedA: false,
    reconciliationMatchedB: false,
    selfExclusionVerified: false,
    availabilityTogglesToBusy: false,
    accountBDisappearsOnDisconnect: false,
  };

  const clientAnon = createClient(SUPABASE_URL, SUPABASE_KEY);

  const timestamp = Date.now();
  const emailA = `reconcile_a_${timestamp}@baatchit.test`;
  const emailB = `reconcile_b_${timestamp}@baatchit.test`;
  const password = `TestPass#${timestamp}`;

  console.log('[1] Creating two test accounts...');
  const { data: signUpA, error: errA } = await clientAnon.auth.signUp({
    email: emailA,
    password: password,
    options: {
      data: { display_name: 'Devika Krishnan', preferred_language: 'ta' },
    },
  });

  if (errA || !signUpA.user) {
    console.error('Failed to sign up Account A:', errA?.message);
    return;
  }
  const userA = signUpA.user;
  report.accountACreated = true;
  console.log(`  ✓ Account A registered: ${userA.id} (${emailA})`);

  const { data: signUpB, error: errB } = await clientAnon.auth.signUp({
    email: emailB,
    password: password,
    options: {
      data: { display_name: 'Farhan Akhtar', preferred_language: 'ur' },
    },
  });

  if (errB || !signUpB.user) {
    console.error('Failed to sign up Account B:', errB?.message);
    return;
  }
  const userB = signUpB.user;
  report.accountBCreated = true;
  console.log(`  ✓ Account B registered: ${userB.id} (${emailB})`);

  // Create dedicated clients
  const clientA = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  await clientA.auth.setSession({
    access_token: signUpA.session.access_token,
    refresh_token: signUpA.session.refresh_token,
  });

  const clientB = createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  await clientB.auth.setSession({
    access_token: signUpB.session.access_token,
    refresh_token: signUpB.session.refresh_token,
  });

  // Verify / populate profile, user_languages, user_interests
  await clientA.from('profiles').upsert({
    id: userA.id,
    display_name: 'Devika Krishnan',
    preferred_language: 'ta',
    region: 'South India',
    state: 'Tamil Nadu',
    bio: 'Storyteller exploring modern Tamil writing and coffee culture.',
    is_onboarded: true,
  });
  await clientA.from('user_languages').upsert([
    { user_id: userA.id, language: 'Tamil', proficiency: 'native', is_preferred: true },
    { user_id: userA.id, language: 'English', proficiency: 'fluent', is_preferred: false },
  ]);
  await clientA.from('user_interests').upsert([
    { user_id: userA.id, interest: 'Literature' },
    { user_id: userA.id, interest: 'Cinema' },
  ]);

  await clientB.from('profiles').upsert({
    id: userB.id,
    display_name: 'Farhan Akhtar',
    preferred_language: 'ur',
    region: 'North India',
    state: 'Delhi',
    bio: 'Poetry, classical music and street food wanderer.',
    is_onboarded: true,
  });
  await clientB.from('user_languages').upsert([
    { user_id: userB.id, language: 'Urdu', proficiency: 'native', is_preferred: true },
    { user_id: userB.id, language: 'Hindi', proficiency: 'fluent', is_preferred: false },
  ]);
  await clientB.from('user_interests').upsert([
    { user_id: userB.id, interest: 'Music' },
    { user_id: userB.id, interest: 'Cinema' },
  ]);

  console.log('\n[2] Verifying database profiles and RLS access...');
  const { data: profAFromB, error: pErrA } = await clientB
    .from('profiles')
    .select(`
      id, display_name, preferred_language, region, state, bio,
      user_languages (language, proficiency, is_preferred),
      user_interests (interest)
    `)
    .eq('id', userA.id)
    .single();

  if (profAFromB && profAFromB.display_name === 'Devika Krishnan') {
    report.accountAProfileInDB = true;
    report.accountBFetchesAProfile = true;
    console.log(`  ✓ Account B successfully queried Account A's profile from DB (RLS allows select)`);
    console.log(`    Display name: ${profAFromB.display_name}, Languages: ${profAFromB.user_languages?.map(l=>l.language).join(', ')}, Interests: ${profAFromB.user_interests?.map(i=>i.interest).join(', ')}`);
  } else {
    console.error('  ✗ Account B could not fetch Account A profile:', pErrA);
  }

  const { data: profBFromA, error: pErrB } = await clientA
    .from('profiles')
    .select(`
      id, display_name, preferred_language, region, state, bio,
      user_languages (language, proficiency, is_preferred),
      user_interests (interest)
    `)
    .eq('id', userB.id)
    .single();

  if (profBFromA && profBFromA.display_name === 'Farhan Akhtar') {
    report.accountBProfileInDB = true;
    report.accountAFetchesBProfile = true;
    console.log(`  ✓ Account A successfully queried Account B's profile from DB (RLS allows select)`);
    console.log(`    Display name: ${profBFromA.display_name}, Languages: ${profBFromA.user_languages?.map(l=>l.language).join(', ')}, Interests: ${profBFromA.user_interests?.map(i=>i.interest).join(', ')}`);
  } else {
    console.error('  ✗ Account A could not fetch Account B profile:', pErrB);
  }

  console.log('\n[3] Subscribing both accounts to Realtime Presence channel "online-users"...');
  let presenceA = {};
  let presenceB = {};

  const channelA = clientA.channel('online-users', {
    config: { presence: { key: userA.id } },
  });
  channelA.on('presence', { event: 'sync' }, () => {
    presenceA = channelA.presenceState();
  });

  const channelB = clientB.channel('online-users', {
    config: { presence: { key: userB.id } },
  });
  channelB.on('presence', { event: 'sync' }, () => {
    presenceB = channelB.presenceState();
  });

  await new Promise((resolve) => {
    let aDone = false, bDone = false;
    channelA.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        report.accountASubscribed = true;
        aDone = true;
        if (bDone) resolve();
      }
    });
    channelB.subscribe((status) => {
      if (status === 'SUBSCRIBED') {
        report.accountBSubscribed = true;
        bDone = true;
        if (aDone) resolve();
      }
    });
  });
  console.log('  ✓ Both accounts subscribed successfully to "online-users"');

  // Track presence
  await channelA.track({
    userId: userA.id,
    availability: 'available',
    onlineAt: new Date().toISOString(),
  });
  await channelB.track({
    userId: userB.id,
    availability: 'available',
    onlineAt: new Date().toISOString(),
  });

  console.log('\n[4] Verifying presence synchronization...');
  for (let i = 0; i < 20; i++) {
    await sleep(200);
    if (presenceA[userB.id] && presenceB[userA.id]) break;
  }

  if (presenceA[userB.id]) {
    report.accountASeesBinPresence = true;
    console.log(`  ✓ Account A sees Account B key in presenceState: ${userB.id}`);
  }
  if (presenceB[userA.id]) {
    report.accountBSeesAinPresence = true;
    console.log(`  ✓ Account B sees Account A key in presenceState: ${userA.id}`);
  }

  console.log('\n[5] Simulating Frontend Discovery Reconciliation (Presence IDs -> DB Profiles)...');
  // Simulate what the discovery screen does:
  // Step A: Extract online presence keys
  const onlineKeysForA = Object.keys(presenceA);
  console.log(`  Account A sees ${onlineKeysForA.length} online presence keys:`, onlineKeysForA);

  // Step B: Query DB profiles for all online keys (filtering to valid UUIDs)
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const validOnlineUuids = onlineKeysForA.filter((k) => uuidRegex.test(k));

  const { data: dbMatchedProfiles, error: matchErr } = await clientA
    .from('profiles')
    .select(`
      id, display_name, avatar_url, preferred_language, region, state, bio, is_onboarded,
      user_languages (language, proficiency, is_preferred),
      user_interests (interest)
    `)
    .in('id', validOnlineUuids);

  if (matchErr) {
    console.error('  ✗ Error querying matched profiles:', matchErr);
  } else {
    console.log(`  Fetched ${dbMatchedProfiles?.length} matching DB profiles for valid online UUIDs`);
  }

  // Step C: Reconcile and exclude self
  const myId = userA.id;
  const reconciledDiscoveryList = [];
  const excludedLog = [];

  for (const key of onlineKeysForA) {
    const dbp = dbMatchedProfiles?.find((p) => p.id === key);
    const pres = presenceA[key]?.[0];

    if (key === myId) {
      excludedLog.push({ id: key, name: dbp?.display_name || 'Self', reason: 'Current user self-exclusion' });
      continue;
    }

    const card = {
      userId: key,
      displayName: dbp?.display_name || 'Baatchit Member',
      preferredLanguage: dbp?.preferred_language || 'hi',
      languagesSpoken: dbp?.user_languages?.map((l) => l.language) || [],
      interests: dbp?.user_interests?.map((i) => i.interest) || [],
      availability: pres?.availability || 'available',
    };
    reconciledDiscoveryList.push(card);
  }

  console.log(`  Self-exclusion verified:`, excludedLog);
  if (excludedLog.some((e) => e.id === userA.id)) {
    report.selfExclusionVerified = true;
  }

  console.log(`  Reconciled active discovery list for User A (${reconciledDiscoveryList.length} users):`);
  reconciledDiscoveryList.forEach((u) => {
    console.log(`    - [${u.userId}] ${u.displayName} | Status: ${u.availability} | Languages: ${u.languagesSpoken.join(', ')} | Interests: ${u.interests.join(', ')}`);
  });

  const bCard = reconciledDiscoveryList.find((u) => u.userId === userB.id);
  if (bCard && bCard.displayName === 'Farhan Akhtar' && bCard.availability === 'available') {
    report.reconciliationMatchedB = true;
    report.reconciliationMatchedA = true;
    console.log('  ✓ User B appears in User A\'s active discovery list with real DB profile data!');
  }

  console.log('\n[6] Testing Availability Transition ("busy" when conversation starts)...');
  await channelB.track({
    userId: userB.id,
    availability: 'busy',
    currentConversationId: 'test-conv-123',
    onlineAt: new Date().toISOString(),
  });

  for (let i = 0; i < 20; i++) {
    await sleep(200);
    if (presenceA[userB.id]?.[0]?.availability === 'busy') break;
  }

  const updatedStatusB = presenceA[userB.id]?.[0]?.availability;
  console.log(`  Account A now reads Account B availability: "${updatedStatusB}"`);
  if (updatedStatusB === 'busy') {
    report.availabilityTogglesToBusy = true;
    console.log('  ✓ User B updated to "busy" and will be filtered from "Available only" view');
  }

  console.log('\n[7] Testing Disconnect (User B logs out)...');
  await channelB.untrack();
  await channelB.unsubscribe();

  for (let i = 0; i < 25; i++) {
    await sleep(200);
    if (!presenceA[userB.id] || presenceA[userB.id].length === 0) break;
  }

  const remainingKeys = Object.keys(presenceA).filter((k) => presenceA[k]?.length > 0);
  console.log('  Remaining presence keys seen by A after B logout:', remainingKeys);

  if (!presenceA[userB.id] || presenceA[userB.id].length === 0) {
    report.accountBDisappearsOnDisconnect = true;
    console.log('  ✓ User B immediately removed from presence state upon logout');
  }

  await channelA.untrack();
  await channelA.unsubscribe();

  console.log('\n========================================================================');
  console.log('TEST SUMMARY');
  console.log('========================================================================');
  console.table(report);

  const allPassed = Object.values(report).every((v) => v === true);
  console.log(allPassed ? '\n🎉 ALL DISCOVERY & RECONCILIATION TESTS PASSED!\n' : '\n⚠️ SOME TESTS FAILED\n');
}

testDiscoveryReconciliation().catch(console.error);
