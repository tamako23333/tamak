// Cloudflare Pages advanced mode worker.
// /api/records POST: insert a measurement row into D1 (binding DB).
// /api/records GET:  return all rows as JSON (for the page's cloud CSV export).
// All other paths are served from the Pages static assets binding.

const JSON_HEADERS = {
  'content-type': 'application/json; charset=utf-8',
  'cache-control': 'no-store',
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function authorized(request, env) {
  const expected = env.WRITE_KEY || '';
  const got = request.headers.get('x-write-key') || '';
  return expected.length > 0 && got === expected;
}

function num(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

function text(v, max = 500) {
  return String(v == null ? '' : v).trim().slice(0, max);
}

async function handlePost(request, env) {
  if (!authorized(request, env)) return json({ error: 'unauthorized' }, 401);
  const DB = env.DB || env['tamak-coil-eff'];
  if (!DB) return json({ error: 'D1 binding not configured' }, 500);

  let b;
  try {
    b = await request.json();
  } catch (e) {
    return json({ error: 'invalid json' }, 400);
  }

  const d = num(b.d);
  const r = num(b.r);
  const ui = num(b.ui);
  const ii = num(b.ii);
  const uo = num(b.uo);
  if (d === null || r === null || r <= 0 || ui === null || ii === null || uo === null) {
    return json({ error: 'missing d, r, U_in, I_in or U_out' }, 400);
  }
  const io = uo / r;
  const po = uo * io;
  const pi = ui * ii;
  if (!(pi > 0)) return json({ error: 'P_in must be positive' }, 400);
  const eta = po / pi;

  const date = text(b.date, 20) || new Date().toISOString().slice(0, 10);
  const repeat = Math.max(1, Math.min(99, Math.round(num(b.repeat) || 1)));
  const testId = text(b.test_id, 60) || `D${d}-${r}-${repeat}`;
  const notes = text(b.notes, 500);
  const temp = num(b.temp);

  const stmt = DB.prepare(
    `INSERT INTO records
     (date, test_id, d_mm, R_load_ohm, U_in_V, I_in_A, U_out_V, I_out_A,
      P_in_W, P_out_W, eta, repeat_no, temp_C, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(date, testId, d, r, ui, ii, uo, io, pi, po, eta, repeat, temp, notes);

  const result = await stmt.run();
  return json({ ok: true, id: result.meta && result.meta.last_row_id ? result.meta.last_row_id : null });
}

async function handleGet(request, env) {
  if (!authorized(request, env)) return json({ error: 'unauthorized' }, 401);
  const DB = env.DB || env['tamak-coil-eff'];
  if (!DB) return json({ error: 'D1 binding not configured' }, 500);
  const result = await DB.prepare(
    'SELECT * FROM records ORDER BY id ASC LIMIT 10000'
  ).all();
  return json({ records: result.results || [] });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/records') {
      try {
        if (request.method === 'POST') return await handlePost(request, env);
        if (request.method === 'GET') return await handleGet(request, env);
        return json({ error: 'method not allowed' }, 405);
      } catch (e) {
        return json({ error: 'server error', detail: String(e && e.message ? e.message : e) }, 500);
      }
    }
    if (env.ASSETS) return env.ASSETS.fetch(request);
    return new Response('Not found', { status: 404 });
  },
};
