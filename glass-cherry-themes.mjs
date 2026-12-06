// Procedural Canvas artwork. No raster backgrounds or generated image assets.
// Designed for Narrative Card's logical canvas coordinates and arbitrary heights.
export function drawGlassCherryDecoration(ctx, W, H, theme) {
    if (!['glass_water', 'cherry_lace'].includes(theme.deco)) return false;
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
    } else {
        const wine='#94464f', pale='rgba(155,80,87,.44)';
        // Subtle deterministic paper grain, equally sparse in every ratio.
        let seed=942;
        const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
        for(let i=0;i<w*h/36;i++){
            ctx.fillStyle=i%2?'rgba(135,98,65,.026)':'rgba(255,255,255,.22)';
            const x=rand()*w,y=rand()*h;ctx.fillRect(x,y,.35+rand()*.75,.4);
        }
        // Fine floral lace from the original design, with an irregular thread mesh.
        function flower(x,y,size,angle=0) {
            ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(size,size);
            for(let i=0;i<5;i++){
                ctx.save();ctx.rotate(i*tau/5);
                const g=ctx.createLinearGradient(0,-3,0,-12);
                g.addColorStop(0,'#a46b64');g.addColorStop(.48,'#8f3d48');g.addColorStop(1,'#b16d70');
                ellipse(0,-7,2.6,5,.12);ctx.fillStyle=g;ctx.fill();
                ctx.strokeStyle='rgba(102,48,55,.55)';ctx.lineWidth=.5;ctx.stroke();
                ctx.beginPath();ctx.moveTo(0,-4);ctx.lineTo(-.4,-10);ctx.strokeStyle='rgba(240,197,174,.55)';ctx.lineWidth=.5;ctx.stroke();ctx.restore();
            }
            ellipse(0,0,2.4,2.4);ctx.fillStyle='#c9ab80';ctx.fill();ctx.restore();
        }
        function laceEdge(x,y,length,angle) {
            ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.lineCap='round';ctx.lineJoin='round';
            const n=Math.max(1,Math.round(length/24)),step=length/n;
            for(let i=0;i<n;i++){
                const a=i*step,b=a+step,m=(a+b)/2;
                ctx.strokeStyle=wine;ctx.lineWidth=.65;ctx.globalAlpha=.84;
                ctx.beginPath();ctx.moveTo(a,1);ctx.bezierCurveTo(a+5,-4,b-4,14,b,5);
                ctx.moveTo(a,7);ctx.bezierCurveTo(a+7,14,b-5,-4,b,1);
                ctx.moveTo(a,1);ctx.lineTo(m,12);ctx.lineTo(b,1);
                ctx.moveTo(a,7);ctx.lineTo(m,-3);ctx.lineTo(b,7);ctx.stroke();
                ctx.beginPath();ctx.moveTo(m,-3);ctx.bezierCurveTo(m-5,-10,m+5,-10,m,-3);ctx.stroke();
                ctx.globalAlpha=.6;ctx.strokeStyle='#b9957c';ctx.lineWidth=.5;
                ctx.beginPath();ctx.moveTo(a,5);ctx.quadraticCurveTo(m,-3,b,5);ctx.stroke();
                ctx.globalAlpha=1;
                for(const [px,py] of [[a,1],[m,12],[b,5]]){ellipse(px,py,1.1,1.2);ctx.fillStyle=wine;ctx.fill();}
                if(i%5===2)flower(m,7,.66,.15);
            }
            ctx.restore();
        }
        const inset=18;
        laceEdge(inset,inset,w-2*inset,0);
        laceEdge(w-inset,inset,h-2*inset,Math.PI/2);
        laceEdge(w-inset,h-inset,w-2*inset,Math.PI);
        laceEdge(inset,h-inset,h-2*inset,-Math.PI/2);
        flower(27,28,1.12,-.3);flower(w-28,29,1.05,.4);
        flower(29,h-28,1.1,.2);flower(w-28,h-28,.9,-.2);
        function cherryPair(x,y,size,angle) {
            ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(size,size);
            ctx.lineCap='round';
            ctx.strokeStyle='#81754c';ctx.lineWidth=1.15;
            ctx.beginPath();ctx.moveTo(-6,6);ctx.bezierCurveTo(-6,-1,0,-7,1,-15);
            ctx.moveTo(9,9);ctx.bezierCurveTo(10,-1,3,-9,1,-15);ctx.stroke();
            // Restrained watercolor leaf and vein.
            ctx.beginPath();ctx.moveTo(1,-13);ctx.bezierCurveTo(7,-20,16,-18,19,-11);
            ctx.bezierCurveTo(12,-8,6,-9,1,-13);ctx.closePath();
            ctx.fillStyle='#95a17a';ctx.fill();ctx.strokeStyle='rgba(92,111,71,.6)';ctx.lineWidth=.5;
            ctx.beginPath();ctx.moveTo(3,-13);ctx.quadraticCurveTo(11,-14,17,-12);ctx.stroke();
            function fruit(fx,fy,r) {
                const g=ctx.createRadialGradient(fx-r*.38,fy-r*.4,0,fx+r*.18,fy+r*.2,r*1.15);
                g.addColorStop(0,'#ce7c80');g.addColorStop(.36,'#ba5e68');g.addColorStop(.77,'#963b4b');g.addColorStop(1,'#743044');
                ctx.beginPath();ctx.moveTo(fx,fy-r*.82);
                ctx.bezierCurveTo(fx-r*.6,fy-r*1.15,fx-r*1.1,fy-r*.4,fx-r,fy+r*.2);
                ctx.bezierCurveTo(fx-r*.8,fy+r*1.1,fx+r*.8,fy+r*1.16,fx+r,fy+r*.13);
                ctx.bezierCurveTo(fx+r*1.08,fy-r*.5,fx+r*.58,fy-r*1.04,fx,fy-r*.82);
                ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='rgba(103,46,57,.35)';ctx.lineWidth=.45;ctx.stroke();
                ellipse(fx-r*.33,fy-r*.34,r*.18,r*.32,.5);ctx.fillStyle='rgba(255,239,221,.46)';ctx.fill();
                ellipse(fx+r*.25,fy+r*.5,r*.38,r*.15,-.4);ctx.fillStyle='rgba(225,143,141,.14)';ctx.fill();
            }
            fruit(-6,8,6.7);fruit(9,11,7.2);ctx.restore();
        }
        // One large pair at the top, matching the first concept (without a title).
        cherryPair(w/2-5,112,3.35,.06);
        function ribbon(x,y) {
            ctx.save();ctx.translate(x,y);ctx.rotate(-.35);
            const satin=ctx.createLinearGradient(-34,-20,31,27);
            satin.addColorStop(0,'#9e5960');satin.addColorStop(.22,'#6e2e3f');satin.addColorStop(.5,'#bd8280');satin.addColorStop(.7,'#7e3547');satin.addColorStop(1,'#a86569');
            ctx.fillStyle=satin;ctx.strokeStyle='#7b3b46';ctx.lineWidth=.6;
            ctx.beginPath();ctx.moveTo(-2,1);ctx.bezierCurveTo(-48,-42,-50,15,-5,7);
            ctx.bezierCurveTo(-29,13,-40,-9,-30,-11);ctx.bezierCurveTo(-24,-13,-9,-1,-2,1);ctx.fill();ctx.stroke();
            ctx.beginPath();ctx.moveTo(2,0);ctx.bezierCurveTo(29,-43,53,-22,30,-5);ctx.quadraticCurveTo(17,5,3,6);
            ctx.bezierCurveTo(39,-7,38,-26,30,-21);ctx.quadraticCurveTo(14,-10,2,0);ctx.fill();ctx.stroke();
            ctx.beginPath();ctx.moveTo(-4,5);ctx.bezierCurveTo(-12,14,-20,20,-29,28);ctx.lineTo(-19,27);ctx.lineTo(-16,35);ctx.bezierCurveTo(-5,22,0,14,2,6);ctx.closePath();ctx.fill();ctx.stroke();
            ctx.beginPath();ctx.moveTo(3,4);ctx.bezierCurveTo(13,12,11,26,22,31);ctx.lineTo(18,20);ctx.lineTo(26,22);ctx.bezierCurveTo(18,12,15,4,5,1);ctx.closePath();ctx.fill();ctx.stroke();
            ellipse(0,4,5,7,.3);ctx.fill();ctx.stroke();ctx.restore();
        }
        ribbon(w-64,h-66);
    }
    ctx.restore();return true;
}
