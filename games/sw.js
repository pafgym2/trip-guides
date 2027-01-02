// 몽팸게임방 오프라인 지원: 한 번 열면 파일과 글꼴을 기기에 저장해 두고, 인터넷이 없을 때 저장본으로 엽니다.
// 게임을 고치면 CACHE 이름의 숫자를 올려서 새 버전이 저장되게 합니다.
const CACHE = 'games-v184';
const CORE = ['./', './games/train3d.js', './games/art/train/actors.bin', './games/art/train/actors.json', './games/art/train/bed_con.webp', './games/art/train/bed_wood.webp', './games/art/train/bedn_con.webp', './games/art/train/bedn_wood.webp', './games/art/train/cloud.webp', './games/art/train/grass.webp', './games/art/train/leaf.webp', './games/art/train/rock.webp', './games/art/train/th0.webp', './games/art/train/th1.webp', './games/art/train/th2.webp', './games/art/train/wave.webp', './games/miyako3d.js', './games/art/miyako/diver.json', './games/art/miyako/fish.bin', './games/art/miyako/fish.webp', './games/art/miyako/life.bin', './games/art/miyako/reef.bin', './games/art/miyako/t_caus.webp', './games/art/miyako/t_fan.webp', './games/art/miyako/t_polyp.webp', './games/art/miyako/t_rock.webp', './games/art/miyako/t_sand.webp', './games/art/miyako/t_wave.webp', './index.html', './games/plane.html', './games/plane3d.html', './games/mtb.html', './games/three.min.js', './games/shooter3d.js', './games/skate.html', './games/skate3d.js', './games/engine.js', './games/kangaroo_art.js', './games/art/kangaroo/roo_n.webp', './games/art/kangaroo/roo_j.webp', './games/art/kangaroo/props.webp', './games/art/kangaroo/ground.webp', './games/art/kangaroo/mid.webp', './games/art/kangaroo/far.webp', './games/art/kangaroo/cloud.webp', './games/skate3d_body.js', './games/puppy.html', './games/archery.html', './games/ticket.js', './games/shop.js', './games/fx.js', './games/racing.html', './games/racing3d.html', './games/film.js', './games/kangaroo.html', './games/fishing.html', './games/train.html', './games/shooter.html', './games/sling.html', './games/koala.html', './games/burger.html', './games/dress.html', './games/tree.html', './games/hamster.html', './games/swim.html', './games/safety.html', './games/quake3d.html', './games/safe3d.js', './games/voice.js', './games/dive.html', './games/elev3d.html', './games/fire3d.html', './games/spot.html', './games/spot_art.js', './games/land.html', './manifest.webmanifest', './img/archery.webp', './img/burger.webp', './img/clock.webp', './img/dress.webp', './img/eng.webp', './img/fishing.webp', './img/hamster.webp', './img/hangul.webp', './img/kangaroo.webp', './img/koala.webp', './img/mtb.webp', './img/plane3d.webp', './img/puppy.webp', './img/racing.webp', './img/shooter.webp', './img/skate.webp', './img/sling.webp', './img/swim.webp', './img/safety.webp', './img/dive.webp', './img/train.webp', './img/spot.webp', './img/land.webp', './img/tree.webp', './icon-180.png', './icon-192.png', './icon-512.png'];
const FONT_HOSTS = ['fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith('games-') && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// 페이지가 이미 받아 둔 글꼴 파일 목록을 보내오면 저장해 둡니다.
self.addEventListener('message', e => {
  if (e.data?.type !== 'cache' || !Array.isArray(e.data.urls)) return;
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(e.data.urls.map(u =>
    c.match(u).then(hit => hit || fetch(u, { mode: 'cors' }).then(r => r.ok && c.put(u, r))).catch(() => {})
  ))));
});

const timeout = ms => new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // 글꼴: 저장본 먼저, 없으면 받아서 저장
  if (FONT_HOSTS.includes(url.hostname)) {
    e.respondWith(caches.open(CACHE).then(c => c.match(req).then(hit => hit ||
      fetch(req).then(r => { if (r.ok || r.type === 'opaque') c.put(req, r.clone()); return r; }))));
    return;
  }

  // 게임 파일: 인터넷이 되면 새 버전, 안 되거나 느리면 저장본
  if (url.origin === location.origin && url.pathname.startsWith(new URL('./', self.registration.scope).pathname)) {
    e.respondWith(
      Promise.race([fetch(req.url, { cache: 'no-cache', credentials: 'same-origin' }), timeout(4000)])  // 브라우저 임시 저장본(10분) 말고 항상 서버에 새 버전을 물어봄
        .then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); } return r; })
        .catch(() => caches.match(req, { ignoreSearch: true })
          .then(hit => hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error())))
    );
  }
});
