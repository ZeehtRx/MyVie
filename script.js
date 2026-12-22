/* SINEKALA: film terbaru + poster & trailer dari TMDB.
   Pasang tepat sebelum </body>: <script src="sinekala-update.js"></script> */

// Isi API Key / Read Access Token TMDB di sini, atau lewat tombol "Hubungkan TMDB" di footer.
const TMDB_KEY = '';
const getKey = () => TMDB_KEY || localStorage.getItem('sinekala_tmdb') || '';
const IMG = 'https://image.tmdb.org/t/p/';
const clean = t => String(t || '').replace(/[<>"`]/g, '');
const ALL = Object.keys(FORMAT_PRICES), STD = ['Reguler 2D', 'Dolby Atmos'];
const PAL = MOVIES.map(m => m.palette);

document.head.insertAdjacentHTML('beforeend', '<style>.art-img{width:100%;height:100%;object-fit:cover;display:block}</style>');

// Cadangan tanpa TMDB (jadwal Desember 2026)
const FALLBACK = [
  ['Avengers: Doomsday','now','16 Desember 2026',['Aksi','Sci-Fi'],ALL],
  ['Dune: Part Three','now','16 Desember 2026',['Sci-Fi','Petualangan'],ALL],
  ['3726 MDPL','now','3 Desember 2026',['Drama','Romantis'],STD],
  ['Desember Jani','now','10 Desember 2026',['Drama'],STD],
  ['12 Mile: Guiding the Archipelago','now','10 Desember 2026',['Sejarah'],STD],
  ['Sara','now','10 Desember 2026',['Drama'],STD],
  ['5cm: Revolusi Hati','upcoming','24 Desember 2026',['Drama','Petualangan'],STD],
  ['Filosofi Teras','upcoming','24 Desember 2026',['Drama'],STD],
  ['Datang Akan Pergi','upcoming','24 Desember 2026',['Horor','Drama'],STD],
  ['Beneran Horor','upcoming','31 Desember 2026',['Komedi','Horor'],STD]
].map(([title,status,release,genres,formats], i) => ({
  id: 'f' + i, title, status, release, genres, formats, featured: i < 3,
  duration: 'Durasi TBA', durationMin: 0, age: 'TBA', imdb: 0, rating: 'Rilis', audience: release,
  director: '-', cast: '-', language: '-', synopsis: 'Sinopsis lengkap muncul setelah TMDB dihubungkan.',
  palette: PAL[i % PAL.length]
}));

// Poster & backdrop asli menggantikan ilustrasi SVG
const originalArt = renderMoviePosterSVG;
renderMoviePosterSVG = (m, wide = false) => {
  const src = wide ? m.backdrop : m.poster;
  return src ? `<img class="art-img" src="${src}" alt="${m.title}" loading="lazy">` : originalArt(m, wide);
};

// Label rating, tanggal, dan filter genre
const today = () => new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const fix = html => html.replace(/IMDb 0\.0/g, 'Baru').replace(/IMDb /g, '★ ').replace('Selasa, 22 Desember 2026', today());
const oBeranda = renderBeranda, oCatalog = renderCatalog, oDetail = renderDetail;
renderBeranda = () => fix(oBeranda());
renderDetail = () => fix(oDetail());
renderCatalog = () => {
  const chips = ['Semua', ...new Set(MOVIES.flatMap(m => m.genres))].map(g =>
    `<button class="filter-chip ${state.catalogGenre === g ? 'active' : ''}" onclick="state.catalogGenre='${g}';renderApp();">${g}</button>`).join('');
  const box = document.createElement('div');
  box.innerHTML = fix(oCatalog());
  const first = box.querySelector('[onclick^="state.catalogGenre="]');
  if (first) first.parentElement.innerHTML = chips;
  return box.innerHTML;
};

// Jam tayang lewat mengikuti jam sekarang
isTimePast = (d, t) => {
  const [h, m] = t.split(':').map(Number), n = new Date();
  return d.isToday && h * 60 + m <= n.getHours() * 60 + n.getMinutes();
};

// Jadwal 7 hari mulai hari ini
DATES.splice(0, DATES.length, ...Array.from({ length: 7 }, (_, i) => {
  const d = new Date(Date.now() + i * 864e5), f = o => d.toLocaleDateString('id-ID', o);
  return { id: d.toLocaleDateString('sv-SE'), day: f({ weekday: 'short' }), num: String(d.getDate()), mon: f({ month: 'short' }),
    full: f({ weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }), isToday: i === 0 };
}));
state.booking.dateId = DATES[0].id;
state.orders = state.orders.filter(o => o.code !== 'SKL261212842'); // buang pesanan contoh

function setMovies(list) {
  if (!list.length) return;
  MOVIES.splice(0, MOVIES.length, ...list);
  state.heroIndex = 0;
  state.catalogGenre = 'Semua';
  // Jangan ganti film atau render ulang di tengah pemesanan
  if (['beranda', 'film', 'bioskop'].includes(state.view)) {
    state.booking.movieId = MOVIES[0].id;
    renderApp();
  }
}

async function tmdb(path, params = {}) {
  const key = getKey(), q = new URLSearchParams({ language: 'id-ID', ...params });
  const bearer = key.startsWith('eyJ');
  if (!bearer) q.set('api_key', key);
  const r = await fetch(`https://api.themoviedb.org/3${path}?${q}`, bearer ? { headers: { Authorization: 'Bearer ' + key } } : {});
  if (!r.ok) throw new Error(r.status);
  return r.json();
}

const GENRE = { 'Cerita Fiksi': 'Sci-Fi', 'Cerita Seru': 'Thriller', 'Kengerian': 'Horor' };

async function detail(id, status, i) {
  const d = await tmdb('/movie/' + id, { append_to_response: 'videos,credits,release_dates', include_video_language: 'id,en,null' });
  const vids = d.videos.results.filter(v => v.site === 'YouTube');
  const trailer = vids.find(v => v.type === 'Trailer' && v.official) || vids.find(v => v.type === 'Trailer') || vids[0];
  const local = d.release_dates.results.find(x => x.iso_3166_1 === 'ID')?.release_dates || [];
  const date = (local[0]?.release_date || d.release_date || '').slice(0, 10);
  const release = date ? new Date(date + 'T00:00').toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : 'TBA';
  const synopsis = d.overview || (await tmdb('/movie/' + id, { language: 'en-US' })).overview;
  return {
    id: 'tmdb-' + id, title: clean(d.title), status, release, featured: status === 'now' && i < 3,
    genres: d.genres.map(g => clean(GENRE[g.name] || g.name)),
    duration: d.runtime ? `${Math.floor(d.runtime / 60)}j ${d.runtime % 60}m` : 'Durasi TBA', durationMin: d.runtime || 0,
    age: clean(local.find(x => x.certification)?.certification) || 'TBA',
    imdb: status === 'now' ? d.vote_average || 0 : 0, rating: 'Rilis', audience: release,
    director: clean(d.credits.crew.find(c => c.job === 'Director')?.name) || '-',
    cast: clean(d.credits.cast.slice(0, 3).map(c => c.name).join(', ')) || '-',
    language: clean(d.spoken_languages.map(l => l.name || l.english_name).join(', ')) || '-',
    synopsis: clean(synopsis) || 'Sinopsis belum tersedia.',
    formats: d.original_language === 'id' ? STD : ALL,
    poster: d.poster_path ? IMG + 'w500' + d.poster_path : '',
    backdrop: d.backdrop_path ? IMG + 'w1280' + d.backdrop_path : '',
    trailer: trailer?.key || '', palette: PAL[i % PAL.length]
  };
}

async function syncTMDB() {
  if (!getKey()) return;
  try {
    const iso = n => new Date(Date.now() + n * 864e5).toLocaleDateString('sv-SE');
    const find = (from, to) => tmdb('/discover/movie', {
      region: 'ID', with_release_type: '2|3', sort_by: 'popularity.desc',
      'release_date.gte': iso(from), 'release_date.lte': iso(to)
    }).then(r => r.results);
    const [now, soon] = await Promise.all([find(-45, 0), find(1, 90)]);
    const seen = new Set(now.map(m => m.id));
    setMovies(await Promise.all([
      ...now.slice(0, 12).map((m, i) => detail(m.id, 'now', i)),
      ...soon.filter(m => !seen.has(m.id)).slice(0, 8).map((m, i) => detail(m.id, 'upcoming', i))
    ]));
    showToast('Daftar film diperbarui dari TMDB');
  } catch (e) {
    showToast(e.message === '401' ? 'API key TMDB tidak valid' : 'Gagal memuat TMDB, periksa koneksi');
  }
}

// Trailer YouTube
openTrailerModal = id => {
  const m = getMovie(id);
  const link = m.trailer ? 'https://www.youtube.com/watch?v=' + m.trailer
    : 'https://www.youtube.com/results?search_query=' + encodeURIComponent(m.title + ' official trailer');
  openModal(`
    <div style="padding:16px 20px;display:flex;justify-content:space-between;align-items:center;gap:12px">
      <div class="font-display" style="font-size:24px;font-weight:700">Trailer: ${m.title}</div>
      <button class="icon-btn" onclick="closeModal()" aria-label="Tutup">×</button>
    </div>
    ${m.trailer ? `<iframe style="width:100%;aspect-ratio:16/9;border:0;display:block" src="https://www.youtube.com/embed/${m.trailer}?autoplay=1" allow="autoplay; encrypted-media; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>` : ''}
    <div style="padding:16px 20px"><a class="btn btn-secondary btn-full" href="${link}" target="_blank" rel="noopener">${m.trailer ? 'Buka di YouTube' : 'Cari trailer di YouTube'}</a></div>
  `, true);
};
const oClose = closeModal;
closeModal = () => { oClose(); document.getElementById('modalBox').innerHTML = ''; }; // hentikan video

document.querySelector('.site-footer .container').insertAdjacentHTML('beforeend',
  '<div style="font-size:12px;color:var(--text-dim)"><button class="btn btn-ghost btn-sm" id="tmdbBtn">Hubungkan TMDB</button><p style="margin-top:8px;max-width:260px">This product uses the TMDB API but is not endorsed or certified by TMDB.</p></div>');
document.getElementById('tmdbBtn').onclick = () => {
  const k = prompt('Tempel API Key atau Read Access Token TMDB:');
  if (k) { localStorage.setItem('sinekala_tmdb', k.trim()); syncTMDB(); }
};

setMovies(FALLBACK);
syncTMDB();
setInterval(syncTMDB, 6 * 3600 * 1000);