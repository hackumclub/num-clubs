/* eslint-disable @typescript-eslint/no-require-imports -- Node CommonJS test harness loads isolated TypeScript modules. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
function load(relative, mocks = {}) {
  const code = ts.transpileModule(fs.readFileSync(path.join(root, relative), 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText;
  const mod = { exports: {} };
  new Function('require', 'module', 'exports', code)((name) => {
    if (Object.hasOwn(mocks, name)) return mocks[name];
    if (name === 'server-only') return {};
    if (name.startsWith('@/')) return load(`src/${name.slice(2)}.ts`, mocks);
    return require(name);
  }, mod, mod.exports);
  return mod.exports;
}
const valid = {
  name: ' Test Student ', code: ' 24B1000 ', email: 'test@example.com',
  password: 'Testing123!', confirmPassword: 'Testing123!', role: 'student',
};
const { signupSchema } = load('src/lib/validations/signup.ts');
const studentAccess = { systemRole: 'student', clubs: [] };
function action(response, access = studentAccess) {
  const calls = [];
  const supabase = { auth: { signUp: async (value) => { calls.push(value); return response; } } };
  const exports = load('src/lib/actions/auth.ts', {
    'next/cache': { revalidatePath() {} },
    'next/headers': { headers: async () => new Headers({ origin: 'http://localhost:3000' }) },
    '@/lib/supabase/server': { createClient: async () => supabase },
    '@/lib/auth/site-url': { getAuthSiteUrl: () => 'http://localhost:3000' },
    '@/lib/auth/access': { getUserAccess: async () => {
      if (access instanceof Error) throw access;
      return access;
    } },
  });
  return { ...exports, calls };
}
test('signup validates name, student code, email and matching strong passwords', () => {
  assert.equal(signupSchema.parse(valid).name, 'Test Student');
  assert.equal(signupSchema.parse(valid).code, '24B1000');
  for (const patch of [{ name: ' ' }, { code: '' }, { email: 'bad' }, { password: '123', confirmPassword: '123' }, { confirmPassword: 'different' }]) {
    assert.equal(signupSchema.safeParse({ ...valid, ...patch }).success, false);
  }
});
test('signup cannot request administrator roles or forward arbitrary metadata', async () => {
  const a = action({ data: { user: {}, session: null }, error: null });
  for (const role of ['club_admin', 'super_admin', 'admin']) {
    assert.equal((await a.signupAction({ ...valid, role })).success, false);
  }
  assert.equal(a.calls.length, 0);
  await a.signupAction({ ...valid, app_metadata: { role: 'super_admin' } });
  assert.deepEqual(a.calls[0].options.data, { full_name: 'Test Student', student_code: '24B1000' });
  assert.equal(a.calls[0].options.emailRedirectTo, 'http://localhost:3000/auth/confirm');
  assert.equal('confirmPassword' in a.calls[0], false);
});
test('confirmation required does not publish an unverified or obfuscated user', async () => {
  const a = action({ data: { user: { id: 'unverified' }, session: null }, error: null });
  const result = await a.signupAction(valid);
  assert.equal(result.status, 'confirmation_required');
  assert.equal('user' in result, false);
});
test('confirmation disabled returns a signed-in account with database access', async () => {
  const user = { id: 'new-user' };
  const result = await action({ data: { user, session: {} }, error: null }).signupAction(valid);
  assert.equal(result.status, 'signed_in');
  assert.deepEqual(result.access, studentAccess);
});
test('provider failure never reports registration success', async () => {
  const result = await action({ data: {}, error: { code: 'over_email_send_rate_limit' } }).signupAction(valid);
  assert.equal(result.success, false);
  assert.match(result.error, /хязгаарт/);
});
test('account created but access query failed returns a recovery state', async () => {
  const result = await action({ data: { user: { id: 'new-user' }, session: {} }, error: null }, new Error('db')).signupAction(valid);
  assert.equal(result.status, 'sign_in_required');
  assert.equal('access' in result, false);
});
test('missing system assignment defaults to student; query errors do not', async () => {
  const { getUserAccess } = load('src/lib/auth/access.ts', {
    'next/navigation': {}, '@/lib/supabase/server': {},
  });
  function client(roleResult) {
    return { from(table) {
      const result = table === 'user_roles' ? roleResult : { data: [], error: null };
      return { select() { return this; }, eq() { return this; }, maybeSingle: async () => result,
        then(resolve, reject) { return Promise.resolve(result).then(resolve, reject); } };
    } };
  }
  assert.deepEqual(await getUserAccess(client({ data: null, error: null }), 'u'), studentAccess);
  await assert.rejects(getUserAccess(client({ data: null, error: new Error('denied') }), 'u'));
  await assert.rejects(getUserAccess(client({ data: { role: 'unknown' }, error: null }), 'u'));
});
function confirmation(supabase) {
  return load('src/app/auth/confirm/route.ts', {
    'next/server': { NextResponse: { redirect: (url) => ({ url: url.toString(), headers: new Headers() }) } },
    '@/lib/supabase/server': { createClient: async () => supabase },
  }).GET;
}
function req(query) {
  const url = new URL(`http://localhost:3000/auth/confirm${query}`);
  url.clone = () => new URL(url);
  return { nextUrl: url };
}
test('token-hash confirmation fixes redirect to profile, strips secrets and ignores next URL', async () => {
  const calls = [];
  const handler = confirmation({ auth: { verifyOtp: async (value) => {
    calls.push(value); return { data: { session: {} }, error: null };
  } } });
  const result = await handler(req('?token_hash=secret&type=email&next=https://evil.example'));
  assert.equal(result.url, 'http://localhost:3000/profile');
  assert.equal(result.headers.get('Cache-Control'), 'no-store');
  assert.deepEqual(calls[0], { token_hash: 'secret', type: 'email' });
});
test('PKCE confirmation exchanges the code', async () => {
  const handler = confirmation({ auth: { exchangeCodeForSession: async (code) => {
    assert.equal(code, 'test-code'); return { data: { session: {} }, error: null };
  } } });
  assert.equal((await handler(req('?code=test-code'))).url, 'http://localhost:3000/profile');
});
test('invalid, expired or recovery links never redirect to profile', async () => {
  const handler = confirmation({ auth: { verifyOtp: async () => ({ data: { session: null }, error: {} }) } });
  for (const query of ['', '?token_hash=secret&type=email', '?token_hash=secret&type=recovery']) {
    assert.equal((await handler(req(query))).url, 'http://localhost:3000/sign-in?confirmation=error');
  }
});
test('sign-in still rejects club mode without permission and accepts assigned club access', async () => {
  let signOutCount = 0;
  let access = studentAccess;
  const { loginAction } = load('src/lib/actions/auth.ts', {
    'next/cache': { revalidatePath() {} }, 'next/headers': {},
    '@/lib/auth/site-url': {},
    '@/lib/supabase/server': { createClient: async () => ({ auth: {
      signInWithPassword: async () => ({ data: { user: { id: 'existing' } }, error: null }),
      signOut: async () => { signOutCount++; return { error: null }; },
    } }) },
    '@/lib/auth/access': { getUserAccess: async () => access },
  });
  assert.equal((await loginAction({ email: valid.email, password: valid.password, role: 'student' })).success, true);
  assert.equal((await loginAction({ email: valid.email, password: valid.password, role: 'club_admin' })).success, false);
  assert.equal(signOutCount, 1);
  access = { systemRole: 'student', clubs: [{ clubId: 'club', role: 'editor', permissions: ['club.access'] }] };
  assert.equal((await loginAction({ email: valid.email, password: valid.password, role: 'club_admin' })).success, true);
});

test('session refresh keeps cache protection across multiple cookie writes', async () => {
  const { NextRequest } = require('next/server');
  const { updateSession } = load('src/lib/supabase/proxy.ts', {
    '@supabase/ssr': {
      createServerClient: (_url, _key, { cookies }) => ({
        auth: {
          async getClaims() {
            cookies.setAll([{ name: 'session', value: 'fresh', options: { httpOnly: true } }], {
              'Cache-Control': 'private, no-store', Expires: '0', Pragma: 'no-cache',
            });
            cookies.setAll([{ name: 'other', value: 'updated', options: {} }], {});
          },
        },
      }),
    },
  });
  const response = await updateSession(new NextRequest('https://example.test/'));
  assert.equal(response.headers.get('cache-control'), 'private, no-store');
  assert.equal(response.headers.get('expires'), '0');
  assert.equal(response.headers.get('pragma'), 'no-cache');
  assert.equal(response.cookies.get('session').httpOnly, true);
  assert.equal(response.cookies.get('other').value, 'updated');
  assert.match(response.headers.get('x-middleware-request-cookie'), /session=fresh/);
});
