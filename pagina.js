// PAGINA: 1) scena de sus, 2) configuratorul. Fiecare scenă desenează doar cât e pe ecran, ca telefonul să rămână rapid.
{
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = v => v * v * (3 - 2 * v);

function motor(canvas, alpha) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha, powerPreference: 'low-power' });
  r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  return r;
}
// pornește bucla când scena intră pe ecran și o oprește când iese
function ruleaza(canvas, pas) {
  let id = 0;
  const loop = t => { pas(t / 1000); id = requestAnimationFrame(loop); };
  const io = new IntersectionObserver(e => {
    cancelAnimationFrame(id);
    if (e[e.length - 1].isIntersecting) id = requestAnimationFrame(loop);
  });
  io.observe(canvas);
}

/* ---------- 1. Desen, printare, viu ---------- */
function scenaSus() {
  const cv = $('scena'), slider = $('viata'), faze = $('faze').children;
  const R = motor(cv, false);
  R.localClippingEnabled = true;
  const S = new THREE.Scene();
  S.background = new THREE.Color(0x1b1535);
  S.fog = new THREE.Fog(0x3a2f66, 16, 48);
  lumini(S, true);
  buildLuna(S);
  const pam = new THREE.Mesh(new THREE.SphereGeometry(3, 32, 32), new THREE.MeshLambertMaterial({ color: 0x4f8fe0, fog: false }));
  pam.position.set(3, 10.5, -38);
  S.add(pam);

  const Z = buildZgar(), strat = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
  Z.group.traverse(m => { if (m.isMesh) { m.material.clippingPlanes = [strat]; m.material.clipShadows = true; m.material.side = THREE.DoubleSide; } });
  S.add(Z.group);
  const M = buildMircea();
  S.add(M.group);

  // foaia cu desenul adevărat, prinsă de marginea de jos
  const foaie = new THREE.Group(), LAT = 5.6, INALT = LAT * 740 / 920;
  const tex = new THREE.TextureLoader().load('img/zgar-foaie.jpg');
  const hartie = new THREE.Mesh(new THREE.PlaneGeometry(LAT, INALT), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide, fog: false }));
  hartie.position.y = INALT / 2;
  hartie.castShadow = true;
  foaie.add(hartie);
  S.add(foaie);

  // capul de printare
  const cap = new THREE.Group();
  mesh(new THREE.BoxGeometry(0.62, 0.62, 0.62), 0xf2f0f8, 0, 0.72, 0, cap);
  mesh(new THREE.CylinderGeometry(0.2, 0.04, 0.34, 16), 0xc98a3a, 0, 0.2, 0, cap);
  const varf = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 12), new THREE.MeshBasicMaterial({ color: 0xff6b2c }));
  cap.add(varf);
  const sina = mesh(new THREE.BoxGeometry(6.6, 0.12, 0.12), 0x7d769b, 0, 0, 0, S);
  S.add(cap);

  const cam = new THREE.PerspectiveCamera(34, 1, 0.1, 200);
  let W = 0, H = 0, ingust = false;
  function marime() {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (w === W && h === H) return;
    W = w; H = h; ingust = w < 760;
    R.setSize(w, h, false);
    cam.aspect = w / h;
    // pe ecran lat personajul stă în dreapta textului, pe telefon sub text
    pam.position.set(ingust ? 3 : 4, ingust ? 10.5 : 8.3, -38);
    if (ingust) cam.setViewOffset(w, h, 0, -h * 0.21, w, h);
    else cam.setViewOffset(w, h, -w * 0.18, -h * 0.05, w, h);
  }

  let auto = !calm, start = 0, mx = 0, my = 0, ox = 0, oy = 0;
  if (calm) slider.value = 100;
  slider.addEventListener('input', () => { auto = false; });
  slider.addEventListener('pointerdown', () => { auto = false; });
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  function pas(t) {
    marime();
    if (auto && tex.image) {
      start = start || t;
      const p = clamp((t - start - 1.1) / 6.5);
      slider.value = p * 100;
      if (p === 1) auto = false;
    }
    const p = slider.value / 100;
    slider.style.setProperty('--p', p * 100 + '%');
    const f = p < 0.25 ? 0 : p < 0.9 ? 1 : 2;
    [...faze].forEach((s, i) => s.classList.toggle('on', i === f));

    // 0..0.25 foaia se culcă; 0.22..0.86 se printează; după aceea e viu
    const jos = ease(clamp(p / 0.25)), pr = clamp((p - 0.22) / 0.64), viu = ease(clamp((p - 0.86) / 0.14));
    foaie.rotation.x = -Math.PI / 2 * jos;
    foaie.position.set(0, 0.03 + 0.25 * (1 - jos), 0.4 + jos * (INALT / 2 - 0.4));
    const h = pr >= 1 ? 99 : Math.floor(pr * 3.6 / 0.06) * 0.06;
    strat.constant = h;
    Z.group.visible = pr > 0;

    const lucru = pr > 0 && pr < 1;
    const yc = lucru ? h + 0.05 : 0;
    cap.visible = sina.visible = lucru;
    cap.position.set(Math.sin(pr * 95) * 2.2, yc, Math.cos(pr * 37) * 0.7);
    sina.position.set(0, yc + 0.75, cap.position.z - 0.36);

    const viata = calm ? 0 : viu;
    ox += (mx - ox) * 0.06; oy += (my - oy) * 0.06;
    Z.body.position.y = 2.1 + Math.sin(t * 2) * 0.08 * viata;
    Z.body.rotation.y = ox * 0.35 * viu;
    Z.group.position.y = Math.sin(clamp((p - 0.86) / 0.14) * Math.PI) * 0.7;
    Z.legs.forEach(l => { l.g.rotation.y = Math.sin(t * 2.5 + l.ph) * 0.08 * viata; });
    const clip = viata && t % 4 > 3.85 ? 0.1 : 1;
    Z.iris.scale.y = Z.pupil.scale.y = clip;
    Z.iris.position.x = ox * 0.04 * viu;
    Z.pupil.position.set(ox * 0.12 * viu, 0.6 - oy * 0.09 * viu, 0.62);

    // Mircea se uită din spate când Zgâr prinde viață
    M.group.position.set(ingust ? 1.9 : 3.3, -3.2 * (1 - viu) + Math.abs(Math.sin(t * 1.5)) * 0.22 * viata, ingust ? -3.4 : -3.6);
    M.group.rotation.y = -0.35;

    const d = ingust ? Math.max(17, 9.4 / cam.aspect) : Math.max(13.5, 21 / cam.aspect);
    const a = 0.12 + ox * 0.08;
    cam.position.set(Math.sin(a) * d, 3.5 - oy * 0.3, Math.cos(a) * d);
    cam.lookAt(0, 1.9, 0);
    R.render(S, cam);
    cv.classList.add('gata');
  }
  ruleaza(cv, pas);
}

