// 1.1.14 themes: all decoration stays in the outer margins. The shared renderer
// owns text, sizing and background overrides, including cards with long text.
export function drawAdditionalDecoration(ctx, W, H, theme) {
    const draw = DECORATIONS[theme.deco];
    if (!draw) return false;
    ctx.save();
    try { draw(ctx, W, H, theme); }
    finally { ctx.restore(); }
    return true;
}

function cinemaTicket(ctx, W, H, theme) {
    const inset = 14;
    const textInset = Math.round(W * 0.085);
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 1.2;
    ctx.strokeRect(inset, inset, W - inset * 2, H - inset * 2);
    ctx.lineWidth = 0.6;
    ctx.globalAlpha = 0.45;
    ctx.strokeRect(inset + 5, inset + 5, W - inset * 2 - 10, H - inset * 2 - 10);
    ctx.globalAlpha = 0.7;
    ctx.setLineDash([3, 5]);
    for (const y of [50, H - 57]) {
        ctx.beginPath();
        ctx.moveTo(inset + 10, y); ctx.lineTo(W - inset - 10, y);
        ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    ctx.fillStyle = theme.accent;
    ctx.font = '700 11px sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText('C I N E M A', textInset, 36);
    ctx.font = '9px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('A SCENE TO KEEP', W - textInset, 36);

    // Perforated edges and small punch holes evoke a printed admission ticket.
    ctx.globalAlpha = 0.48;
    ctx.fillStyle = theme.accent;
    for (let y = 70; y < H - 76; y += 14) {
        for (const x of [inset + 6, W - inset - 6]) {
            ctx.beginPath(); ctx.arc(x, y, 1, 0, Math.PI * 2); ctx.fill();
        }
    }
    ctx.globalAlpha = 0.75;
    for (const y of [50, H - 57]) {
        for (const x of [inset, W - inset]) {
            ctx.beginPath(); ctx.arc(x, y, 4, 0, Math.PI * 2); ctx.stroke();
        }
    }
    // Barcode sits below the metadata baseline, outside the text area.
    ctx.globalAlpha = 0.55;
    for (let i = 0, x = W - textInset - 74; i < 28; i++) {
        const width = i % 4 === 0 ? 2 : 1;
        ctx.fillRect(x, H - 24, width, 8);
        x += width + (i % 3 === 0 ? 2 : 1);
    }
}

function velvetCurtain(ctx, W, H, theme) {
    const edge = Math.round(W * 0.057);
    // Individual narrow folds keep the center flat and quiet for reading.
    for (const side of [0, 1]) {
        ctx.save();
        if (side) { ctx.translate(W, 0); ctx.scale(-1, 1); }
        const shade = ctx.createLinearGradient(0, 0, edge, 0);
        shade.addColorStop(0, '#100e15');
        shade.addColorStop(0.3, theme.accent2);
        shade.addColorStop(0.52, '#351b2b');
        shade.addColorStop(0.73, theme.accent2);
        shade.addColorStop(1, 'rgba(62,26,45,0)');
        ctx.fillStyle = shade;
        ctx.fillRect(0, 0, edge, H);
        ctx.strokeStyle = theme.accent;
        ctx.globalAlpha = 0.4;
        ctx.lineWidth = 0.8;
        ctx.beginPath(); ctx.moveTo(edge + 5, 15); ctx.lineTo(edge + 5, H - 15); ctx.stroke();
        ctx.restore();
    }
    // A shallow scalloped valance stays above the shared 60px text margin.
    ctx.fillStyle = theme.accent2;
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(W, 0); ctx.lineTo(W, 12);
    ctx.bezierCurveTo(W * 0.83, 42, W * 0.69, 42, W * 0.5, 17);
    ctx.bezierCurveTo(W * 0.31, 42, W * 0.17, 42, 0, 12);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.7;
    ctx.strokeStyle = theme.accent;
    ctx.lineWidth = 0.9;
    ctx.beginPath(); ctx.moveTo(0, 16);
    ctx.bezierCurveTo(W * 0.17, 46, W * 0.31, 46, W * 0.5, 21);
    ctx.bezierCurveTo(W * 0.69, 46, W * 0.83, 46, W, 16);
    ctx.stroke();
    ctx.globalAlpha = 0.9;
    ctx.fillStyle = theme.accent;
    ctx.beginPath();
    ctx.moveTo(W / 2, 23); ctx.lineTo(W / 2 + 3, 29);
    ctx.lineTo(W / 2, 35); ctx.lineTo(W / 2 - 3, 29);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 0.45;
    ctx.beginPath(); ctx.moveTo(W * 0.085, H - 16); ctx.lineTo(W * 0.915, H - 16); ctx.stroke();
}

function blueTile(ctx, W, H, theme) {
    const tile = 20;
    function motif(x, y, rotation = 0) {
        ctx.save();
        ctx.translate(x, y); ctx.rotate(rotation);
        ctx.strokeStyle = theme.accent2;
        ctx.lineWidth = 0.65;
        ctx.strokeRect(-tile / 2, -tile / 2, tile, tile);
        ctx.fillStyle = theme.accent;
        ctx.globalAlpha = 0.85;
        for (let i = 0; i < 4; i++) {
            ctx.rotate(Math.PI / 2);
            ctx.beginPath(); ctx.moveTo(0, 0);
            ctx.quadraticCurveTo(-7, -7, 0, -8);
            ctx.quadraticCurveTo(7, -7, 0, 0);
            ctx.fill();
        }
        ctx.fillStyle = theme.accent2;
        ctx.beginPath(); ctx.arc(0, 0, 1.7, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
    }
    // Equal spacing closes each edge cleanly for all four card ratios.
    const nx = Math.max(2, Math.round((W - 24) / 24));
    const ny = Math.max(2, Math.round((H - 24) / 24));
    for (let i = 0; i <= nx; i++) {
        const x = 12 + (W - 24) * i / nx;
        motif(x, 12); motif(x, H - 12);
    }
    for (let i = 1; i < ny; i++) {
        const y = 12 + (H - 24) * i / ny;
        motif(12, y); motif(W - 12, y);
    }
    ctx.globalAlpha = 0.48;
    ctx.strokeStyle = theme.accent2;
    ctx.lineWidth = 0.8;
    ctx.strokeRect(27, 27, W - 54, H - 54);
}

const DECORATIONS = {
    cinema_ticket: cinemaTicket,
    velvet_curtain: velvetCurtain,
    blue_tile: blueTile,
};
