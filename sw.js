// ทำให้ติดตั้งเว็บเป็นแอพได้ และเก็บไฟล์สแกนหน้าไว้ในเครื่องเพื่อให้เปิดครั้งต่อไปเร็วขึ้น
const CACHE = 'libs-v1';
// ลิงก์เหล่านี้มีเลขเวอร์ชันอยู่ในตัว เนื้อหาไม่เปลี่ยน จึงใช้ไฟล์ที่เก็บไว้ได้เลย
const LIBS = [
  'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@',
  'https://cdn.jsdelivr.net/npm/exceljs@',
  'https://www.gstatic.com/firebasejs/'
];

// ไม่เปิดหน้าสแกนตอนไม่มีเน็ต เพราะบันทึกเวลาไม่ได้ พนักงานอาจเข้าใจผิดว่าลงเวลาแล้ว
const OFFLINE = `<!doctype html><html lang="th"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><title>ไม่มีอินเทอร์เน็ต</title>
<body style="font-family:sans-serif;text-align:center;margin:80px 16px">
<h1>ไม่มีอินเทอร์เน็ต</h1><p>ยังลงเวลาไม่ได้ ต่ออินเทอร์เน็ตแล้วลองอีกครั้ง</p>
<button onclick="location.reload()" style="font-size:20px;padding:14px 24px">ลองอีกครั้ง</button>`;

self.addEventListener('install', () => self.skipWaiting());

self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) if (key !== CACHE) await caches.delete(key);
  await self.clients.claim();
})()));

async function fromCache(request) {
  const cache = await caches.open(CACHE);
  const saved = await cache.match(request.url);
  if (saved) return saved;
  const response = await fetch(request.url, { mode: 'cors', credentials: 'omit' });
  if (response.ok) await cache.put(request.url, response.clone()).catch(() => {});
  return response;
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() =>
      new Response(OFFLINE, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })));
  } else if (LIBS.some(url => request.url.startsWith(url))) {
    event.respondWith(fromCache(request));
  }
});