/* ---------- 2. Configuratorul ---------- */
const CINE = [['custom', 'Creează figurina ta'], ['zgar', 'Zgâr'], ['mircea', 'Mircea'], ['racheta', 'Racheta'], ['toti', 'Toată gașca']];
const CULORI = [['orig', 'Originală', null], ['alb', 'Albă, de pictat', 0xf7f5fa]];
const CM = [[6, '6 cm', 49], [10, '10 cm', 79], [15, '15 cm', 129], [24, '24 cm', null]]; // prețuri de probă
const FARA_24 = ['zgar', 'toti']; // cine nu poate alege 24 cm — singurul loc de schimbat limita
const POZA_MAX_MB = 10, POZA_MAX_PX = 1600, POZA_TIPURI = ['image/jpeg', 'image/png', 'image/webp'];
const ales = { cine: 'zgar', culoare: 'orig', cm: 10, poza: null };
const hexc = n => '#' + n.toString(16).padStart(6, '0');
const optiuni = (nume, l, pic) => {
  $('o-' + nume).innerHTML = l.map(o => `<label><input type="radio" id="${nume}-${o[0]}" name="${nume}" value="${o[0]}"${o[0] === ales[nume] ? ' checked' : ''}${nume === 'cm' && o[0] === 24 && FARA_24.includes(ales.cine) ? ' disabled' : ''}><span>${pic ? pic(o) : ''}${o[1]}</span></label>`).join('');
};
optiuni('cine', CINE);
optiuni('culoare', CULORI, o => `<i style="background:${o[2] === null ? 'linear-gradient(90deg,#8fd94a 50%,#f2f2f2 50%)' : hexc(o[2])}"></i>`);
optiuni('cm', CM);

function pretLei(cine, cm) {
  if (cine === 'custom' || cm === 24) return null; // preț la cerere
  let lei = CM.find(c => c[0] === cm)[2];
  if (cine === 'toti') lei = Math.round(lei * 2.6 / 10) * 10 - 1;
  return lei;
}

