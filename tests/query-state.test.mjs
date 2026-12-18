import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

const source = readFileSync('public/research/state.js', 'utf8');
const fields = {
  region: ['us', 'nyc'],
  year: ['all', '2021', '2022', '2023', '2024', '2025'],
  relation: ['all', 'stranger', 'other', 'unknown'],
  metric: ['count', 'ratio', 'multiple'],
  suspect: ['black', 'white', 'hispanic', 'asian', 'native'],
  victim: ['black', 'white', 'hispanic', 'asian', 'native', 'unknown'],
  lang: ['en', 'zh'],
};
const defaults = {
  region: 'us',
  year: 'all',
  relation: 'all',
  metric: 'multiple',
  suspect: 'black',
  victim: 'asian',
  lang: 'en',
};

function fixture(address = 'https://tianliao.me/research/homicide/') {
  const listeners = {};
  const env = {
    URL,
    URLSearchParams,
    location: new URL(address),
    history: {
      state: null,
      pushState(state, _title, url) {
        this.state = state;
        env.location = new URL(url, env.location);
      },
      replaceState(state, _title, url) {
        this.state = state;
        env.location = new URL(url, env.location);
      },
    },
    addEventListener: (name, fn) => (listeners[name] = fn),
    removeEventListener: (name) => delete listeners[name],
  };
  env.window = env;
  runInNewContext(source, env);
  return {
    env,
    state: env.tlQueryState.create({ fields, defaults }),
    dispatch: (name) => listeners[name]?.(),
  };
}

test('share-state defaults, validates, serializes and supports history restoration', () => {
  const { env, state, dispatch } = fixture(
    'https://tianliao.me/research/homicide/?utm_source=test',
  );
  assert.deepEqual(JSON.parse(JSON.stringify(state.read().state)), defaults);
  assert.equal(state.read().invalid, false);

  const shared = {
    ...defaults,
    region: 'nyc',
    year: '2024',
    relation: 'stranger',
    metric: 'ratio',
    suspect: 'black',
    victim: 'asian',
    lang: 'zh',
  };
  assert.equal(
    state.shareURL(shared),
    'https://tianliao.me/research/homicide/?region=nyc&year=2024&relation=stranger&metric=ratio&suspect=black&victim=asian&lang=zh',
  );
  assert.equal(state.write(shared), true);
  assert.equal(env.location.searchParams.get('utm_source'), 'test');
  assert.equal(env.location.searchParams.get('lang'), 'zh');
  assert.equal(state.write(shared), false);

  let restored;
  state.listen((result) => (restored = result));
  env.location = new URL(state.shareURL({ ...shared, year: '2023' }));
  dispatch('popstate');
  assert.equal(restored.state.year, '2023');
  assert.equal(restored.invalid, false);
});

test('invalid and duplicate values safely fall back and replace the URL', () => {
  const { env, state, dispatch } = fixture(
    'https://tianliao.me/research/homicide/?region=elsewhere&year=3000&metric=ratio&metric=count&suspect=unknown&victim=black&lang=zh',
  );
  const parsed = state.read();
  assert.equal(parsed.invalid, true);
  assert.deepEqual(JSON.parse(JSON.stringify(parsed.state)), {
    ...defaults,
    metric: 'multiple',
    victim: 'black',
    lang: 'zh',
  });

  let restored;
  state.listen((result) => (restored = result));
  dispatch('popstate');
  assert.equal(restored.invalid, true);
  assert.equal(env.location.searchParams.get('region'), 'us');
  assert.equal(env.location.searchParams.get('year'), 'all');
  assert.deepEqual(env.location.searchParams.getAll('metric'), ['multiple']);
  assert.equal(env.location.searchParams.get('suspect'), 'black');
  assert.equal(env.location.searchParams.get('lang'), 'zh');
});
