// Canvas artwork for the moonlight butterfly theme. All shapes are procedural.
const FULL = Math.PI * 2;
function rng(seed) { return () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; }; }
function halo(c, x, y, r, color, opacity = 1) {
    c.save(); c.globalAlpha = opacity;
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, color.length === 4 ? '#' + [...color.slice(1)].map(x => x + x).join('') + '00' : color + '00'); c.fillStyle = g;
    c.fillRect(x-r,y-r,r*2,r*2); c.restore();
}
function glint(c,x,y,r=2,alpha=.8) {
    halo(c,x,y,r*5,'#93c8e9',alpha*.38);
    c.save();c.globalAlpha=alpha;c.fillStyle='#ffffff';
    c.beginPath();c.moveTo(x,y-r);c.quadraticCurveTo(x+r*.13,y-r*.13,x+r*.7,y);
    c.quadraticCurveTo(x+r*.13,y+r*.13,x,y+r);c.quadraticCurveTo(x-r*.13,y+r*.13,x-r*.7,y);
    c.quadraticCurveTo(x-r*.13,y-r*.13,x,y-r);c.fill();c.restore();
}
function upperWing(c) {
    c.beginPath();c.moveTo(0,0);
    c.bezierCurveTo(9,-42,43,-98,88,-112);
    c.bezierCurveTo(102,-117,113,-107,112,-89);
    c.bezierCurveTo(115,-76,110,-63,105,-54);
    c.bezierCurveTo(108,-44,99,-36,92,-34);
    c.bezierCurveTo(93,-26,83,-20,76,-18);
    c.bezierCurveTo(75,-10,61,-6,49,-5);
    c.bezierCurveTo(28,5,12,5,0,0);c.closePath();
}
function lowerWing(c) {
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(25,-9,59,-10,69,5);
    c.bezierCurveTo(75,16,67,31,59,33);c.bezierCurveTo(61,42,50,49,43,46);
    c.bezierCurveTo(38,55,29,54,25,47);c.bezierCurveTo(16,48,8,31,0,0);c.closePath();
}
function wing(c, lower, seed) {
    const shape=lower?lowerWing:upperWing;
    c.save();shape(c);
    const g=c.createLinearGradient(0,0,lower?65:104,lower?48:-96);
    g.addColorStop(0,'rgba(254,255,255,.96)');g.addColorStop(.3,'rgba(222,238,253,.73)');
    g.addColorStop(.5,'rgba(247,242,255,.60)');g.addColorStop(.71,'rgba(208,235,251,.80)');g.addColorStop(1,'rgba(140,192,222,.86)');
    c.fillStyle=g;c.fill();c.strokeStyle='rgba(127,176,204,.75)';c.lineWidth=.8;c.stroke();
    c.save();shape(c);c.clip();
    halo(c,lower?35:61,lower?21:-41,47,'#fff',.18);
    halo(c,lower?54:90,lower?39:-75,32,'#c4e8fb',.32);
    // Slender veins divide each translucent wing into tapered glass-like cells.
    const ends=lower?[[19,44],[30,51],[44,45],[57,33],[66,16]]:[[92,-108],[110,-80],[105,-56],[93,-36],[76,-18],[49,-5]];
    for(let i=0;i<ends.length;i++){
        const [x,y]=ends[i];
        c.beginPath();c.moveTo(1,0);c.bezierCurveTo(x*.25,y*.13,x*.58,y*.67,x,y);
        c.strokeStyle='rgba(105,156,188,.66)';c.lineWidth=.55;c.stroke();
        c.translate(-.5,-.7);c.strokeStyle='rgba(255,255,255,.95)';c.lineWidth=.7;c.stroke();c.translate(.5,.7);
    }
    c.strokeStyle='rgba(126,176,202,.47)';c.lineWidth=.5;
    if(lower){c.beginPath();c.moveTo(12,15);c.bezierCurveTo(29,12,43,18,62,13);c.moveTo(19,33);c.bezierCurveTo(34,26,44,33,55,32);c.stroke();}
    else{
        for(const [x,y,ex,ey] of [[22,-27,93,-44],[38,-46,100,-65]]){
            c.beginPath();c.moveTo(x,y);c.bezierCurveTo(x+24,y+14,ex-19,ey-2,ex,ey);c.stroke();
        }
        c.beginPath();c.moveTo(57,-65);c.quadraticCurveTo(80,-65,104,-84);c.stroke();
    }
    // Overlapping translucent facets catch the light without making the wings opaque.
    const facets=lower
        ? [[[3,3],[61,11],[48,27],[20,27]],[[9,12],[51,33],[29,47],[19,34]]]
        : [[[8,-12],[53,-68],[89,-97],[70,-48]],[[11,-8],[70,-48],[103,-64],[77,-28]],[[6,-3],[77,-28],[91,-34],[48,-6]]];
    for(let i=0;i<facets.length;i++){
        const pts=facets[i];c.beginPath();pts.forEach(([x,y],n)=>n?c.lineTo(x,y):c.moveTo(x,y));c.closePath();
        const sheen=c.createLinearGradient(0,0,94,lower?45:-90);
        sheen.addColorStop(0,'rgba(255,255,255,0)');sheen.addColorStop(.48,'rgba(255,255,255,.60)');sheen.addColorStop(.62,'rgba(232,248,255,.06)');sheen.addColorStop(1,'rgba(255,255,255,.40)');
        c.fillStyle=sheen;c.fill();
    }
    if(!lower){
        c.strokeStyle='rgba(255,255,255,.82)';c.lineWidth=1.25;c.beginPath();c.moveTo(23,-41);c.bezierCurveTo(48,-66,72,-87,95,-103);c.stroke();
        for(const [px,py] of [[92,-95],[102,-75],[98,-55],[85,-35],[65,-18]]){
            halo(c,px,py,5,'#ffffff',.7);c.fillStyle='#fff';c.beginPath();c.ellipse(px,py,1.15,1.85,.5,0,FULL);c.fill();
        }
    }
    const rand=rng(seed);
    for(let i=0;i<105;i++){
        const x=rand()*110,y=lower?rand()*54:-rand()*100;
        c.fillStyle=i%4?'rgba(255,255,255,.42)':'rgba(133,188,219,.16)';c.beginPath();c.arc(x,y,.2+rand()*.65,0,FULL);c.fill();
    }
    c.restore();
    shape(c);c.strokeStyle='rgba(255,255,255,.87)';c.lineWidth=.42;c.translate(-.6,-.6);c.stroke();c.restore();
}
function butterfly(c,x,y,scale,angle) {
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
    halo(c,0,-20,116,'#edf8ff',.23);
    for(const side of [-1,1]){
        c.save();c.scale(side===-1?-.90:1,side===-1?1.03:1);
        wing(c,true,92+side);wing(c,false,621+side);c.restore();
    }
    const g=c.createLinearGradient(-2,0,3,0);g.addColorStop(0,'#aabfc9');g.addColorStop(.5,'#e7edf0');g.addColorStop(1,'#8aa7b8');
    c.fillStyle=g;c.beginPath();c.ellipse(0,5,2,22,.1,0,FULL);c.fill();
    c.fillStyle='#9bb3bf';c.beginPath();c.ellipse(0,-15,2.1,2.6,0,0,FULL);c.fill();
    c.strokeStyle='rgba(128,157,173,.7)';c.lineWidth=.65;c.lineCap='round';
    c.beginPath();c.moveTo(-1,-17);c.quadraticCurveTo(-8,-32,-16,-36);c.moveTo(1,-17);c.quadraticCurveTo(5,-33,14,-38);c.stroke();
    glint(c,79,-67,3.2,.95);glint(c,-53,-58,2.7,.9);glint(c,38,37,2.1,.8);
    c.restore();
}
function leaf(c,x,y,angle,size) {
    c.save();c.translate(x,y);c.rotate(angle);
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-size*.62,-size*.45,-size*.28,-size*.84,0,-size);
    c.bezierCurveTo(size*.44,-size*.6,size*.42,-size*.18,0,0);
    c.fillStyle='rgba(193,218,232,.38)';c.fill();c.strokeStyle='rgba(145,175,191,.37)';c.lineWidth=.5;c.stroke();
    c.beginPath();c.moveTo(0,0);c.lineTo(0,-size*.83);c.stroke();c.restore();
}
function bloom(c,x,y,scale,angle) {
    c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
    for(let i=0;i<5;i++){
        c.save();c.rotate(i*FULL/5);
        c.beginPath();c.moveTo(0,2);c.bezierCurveTo(-5,-7,-7,-19,0,-25);c.bezierCurveTo(6,-15,9,-5,0,2);
        const g=c.createLinearGradient(0,0,0,-25);g.addColorStop(0,'#dfebf0');g.addColorStop(.5,'#fffefa');g.addColorStop(1,'#fff');
        c.fillStyle=g;c.fill();c.lineWidth=.55;c.strokeStyle='rgba(169,190,199,.45)';c.stroke();
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(2,-9,0,-19);c.strokeStyle='rgba(168,194,205,.22)';c.stroke();c.restore();
    }
    for(let i=0;i<5;i++){
        const a=i*FULL/5;c.strokeStyle='#d5c9ad';c.lineWidth=.5;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*5,Math.sin(a)*5);c.stroke();
        c.fillStyle='#d0bf9d';c.beginPath();c.arc(Math.cos(a)*5,Math.sin(a)*5,.8,0,FULL);c.fill();
    }c.restore();
}
function sprig(c,x,y,scale,angle) {
    c.save();c.translate(x,y);c.scale(scale,scale);c.rotate(angle);
    c.strokeStyle='rgba(159,181,185,.49)';c.lineWidth=.7;
    c.beginPath();c.moveTo(0,0);c.bezierCurveTo(10,-30,-13,-74,3,-116);c.stroke();
    for(const [lx,ly,a,z] of [[1,-22,.9,20],[-2,-41,-.8,23],[-3,-68,.8,17],[0,-88,-.65,16]]){
        leaf(c,lx,ly,a,z);
    }
    bloom(c,-2,-54,.75,-.4);bloom(c,3,-112,.48,.3);
    c.restore();
}
let paperTile;
function paper(c,W,H) {
    if(!paperTile){paperTile=document.createElement('canvas');paperTile.width=paperTile.height=160;const p=paperTile.getContext('2d'),im=p.createImageData(160,160),rand=rng(977);
        for(let i=0;i<im.data.length;i+=4){const light=rand()>.43;im.data.set(light?[255,255,255,Math.floor(rand()*33)]:[123,164,188,Math.floor(rand()*13)],i)}p.putImageData(im,0,0);}
    c.fillStyle=c.createPattern(paperTile,'repeat');c.fillRect(0,0,W,H);
}
export function drawMoonlightButterfly(c,W,H,theme) {
    if(theme.deco!=='moonlight_butterfly')return false;
    c.save();try{
        const s=theme.decorationScale || Math.min(W,H)/570;
        const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#eaf5fc');g.addColorStop(.24,'#fcfdff');g.addColorStop(.65,'#fffefa');g.addColorStop(1,'#e4f2fc');
        c.fillStyle=theme.backgroundOverride||g;c.fillRect(0,0,W,H);
        if(!theme.backgroundOverride){
            halo(c,0,0,260*s,'#b7def5',.33);halo(c,W,H,235*s,'#bfdff5',.48);
            halo(c,W,H*.1,160*s,'#cfe9fc',.36);halo(c,0,H*.8,150*s,'#c9e6f8',.3);
        }
        paper(c,W,H);
        // Fine threads of pearl light follow the margins, clear of the prose.
        c.strokeStyle='rgba(225,215,192,.46)';c.lineWidth=.65*s;
        c.beginPath();c.moveTo(W*.38,40*s);c.bezierCurveTo(W*.66,-28*s,W*.84,75*s,W-26*s,122*s);
        c.bezierCurveTo(W+8*s,154*s,W-34*s,171*s,W-22*s,210*s);c.stroke();
        c.beginPath();c.moveTo(26*s,187*s);c.bezierCurveTo(61*s,H*.5,-14*s,H*.72,35*s,H-98*s);
        c.bezierCurveTo(90*s,H+8*s,W*.48,H-21*s,W*.63,H-57*s);c.stroke();
        const rand=rng(9097);
        for(let i=0;i<115;i++){
            const x=rand()*W,y=rand()*H;
            if(x>W*.09&&x<W*.91&&y>155*s&&y<H-150*s)continue;
            const r=(.3+rand()*.65)*s;halo(c,x,y,r*5,'#d0e9fa',.44);
            c.fillStyle='rgba(255,255,255,.9)';c.beginPath();c.arc(x,y,r,0,FULL);c.fill();
        }
        for(const [x,y,r] of [[W*.43,29*s,3],[W*.61,32*s,2.5],[W*.79,67*s,2.2],[W-29*s,150*s,3],[25*s,H*.63,3],[49*s,H-74*s,3],[W*.3,H-30*s,3.5],[W*.49,H-36*s,2.3]])glint(c,x,y,r*s);
        sprig(c,31*s,220*s,s*.83,.02);sprig(c,W-144*s,H-29*s,s*.87,1.05);
        sprig(c,W-26*s,H-41*s,s*.68,.05);
        butterfly(c,112*s,127*s,.88*s,.20);
        butterfly(c,W-67*s,108*s,.35*s,.34);
        butterfly(c,W-109*s,H-80*s,.66*s,-.28);
    }finally{c.restore();}
    return true;
}