let vitrina = null;
function actualizeaza() {
  const f = $('cerere').elements;
  const cineNou = f.cine.value, cineSchimbat = cineNou !== ales.cine;
  if (cineSchimbat && FARA_24.includes(cineNou) && +f.cm.value === 24) f.cm.value = 15;
  ales.cine = cineNou; ales.culoare = f.culoare.value; ales.cm = +f.cm.value;
  if (cineSchimbat) optiuni('cm', CM);
  $('cm-nota').textContent = FARA_24.includes(ales.cine) ? 'Zgâr e prea lat pentru 24 cm' : '';
  $('poza-zona').hidden = ales.cine !== 'custom';
  const lei = pretLei(ales.cine, ales.cm);
  $('suma').textContent = lei === null ? 'Preț la cerere' : lei + ' lei';
  $('detaliu').textContent = CINE.find(c => c[0] === ales.cine)[1] + ', ' + ales.cm + ' cm';
  if (vitrina) vitrina();
}
$('cerere').addEventListener('change', actualizeaza);
$('cerere').addEventListener('submit', e => {
  e.preventDefault();
  $('stare').textContent = 'Merge! În prototip cererea nu pleacă nicăieri. Pe zgar3d.ro va ajunge la noi pe email.';
});
actualizeaza();

$('btn-creeaza').addEventListener('click', () => {
  $('cerere').elements.cine.value = 'custom';
  actualizeaza();
  $('poza-fisier').click();
});
$('btn-zgar').addEventListener('click', () => {
  $('cerere').elements.cine.value = 'zgar';
  actualizeaza();
});

