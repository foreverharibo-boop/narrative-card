// Theme artwork: Canvas 2D only. No generated image, image URL or raster artwork.
const TAU = Math.PI * 2;
function random(seed) {
    return () => { seed = Math.imul(seed ^ (seed >>> 15), 1 | seed); seed ^= seed + Math.imul(seed ^ (seed >>> 7), 61 | seed); return ((seed ^ (seed >>> 14)) >>> 0) / 4294967296; };
}
function glow(ctx, x, y, radius, color, opacity) {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color); gradient.addColorStop(1, 'transparent');
    ctx.save(); ctx.globalAlpha = opacity; ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2); ctx.restore();
}
function star(ctx, x, y, radius, opacity) {
    glow(ctx, x, y, radius * 4, '#bee6f2', opacity * 0.2);
    ctx.save(); ctx.globalAlpha = opacity; ctx.fillStyle = '#f4f2dc';
    ctx.beginPath(); ctx.moveTo(x, y - radius);
    ctx.quadraticCurveTo(x + radius * 0.16, y - radius * 0.16, x + radius, y);
    ctx.quadraticCurveTo(x + radius * 0.16, y + radius * 0.16, x, y + radius);
    ctx.quadraticCurveTo(x - radius * 0.16, y + radius * 0.16, x - radius, y);
    ctx.quadraticCurveTo(x - radius * 0.16, y - radius * 0.16, x, y - radius);
    ctx.fill(); ctx.restore();
}

const grainCache = new Map();
function grain(ctx, dark) {
    const key = dark ? 'night' : 'paper';
    if (!grainCache.has(key)) {
        const tile = document.createElement('canvas'); tile.width = tile.height = 192;
        const g = tile.getContext('2d'); const pixels = g.createImageData(192, 192); const rand = random(1457);
        for (let i = 0; i < pixels.data.length; i += 4) {
            const light = rand() > 0.5;
            const rgb = dark ? (light ? [144, 188, 209] : [0, 7, 17]) : (light ? [255, 255, 248] : [144, 103, 67]);
            pixels.data.set([...rgb, Math.floor(rand() * (dark ? 12 : 16))], i);
        }
        g.putImageData(pixels, 0, 0); grainCache.set(key, tile);
    }
    ctx.fillStyle = ctx.createPattern(grainCache.get(key), 'repeat');
    // The card context is scaled by the renderer, so use logical coordinates.
    const scale = ctx.getTransform();
    ctx.fillRect(0, 0, ctx.canvas.width / scale.a, ctx.canvas.height / scale.d);
}

