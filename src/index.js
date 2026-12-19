const headers = { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
const reply = (data, status = 200) => new Response(JSON.stringify(data), { status, headers });
async function digest(value) { const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(value)); return Array.from(new Uint8Array(bytes), b => b.toString(16).padStart(2, '0')).join(''); }
function validate(e) {
  if (!e || typeof e.title !== 'string' || !e.title.trim() || e.title.length > 200 || typeof e.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(e.date) || (e.time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(e.time)) || typeof (e.details ?? '') !== 'string' || (e.details || '').length > 10000) return false;
  const d = new Date(e.date + 'T00:00:00Z'); return !Number.isNaN(d.valueOf()) && d.toISOString().slice(0,10) === e.date;
}
export default { async fetch(request, env) {
  const url = new URL(request.url);
  if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
  if (request.headers.get('Origin') && request.headers.get('Origin') !== url.origin) return reply({error:'Yêu cầu không hợp lệ'},403);
  try {
    if (url.pathname === '/api/calendar' && request.method === 'POST') {
      const bytes = crypto.getRandomValues(new Uint8Array(32)); const code = Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
      await env.DB.prepare('INSERT INTO calendars (id) VALUES (?)').bind(await digest(code)).run(); return reply({code},201);
    }
    const code = (request.headers.get('Authorization') || '').replace(/^Bearer /,'');
    if (!/^[a-f0-9]{64}$/.test(code)) return reply({error:'Mã lịch không hợp lệ'},401);
    const owner = await digest(code); const exists = await env.DB.prepare('SELECT id FROM calendars WHERE id=?').bind(owner).first();
    if (!exists) return reply({error:'Không tìm thấy lịch với mã này'},401);
    if (url.pathname === '/api/events' && request.method === 'GET') {
      const rows = await env.DB.prepare('SELECT id,title,date,time,details FROM events WHERE owner=? ORDER BY date,time,title').bind(owner).all(); return reply({events: rows.results});
    }
    if (url.pathname === '/api/events' && request.method === 'POST') {
      if (Number(request.headers.get('content-length') || 0) > 20000) return reply({error:'Dữ liệu quá lớn'},413);
      const e = await request.json(); if (!validate(e)) return reply({error:'Thông tin sự kiện không hợp lệ'},400);
      const id = crypto.randomUUID(); await env.DB.prepare('INSERT INTO events (id,owner,title,date,time,details) VALUES (?,?,?,?,?,?)').bind(id,owner,e.title.trim(),e.date,e.time || '',e.details || '').run(); return reply({id},201);
    }
    const match = url.pathname.match(/^\/api\/events\/([0-9a-f-]{36})$/);
    if (match && request.method === 'PUT') {
      const e = await request.json(); if (!validate(e)) return reply({error:'Thông tin sự kiện không hợp lệ'},400);
      const r = await env.DB.prepare('UPDATE events SET title=?,date=?,time=?,details=? WHERE id=? AND owner=?').bind(e.title.trim(),e.date,e.time || '',e.details || '',match[1],owner).run(); return r.meta.changes ? reply({ok:true}) : reply({error:'Không tìm thấy sự kiện'},404);
    }
    if (match && request.method === 'DELETE') { const r=await env.DB.prepare('DELETE FROM events WHERE id=? AND owner=?').bind(match[1],owner).run(); return r.meta.changes ? reply({ok:true}) : reply({error:'Không tìm thấy sự kiện'},404); }
    return reply({error:'Không tìm thấy'},404);
  } catch (e) { console.error('API error',e); return reply({error:'Không thể xử lý yêu cầu. Vui lòng thử lại.'},500); }
} };