/* ---------- 2b. Poza clientului: doar în browser, redimensionată, cu rotirea corectă ---------- */
(function pozaUpload() {
  const fisier = $('poza-fisier'), gol = $('poza-gol'), prev = $('poza-prev'), thumb = $('poza-thumb'), eroare = $('poza-eroare');

  async function proceseaza(file) {
    eroare.textContent = '';
    if (!POZA_TIPURI.includes(file.type)) { eroare.textContent = 'Alege o poză JPG, PNG sau WebP.'; return; }
    if (file.size > POZA_MAX_MB * 1024 * 1024) { eroare.textContent = 'Poza e prea mare, maxim 10 MB.'; return; }
    let bitmap;
    try {
      bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch (e) {
      eroare.textContent = 'Nu am putut citi poza, încearcă alta.';
      return;
    }
    const scara = Math.min(1, POZA_MAX_PX / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * scara);
    canvas.height = Math.round(bitmap.height * scara);
    canvas.getContext('2d').drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close?.();
    if (ales.poza) ales.poza.tex.dispose();
    ales.poza = { canvas, w: canvas.width, h: canvas.height, tex: new THREE.CanvasTexture(canvas) };
    thumb.replaceChildren(canvas);
    gol.hidden = true; prev.hidden = false;
    if (vitrina) vitrina();
  }

  fisier.addEventListener('change', () => { if (fisier.files[0]) proceseaza(fisier.files[0]); });
  $('poza-schimba').addEventListener('click', () => { fisier.value = ''; fisier.click(); });
  $('poza-sterge').addEventListener('click', () => {
    if (ales.poza) ales.poza.tex.dispose();
    ales.poza = null;
    fisier.value = '';
    thumb.replaceChildren();
    gol.hidden = false; prev.hidden = true;
    eroare.textContent = '';
    if (vitrina) vitrina();
  });
})();

function scenaVitrina() {
  const cv = $('vitrina'), R = motor(cv, true), S = new THREE.Scene();
  lumini(S, true);
  const masa = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.12, 64), mat(0xffffff));
  masa.position.y = -0.06;
  masa.receiveShadow = true;
  S.add(masa);
  const tot = { zgar: buildZgar(), mircea: buildMircea(), racheta: buildRacheta() };
  const tine = new THREE.Group();
  S.add(tine);
  Object.values(tot).forEach(o => tine.add(o.group));

  // foaia clientului (sau goală, fără poză), stă în picioare lângă creion
  const foaie = new THREE.Mesh(new THREE.PlaneGeometry(0.01, 0.01), new THREE.MeshLambertMaterial({ color: 0xeceaf2, side: THREE.DoubleSide }));
  foaie.castShadow = true;
  tine.add(foaie);

  // creion de 17,5 cm; aici 1 unitate = 3 cm
  const creion = new THREE.Group(), L = 17.5 / 3;
  mesh(new THREE.CylinderGeometry(0.12, 0.12, L - 0.7, 6), 0xffc53d, 0, 0, 0, creion);
  mesh(new THREE.CylinderGeometry(0.12, 0.03, 0.4, 6), 0xf0d2a8, 0, -(L - 0.7) / 2 - 0.2, 0, creion);
  mesh(new THREE.CylinderGeometry(0.03, 0.002, 0.1, 6), 0x222222, 0, -(L - 0.7) / 2 - 0.45, 0, creion);
  mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.25, 12), 0xf08aa0, 0, (L - 0.7) / 2 + 0.12, 0, creion);
  creion.rotation.z = Math.PI / 2;
  creion.position.y = 0.12;
  S.add(creion);

  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  let W = 0, H = 0, rot = 0.35, trag = false, lx = 0, raza = 4, dist = 0, inalt = 2;

  vitrina = () => {
    const u = ales.cm / 3, toti = ales.cine === 'toti';
    const poz = { racheta: -1.35, zgar: 0, mircea: 1.05 };
    for (const k in tot) {
      const o = tot[k], s = u / o.h;
      o.group.visible = toti || ales.cine === k;
      // în set, toate păstrează scara lui Zgâr din joc
      o.group.scale.setScalar(toti ? u / 3.33 : s);
      o.group.position.set(toti ? poz[k] * u : 0, 0, toti && k !== 'zgar' ? -0.15 * u : 0);
      recolor(o, CULORI.find(c => c[0] === ales.culoare)[2]);
    }
    foaie.visible = ales.cine === 'custom';
    if (foaie.visible) {
      // mărimea aleasă e latura cea mai lungă a foii; lățimea contează și ea la cameră, pentru poze pe lat
      const poza = ales.poza, raport = poza ? poza.w / poza.h : 0.75;
      const latime = raport >= 1 ? u : u * raport, inaltimeF = raport >= 1 ? u / raport : u;
      foaie.geometry.dispose();
      foaie.geometry = new THREE.PlaneGeometry(latime, inaltimeF);
      foaie.material.map = poza ? poza.tex : null;
      foaie.material.color.set(poza ? 0xffffff : 0xeceaf2);
      foaie.material.needsUpdate = true;
      foaie.position.y = inaltimeF / 2;
      raza = latime / 2;
      inalt = inaltimeF;
    } else {
      raza = toti ? 1.85 * u : ales.cine === 'zgar' ? 0.86 * u : 0.5 * u;
      inalt = toti ? 1.42 * u : u;
    }
    const m = Math.max(raza + 0.5, 1.6);
    masa.scale.set(m, 1, m);
    creion.position.z = m + 0.45;
  };
  vitrina();

  cv.addEventListener('pointerdown', e => { trag = true; lx = e.clientX; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => { if (trag) { rot += (e.clientX - lx) * 0.01; lx = e.clientX; } });
  ['pointerup', 'pointercancel'].forEach(n => cv.addEventListener(n, () => { trag = false; }));

  ruleaza(cv, t => {
    const w = cv.clientWidth, h = cv.clientHeight;
    if (w !== W || h !== H) { W = w; H = h; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    if (!trag && !calm) rot += 0.004;
    tine.rotation.y = rot;
    const z = tot.zgar;
    if (!calm) { z.body.position.y = 2.1 + Math.sin(t * 2) * 0.05; z.iris.scale.y = z.pupil.scale.y = t % 4 > 3.85 ? 0.1 : 1; }
    const lat = Math.max(raza + 0.5, L / 2) + 0.5, sus = inalt / 2 + 1.1, tg = Math.tan(15 * Math.PI / 180);
    const vrea = Math.max(lat / (tg * cam.aspect), sus / tg) + raza;
    dist = dist ? dist + (vrea - dist) * 0.12 : vrea;
    cam.position.set(0, inalt / 2 + dist * 0.3, dist * 0.95);
    cam.lookAt(0, inalt / 2 - 0.25, 0.3);
    R.render(S, cam);
  });
}

/* ---------- pornire ---------- */
// scena de sus pornește imediat; a doua se construiește abia când te apropii de ea
try { scenaSus(); } catch (e) { $('scena').remove(); console.warn('Fără 3D pe acest dispozitiv', e); }
const io2 = new IntersectionObserver(e => {
  if (!e[e.length - 1].isIntersecting) return;
  io2.disconnect();
  try { scenaVitrina(); } catch (err) { console.warn(err); }
}, { rootMargin: '600px' });
io2.observe($('vitrina'));
}