function starryNight(ctx, W, H, theme) {
    const s = Math.min(W, H) / 570;
    const bg = ctx.createLinearGradient(W * 0.1, H, W * 0.85, 0);
    bg.addColorStop(0, '#123f55'); bg.addColorStop(0.3, '#102b43');
    bg.addColorStop(0.64, '#09182b'); bg.addColorStop(1, '#030812');
    ctx.fillStyle = theme.backgroundOverride || bg; ctx.fillRect(0, 0, W, H);
    if (!theme.backgroundOverride) {
        glow(ctx, W * 0.01, H * 0.94, W * 0.46, '#218794', 0.36);
        glow(ctx, W * 0.09, H * 0.14, W * 0.42, '#174c70', 0.23);
        // Overlapping translucent clouds create a mottled, softly lit edge.
        const cloudRand = random(981);
        for (let i = 0; i < 110; i++) {
            const x = (cloudRand() * 0.37 - 0.13) * W;
            const y = H - cloudRand() * Math.min(H * 0.29, 260 * s);
            glow(ctx, x, y, (12 + cloudRand() * 50) * s, i % 3 ? '#4c9ba7' : '#04192c', 0.055 + cloudRand() * 0.075);
        }
    }
    grain(ctx, true);
    const rand = random(7192);
    const count = Math.round(Math.min(W * H / 650, 1200));
    for (let i = 0; i < count; i++) {
        const x = rand() * W, y = rand() * H;
        const nearTop = y < Math.min(H * 0.21, 145 * s);
        const nearBottom = y > H - Math.min(H * 0.2, 135 * s);
        const nearSide = x < W * 0.085 || x > W * 0.915;
        if (!nearTop && !nearBottom && !nearSide && rand() < 0.98) continue;
        const r = (rand() < 0.94 ? 0.3 + rand() * 0.5 : 0.9 + rand() * 0.3) * s;
        ctx.globalAlpha = 0.18 + rand() * 0.65;
        ctx.fillStyle = i % 4 ? '#d9e9ed' : '#91c7df';
        ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Constellations stay in the top margin, never behind the reading area.
    const points = [[0.095, 74], [0.145, 44], [0.21, 53], [0.24, 32]];
    ctx.strokeStyle = '#bacdd4'; ctx.globalAlpha = 0.32; ctx.lineWidth = 0.65 * s;
    ctx.beginPath(); points.forEach(([x, y], i) => i ? ctx.lineTo(W * x, y * s) : ctx.moveTo(W * x, y * s)); ctx.stroke();
    ctx.globalAlpha = 1;
    points.forEach(([x, y]) => star(ctx, W * x, y * s, 2.6 * s, 0.85));
    star(ctx, W * 0.055, 108 * s, 6 * s, 0.85);
    star(ctx, W * 0.33, 28 * s, 7.5 * s, 0.88);
    star(ctx, W * 0.925, 85 * s, 5.2 * s, 0.75);
    star(ctx, W * 0.095, H - 87 * s, 5 * s, 0.8);
    star(ctx, W * 0.91, H - 43 * s, 4.5 * s, 0.65);
    const trail = ctx.createLinearGradient(W * 0.73, 65 * s, W * 0.9, 22 * s);
    trail.addColorStop(0, '#f3ebcd'); trail.addColorStop(0.16, '#bdd2dc'); trail.addColorStop(1, 'rgba(186,210,225,0)');
    ctx.strokeStyle = trail; ctx.lineWidth = 1.2 * s;
    ctx.beginPath(); ctx.moveTo(W * 0.73, 65 * s); ctx.lineTo(W * 0.9, 22 * s); ctx.stroke();
    // No caption, divider or centered star ornament at the bottom.
}

// Sketch each contour twice with tiny deterministic offsets for a pencil edge.
function pencil(ctx, path, color, width = 1.6) {
    ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = color;
    ctx.globalAlpha = 0.78; ctx.lineWidth = width; path(); ctx.stroke();
    ctx.translate(0.7, -0.55); ctx.globalAlpha = 0.24; ctx.lineWidth = width * 0.6; path(); ctx.stroke(); ctx.restore();
}
function watercolor(ctx, x, y, rx, ry, color, seed) {
    const rand = random(seed);
    ctx.save(); ctx.translate(x, y); ctx.fillStyle = color;
    for (let layer = 0; layer < 6; layer++) {
        ctx.globalAlpha = 0.045; ctx.beginPath();
        for (let j = 0; j <= 40; j++) {
            const t = j / 40 * TAU, variance = 0.88 + rand() * 0.2;
            const px = Math.cos(t) * rx * variance, py = Math.sin(t) * ry * variance;
            j ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.closePath(); ctx.fill();
    }
    ctx.restore();
}
function flower(ctx, x, y, size, rotation = 0) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rotation); ctx.scale(size, size);
    const outline = () => {
        ctx.beginPath();
        for (let i = 0; i < 5; i++) {
            const a = i * TAU / 5 - Math.PI / 2, b = a + TAU / 5;
            const start = [Math.cos(a - 0.25) * 4, Math.sin(a - 0.25) * 4];
            if (i === 0) ctx.moveTo(...start);
            ctx.bezierCurveTo(Math.cos(a - 0.7) * 17, Math.sin(a - 0.7) * 17, Math.cos(a + 0.7) * 17, Math.sin(a + 0.7) * 17, Math.cos(b - 0.25) * 4, Math.sin(b - 0.25) * 4);
        }
        ctx.closePath();
    };
    outline(); ctx.fillStyle = '#fff4dc'; ctx.fill(); pencil(ctx, outline, '#b99875', 1.2);
    ctx.fillStyle = '#e7b66d'; ctx.beginPath(); ctx.arc(0, 0, 3.3, 0, TAU); ctx.fill();
    ctx.restore();
}
function leaf(ctx, x, y, size, angle) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
    ctx.fillStyle = '#a9b799'; ctx.globalAlpha = 0.7;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(-size * 0.8, -size * 0.8, 0, -size);
    ctx.quadraticCurveTo(size * 0.7, -size * 0.5, 0, 0); ctx.fill(); ctx.restore();
}
function ribbon(ctx, x, y, scale) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale); ctx.rotate(-0.12);
    const bow = () => {
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-19, -25, -57, -12, -39, 1); ctx.bezierCurveTo(-25, 13, -7, 3, 0, 0);
        ctx.bezierCurveTo(12, -37, 45, -35, 32, -13); ctx.bezierCurveTo(23, 0, 6, 0, 0, 0);
    };
    bow(); ctx.fillStyle = '#f3c4aa'; ctx.globalAlpha = 0.23; ctx.fill(); ctx.globalAlpha = 1;
    pencil(ctx, bow, '#cc886e', 2.1);
    pencil(ctx, () => { ctx.beginPath(); ctx.moveTo(1, 2); ctx.bezierCurveTo(-7, 28, -33, 37, -45, 55); ctx.lineTo(-32, 48); ctx.lineTo(-34, 59); ctx.bezierCurveTo(-15, 45, -3, 24, 1, 2); }, '#ce8b75', 1.6);
    pencil(ctx, () => { ctx.beginPath(); ctx.moveTo(3, 1); ctx.bezierCurveTo(21, 19, 51, 32, 63, 15); ctx.bezierCurveTo(70, 8, 80, 10, 83, 14); ctx.bezierCurveTo(63, 4, 67, 30, 45, 26); ctx.bezierCurveTo(22, 25, 12, 14, 3, 1); }, '#ce8b75', 1.6);
    pencil(ctx, () => { ctx.beginPath(); ctx.ellipse(2, 1, 6, 4, -0.6, 0, TAU); }, '#bc7d65', 1.5);
    pencil(ctx, () => { ctx.beginPath(); ctx.moveTo(-43, -29); ctx.lineTo(-47, -37); ctx.moveTo(-32, -31); ctx.lineTo(-32, -41); }, '#d6a36e', 2);
    ctx.restore();
}
function bunny(ctx,x,y,scale=1){
ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
function path(){ctx.beginPath();
ctx.moveTo(-32,-20);
ctx.bezierCurveTo(-42,-39,-42,-69,-29,-70);
ctx.bezierCurveTo(-16,-72,-13,-44,-11,-30);
ctx.bezierCurveTo(-6,-32,2,-32,7,-30);
ctx.bezierCurveTo(9,-48,14,-72,27,-68);
ctx.bezierCurveTo(40,-63,30,-34,28,-23);
ctx.bezierCurveTo(43,-18,49,-6,48,9);
ctx.bezierCurveTo(48,34,28,46,0,46);
ctx.bezierCurveTo(-28,46,-49,33,-49,10);
ctx.bezierCurveTo(-50,-3,-43,-14,-32,-20);ctx.closePath();}
function stroke(draw,color,width=1.6){ctx.save();ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=color;ctx.lineWidth=width;ctx.globalAlpha=.85;draw();ctx.stroke();ctx.translate(.35,-.35);ctx.lineWidth=.55;ctx.globalAlpha=.25;draw();ctx.stroke();ctx.restore();}
path();ctx.fillStyle='#fff3df';ctx.fill();
ctx.save();path();ctx.clip();
let seed=214;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
for(let i=0;i<7500;i++){ctx.fillStyle=i%2?'rgba(181,133,91,0.05)':'rgba(255,255,255,0.27)';ctx.fillRect(rand()*110-55,rand()*130-76,.22+rand()*.4,.22+rand()*.4)}ctx.restore();
stroke(path,'#af8769',1.6);
// Soft inset ear shapes; both ears stay distinct from the face outline.
ctx.fillStyle='#ebbcaa';ctx.globalAlpha=.72;ctx.beginPath();ctx.moveTo(-28,-39);ctx.bezierCurveTo(-34,-55,-32,-64,-28,-63);ctx.bezierCurveTo(-22,-61,-22,-45,-22,-38);ctx.quadraticCurveTo(-24,-34,-28,-39);ctx.fill();
ctx.beginPath();ctx.moveTo(16,-37);ctx.bezierCurveTo(15,-48,21,-63,25,-60);ctx.bezierCurveTo(30,-57,23,-41,22,-36);ctx.quadraticCurveTo(18,-32,16,-37);ctx.fill();ctx.globalAlpha=1;
// Small, closely grouped eyes with a softer cocoa fill.
ctx.fillStyle='#775543';for(const ex of [-13,13]){ctx.beginPath();ctx.ellipse(ex,6,2.1,2.65,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#fff8ea';ctx.beginPath();ctx.arc(ex-.45,5.2,.52,0,Math.PI*2);ctx.fill();ctx.fillStyle='#775543'}
// Tiny triangular nose and two curved mouth strokes.
ctx.fillStyle='#ab7865';ctx.beginPath();ctx.moveTo(-2.2,12);ctx.quadraticCurveTo(0,10.7,2.2,12);ctx.lineTo(0,14.2);ctx.closePath();ctx.fill();
stroke(()=>{ctx.beginPath();ctx.moveTo(0,14.3);ctx.quadraticCurveTo(-.6,17.7,-4,16.4);ctx.moveTo(0,14.3);ctx.quadraticCurveTo(.6,17.7,4,16.4)},'#8d6852',.95);
for(const ex of [-26,26]){const g=ctx.createRadialGradient(ex,15,1,ex,15,8);g.addColorStop(0,'rgba(224,153,134,0.44)');g.addColorStop(1,'rgba(224,153,134,0)');ctx.fillStyle=g;ctx.save();ctx.translate(ex,15);ctx.scale(1,.65);ctx.translate(-ex,-15);ctx.fillRect(ex-9,6,18,18);ctx.restore();stroke(()=>{ctx.beginPath();ctx.moveTo(ex-2.8,13);ctx.lineTo(ex-3.7,16);ctx.moveTo(ex+.6,13);ctx.lineTo(ex-.3,16)},'#dca18c',.65)}
ctx.restore();
}
function cozyDoodle(ctx, W, H, theme) {
    const s = Math.min(W, H) / 570;
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, '#fff5e4'); bg.addColorStop(0.5, '#fff7e9'); bg.addColorStop(1, '#faecd7');
    ctx.fillStyle = theme.backgroundOverride || bg; ctx.fillRect(0, 0, W, H);
    watercolor(ctx, W - 20 * s, 0, 155 * s, 79 * s, '#edbd98', 52);
    watercolor(ctx, 0, H, 127 * s, 80 * s, '#9fad91', 65);
    grain(ctx, false);
    ctx.save(); ctx.strokeStyle = '#bb9473'; ctx.lineWidth = 1.2 * s; ctx.globalAlpha = 0.66; ctx.setLineDash([4 * s, 7 * s]); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(W - 35 * s, 97 * s);
    ctx.bezierCurveTo(W + 8 * s, H * 0.33, W - 42 * s, H * 0.58, W - 21 * s, H - 160 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(77 * s, H - 52 * s);
    ctx.bezierCurveTo(138 * s, H - 19 * s, 151 * s, H - 94 * s, 197 * s, H - 50 * s); ctx.stroke(); ctx.restore();
    ribbon(ctx, 91 * s, 55 * s, 1.1 * s);
    ctx.save(); ctx.translate(W - 55 * s, 46 * s); ctx.scale(s, s);
    pencil(ctx, () => { ctx.beginPath(); ctx.moveTo(0, 11); ctx.quadraticCurveTo(15, 30, 8, 55); }, '#9ba68b', 1);
    leaf(ctx, 8, 39, 13, 0.8); leaf(ctx, -3, 16, 15, -1.1); flower(ctx, 0, 0, 1.5, 0.15); ctx.restore();
    // Two small open hearts stay on the right edge of the reading area.
    ctx.save(); ctx.translate(W - 39 * s, 145 * s); ctx.scale(s, s);
    pencil(ctx, () => { ctx.beginPath(); ctx.moveTo(0, 8); ctx.bezierCurveTo(-22, -8, -15, -23, -4, -10); ctx.bezierCurveTo(6, -29, 19, -10, 0, 8); }, '#cf8b78', 1.8); ctx.restore();
    const fx = 40 * s, fy = H - 91 * s;
    pencil(ctx, () => { ctx.beginPath(); ctx.moveTo(fx, fy + 9 * s); ctx.quadraticCurveTo(fx + 18 * s, fy + 26 * s, fx + 15 * s, fy + 45 * s); }, '#9aa685', 1.2 * s);
    leaf(ctx, fx + 11 * s, fy + 29 * s, 16 * s, -1); leaf(ctx, fx + 14 * s, fy + 36 * s, 14 * s, 0.8);
    flower(ctx, fx, fy, 1.4 * s, -0.3); flower(ctx, fx + 29 * s, fy + 33 * s, 1.05 * s, 0.3);
    bunny(ctx, W - 69 * s, H - 72 * s, 1.05 * s);
    // No hard-coded footer/caption. Character metadata remains the renderer's job.
}

export function drawStorybookDecoration(ctx, W, H, theme) {
    const draw = theme.deco === 'starry_night' ? starryNight : theme.deco === 'cozy_doodle' ? cozyDoodle : null;
    if (!draw) return false;
    ctx.save(); try { draw(ctx, W, H, theme); } finally { ctx.restore(); }
    return true;
}
