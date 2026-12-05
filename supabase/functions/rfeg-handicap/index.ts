// Función de Supabase "rfeg-handicap": busca en el buscador público de la RFEG
// el hándicap de cada licencia. Solo responde a quien tenga el PIN del grupo.
const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

async function pinOk(req: Request, pin: string): Promise<boolean> {
  const url = Deno.env.get('SUPABASE_URL');
  const key = req.headers.get('apikey') || Deno.env.get('SUPABASE_ANON_KEY') || '';
  const r = await fetch(`${url}/rest/v1/rpc/sabados_check`, {
    method: 'POST',
    headers: { apikey: key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_pin: pin }),
  });
  return r.ok && (await r.json()) === true;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  if (req.method !== 'POST') return json({ ok: false, error: 'Usa POST' }, 405);
  try {
    const { pin, licencias } = await req.json();
    if (typeof pin !== 'string' || !(await pinOk(req, pin))) return json({ ok: false, error: 'PIN incorrecto' }, 401);
    if (!Array.isArray(licencias)) return json({ ok: false, error: 'Faltan las licencias' }, 400);
    const res: Record<string, unknown> = {};
    for (const raw of licencias.slice(0, 12)) {
      const lic = String(raw).trim().toUpperCase();
      if (!/^[A-Z0-9]{4,20}$/.test(lic)) { res[lic] = { error: 'licencia no válida' }; continue; }
      try {
        const r = await fetch(`https://rfegolf.es/wp-json/handicap-search/v1/search?q=${encodeURIComponent(lic)}&size=5`, {
          headers: { Accept: 'application/json' },
        });
        if (!r.ok) { res[lic] = { error: `la RFEG respondió ${r.status}` }; continue; }
        const j = await r.json();
        const doc = (j?.data?.hits || []).map((h: any) => h.document).find((d: any) => String(d?.guid_licence || '').toUpperCase() === lic);
        if (!doc) { res[lic] = { error: 'no encontrada' }; continue; }
        const s = String(doc.handicap ?? '').trim().replace(',', '.');
        const hi = s.startsWith('+') ? -Number(s.slice(1)) : Number(s);
        res[lic] = { hi: Number.isFinite(hi) && s !== '' ? hi : null, fecha: doc.date_hdc_updated_at || null, nombre: doc.full_name || null };
      } catch (_e) {
        res[lic] = { error: 'sin respuesta de la RFEG' };
      }
    }
    return json({ ok: true, res });
  } catch (e) {
    return json({ ok: false, error: String((e as Error)?.message || e) }, 400);
  }
});
