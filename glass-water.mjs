// Procedural Canvas artwork. No raster backgrounds or generated image assets.
// Designed for Narrative Card's logical canvas coordinates and arbitrary heights.
export function drawGlassWaterDecoration(ctx, W, H, theme) {
    if (theme.deco !== 'glass_water') return false;
    ctx.save();
    const scale = Math.min(W, H) / 570;
    ctx.scale(scale, scale);
    const w = W / scale, h = H / scale, tau = Math.PI * 2;

    function ellipse(x, y, rx, ry, angle = 0) {
        ctx.beginPath(); ctx.ellipse(x, y, rx, ry, angle, 0, tau);
    }
    function glow(x, y, r, color) {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color); g.addColorStop(1, 'rgba(215,240,235,0)');
        ctx.fillStyle = g; ctx.fillRect(x-r, y-r, r*2, r*2);
    }

    if (theme.deco === 'glass_water') {
        // Only the two corners carry water; the reading area remains plain.
        glow(5, 4, 185, 'rgba(166,213,207,.22)');
        glow(w-5, h-4, 205, 'rgba(163,211,204,.25)');
        function waveCorner(flip) {
            ctx.save();
            if (flip) { ctx.translate(w, h); ctx.rotate(Math.PI); }
            const end = Math.min(w * .67, 385);
            const curve = () => {
                ctx.beginPath(); ctx.moveTo(-15, 109);
                ctx.bezierCurveTo(end*.22, 99, end*.49, 20, end+30, -14);
            };
            const g = ctx.createLinearGradient(0, 0, 50, 125);
            g.addColorStop(0, 'rgba(181,222,216,.20)');
            g.addColorStop(.74, 'rgba(225,242,237,.08)');
            g.addColorStop(1, 'rgba(135,192,184,.24)');
            curve(); ctx.lineTo(end+30,-30);ctx.lineTo(-30,-30);ctx.closePath();
            ctx.fillStyle=g;ctx.fill();
            curve();ctx.lineWidth=1.1;ctx.strokeStyle='rgba(107,177,169,.38)';ctx.stroke();
            ctx.save();ctx.translate(0,-2);curve();ctx.lineWidth=1.6;
            ctx.strokeStyle='rgba(255,255,255,.95)';ctx.stroke();ctx.restore();
            // One extra narrow translucent fold, rather than a glittering web.
            ctx.beginPath();ctx.moveTo(-12,82);
            ctx.bezierCurveTo(65,89,114,22,235,-8);
            ctx.bezierCurveTo(120,34,70,101,-12,93);ctx.closePath();
            ctx.fillStyle='rgba(255,255,255,.44)';ctx.fill();
            ctx.beginPath();ctx.moveTo(-12,82);ctx.bezierCurveTo(65,89,114,22,235,-8);
            ctx.strokeStyle='rgba(140,194,186,.19)';ctx.lineWidth=.7;ctx.stroke();
            ctx.restore();
        }
        waveCorner(false);waveCorner(true);
        function bubble(x,y,r) {
            ctx.save();
            const g=ctx.createRadialGradient(x-r*.3,y-r*.35,r*.05,x,y,r);
            g.addColorStop(0,'rgba(255,255,255,.94)');g.addColorStop(.55,'rgba(241,251,249,.05)');
            g.addColorStop(.87,'rgba(189,222,215,.16)');g.addColorStop(1,'rgba(117,177,167,.34)');
            ellipse(x,y,r,r);ctx.fillStyle=g;ctx.fill();
            ctx.strokeStyle='rgba(122,184,174,.3)';ctx.lineWidth=.55;ctx.stroke();
            ctx.beginPath();ctx.arc(x,y,r*.85,3.65,5.05);ctx.strokeStyle='rgba(255,255,255,.98)';ctx.lineWidth=1.4;ctx.stroke();
            ellipse(x-r*.3,y-r*.4,r*.15,r*.09,-.5);ctx.fillStyle='#fff';ctx.fill();ctx.restore();
        }
        bubble(49,119,5.7);bubble(65,104,2.5);
        bubble(w-55,h-119,8.3);bubble(w-76,h-101,3.1);bubble(w-42,h-140,2.2);
        // Two small reflected arcs near the edge, not stars or sparkles.
        ctx.strokeStyle='rgba(157,204,194,.20)';ctx.lineWidth=.7;
        ctx.beginPath();ctx.ellipse(w-102,h-48,30,7,-.36,0,Math.PI*1.4);ctx.stroke();
    }
    ctx.restore();return true;
}
