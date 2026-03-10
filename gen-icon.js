const zlib = require('zlib');
const fs = require('fs');

// ── PNG helpers ────────────────────────────────────────────────────
function crc32(buf) {
    let c = 0xffffffff;
    for (const b of buf) { c ^= b; for (let i = 0; i < 8; i++) c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0); }
    return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data) {
    const t = Buffer.from(type), len = Buffer.alloc(4); len.writeUInt32BE(data.length);
    const cb = Buffer.concat([t, data]), crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(cb));
    return Buffer.concat([len, t, data, crc]);
}
function encodePng(px, W, H) {
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(W, 0); ihdr.writeUInt32BE(H, 4); ihdr[8] = 8; ihdr[9] = 6;
    const rows = [];
    for (let y = 0; y < H; y++) {
        rows.push(0);
        for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; rows.push(px[i], px[i+1], px[i+2], px[i+3]); }
    }
    return Buffer.concat([
        Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
        pngChunk('IHDR', ihdr),
        pngChunk('IDAT', zlib.deflateSync(Buffer.from(rows))),
        pngChunk('IEND', Buffer.alloc(0))
    ]);
}

// ── Drawing primitives ─────────────────────────────────────────────
function makeCanvas(W, H, bgR=255, bgG=255, bgB=255, bgA=255) {
    const px = new Uint8Array(W * H * 4);
    for (let i = 0; i < W * H; i++) {
        px[i*4]=bgR; px[i*4+1]=bgG; px[i*4+2]=bgB; px[i*4+3]=bgA;
    }
    function setpx(x, y, r=51, g=51, b=51, alpha=255) {
        x = Math.round(x); y = Math.round(y);
        if (x < 0 || x >= W || y < 0 || y >= H) return;
        const i = (y * W + x) * 4;
        const a = alpha / 255;
        px[i]   = Math.round(px[i]   * (1-a) + r * a);
        px[i+1] = Math.round(px[i+1] * (1-a) + g * a);
        px[i+2] = Math.round(px[i+2] * (1-a) + b * a);
        px[i+3] = Math.min(255, px[i+3] + alpha);
    }
    function disk(cx, cy, r, cr=51, cg=51, cb=51) {
        for (let y = Math.floor(cy-r); y <= Math.ceil(cy+r); y++)
            for (let x = Math.floor(cx-r); x <= Math.ceil(cx+r); x++)
                if ((x-cx)**2 + (y-cy)**2 <= r*r) setpx(x, y, cr, cg, cb);
    }
    function line(x0, y0, x1, y1, t=5, cr=51, cg=51, cb=51) {
        const dx=x1-x0, dy=y1-y0, len=Math.sqrt(dx*dx+dy*dy)||1;
        const steps = Math.ceil(len * 4);
        for (let i = 0; i <= steps; i++) disk(x0+dx*i/steps, y0+dy*i/steps, t/2, cr, cg, cb);
    }
    function rrect(x, y, w, h, rx, t=5, cr=51, cg=51, cb=51) {
        line(x+rx, y,   x+w-rx, y,   t, cr, cg, cb);
        line(x+rx, y+h, x+w-rx, y+h, t, cr, cg, cb);
        line(x,    y+rx, x,    y+h-rx, t, cr, cg, cb);
        line(x+w,  y+rx, x+w,  y+h-rx, t, cr, cg, cb);
        const segs = 24;
        const corners = [
            [x+w-rx, y+rx,    -Math.PI/2,       0          ],
            [x+w-rx, y+h-rx,   0,                Math.PI/2  ],
            [x+rx,   y+h-rx,   Math.PI/2,        Math.PI    ],
            [x+rx,   y+rx,     Math.PI,          3*Math.PI/2],
        ];
        for (const [cx, cy, a0, a1] of corners)
            for (let i = 0; i <= segs; i++) {
                const a = a0 + (a1-a0)*i/segs;
                for (let dr = -t/2; dr <= t/2; dr += 0.4)
                    setpx(cx+(rx+dr)*Math.cos(a), cy+(rx+dr)*Math.sin(a), cr, cg, cb);
            }
    }
    function arc(cx, cy, r, a0, a1, t=5, cr=51, cg=51, cb=51) {
        const steps = Math.ceil(Math.abs(a1-a0) * r * 4);
        for (let i = 0; i <= steps; i++) {
            const a = a0 + (a1-a0)*i/steps;
            disk(cx+r*Math.cos(a), cy+r*Math.sin(a), t/2, cr, cg, cb);
        }
    }
    function arrowhead(cx, cy, angle, size=9, cr=51, cg=51, cb=51) {
        const a1=angle+2.5, a2=angle-2.5;
        const ax=cx+size*Math.cos(angle), ay=cy+size*Math.sin(angle);
        const bx=cx+size*Math.cos(a1),   by=cy+size*Math.sin(a1);
        const ex=cx+size*Math.cos(a2),   ey=cy+size*Math.sin(a2);
        function sign(p1x,p1y,p2x,p2y,p3x,p3y){return(p1x-p3x)*(p2y-p3y)-(p2x-p3x)*(p1y-p3y);}
        const minY=Math.min(ay,by,ey)-1, maxY=Math.max(ay,by,ey)+1;
        for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++)
            for (let x = 0; x < W; x++) {
                const d1=sign(x,y,ax,ay,bx,by), d2=sign(x,y,bx,by,ex,ey), d3=sign(x,y,ex,ey,ax,ay);
                const hasNeg=(d1<0)||(d2<0)||(d3<0), hasPos=(d1>0)||(d2>0)||(d3>0);
                if (!(hasNeg && hasPos)) setpx(x, y, cr, cg, cb);
            }
    }
    return { px, line, rrect, arc, arrowhead, disk };
}

// ── ICON  64×64 (transparent bg) ──────────────────────────────────
{
    const { px, line, rrect, arc, arrowhead } = makeCanvas(64, 64, 0, 0, 0, 0);

    rrect(3, 6, 24, 50, 4, 5);
    line(10, 52, 20, 52, 4);

    rrect(32, 36, 30, 20, 4, 5);
    line(36, 40, 36, 52, 4);

    const acx=38, acy=24, ar=18, endA=Math.PI*2-0.15;
    arc(acx, acy, ar, Math.PI+0.45, endA, 5);
    arrowhead(acx+ar*Math.cos(endA), acy+ar*Math.sin(endA), endA+Math.PI/2, 9);

    const png = encodePng(px, 64, 64);
    fs.writeFileSync('d:/Sandbox/LandscapeOnly/src/ScreenOrientation.icon.png', png);
    fs.writeFileSync('d:/Sandbox/LandscapeOnly/src/ScreenOrientation.icon.dark.png', png);
    console.log('Icon written:', png.length, 'bytes');
}

// ── TILE  256×192 (white bg) ───────────────────────────────────────
{
    const W = 256, H = 192;
    const { px, line, rrect, arc, arrowhead } = makeCanvas(W, H, 255, 255, 255, 255);

    // Portrait phone — left side, x 22..78, y 18..148
    const pp = { x:22, y:18, w:56, h:130, rx:7, t:5 };
    rrect(pp.x, pp.y, pp.w, pp.h, pp.rx, pp.t);
    // home bar
    line(pp.x+10, pp.y+pp.h-8, pp.x+pp.w-10, pp.y+pp.h-8, 4);
    // content lines inside portrait
    for (let i = 0; i < 4; i++)
        line(pp.x+10, pp.y+30+i*16, pp.x+pp.w-10, pp.y+30+i*16, 3);

    // Landscape phone — right side, x 150..240, y 90..158
    const lp = { x:150, y:92, w:90, h:56, rx:7, t:5 };
    rrect(lp.x, lp.y, lp.w, lp.h, lp.rx, lp.t);
    // side bar
    line(lp.x+10, lp.y+10, lp.x+10, lp.y+lp.h-10, 4);
    // content lines inside landscape
    for (let i = 0; i < 3; i++)
        line(lp.x+22, lp.y+14+i*13, lp.x+lp.w-10, lp.y+14+i*13, 3);

    // Large curved arrow from portrait top-right to landscape top
    const acx=116, acy=52, ar=42, endA=Math.PI*2-0.2;
    arc(acx, acy, ar, Math.PI+0.5, endA, 5);
    arrowhead(acx+ar*Math.cos(endA), acy+ar*Math.sin(endA), endA+Math.PI/2, 12);

    const png = encodePng(px, W, H);
    fs.writeFileSync('d:/Sandbox/LandscapeOnly/src/ScreenOrientation.tile.png', png);
    fs.writeFileSync('d:/Sandbox/LandscapeOnly/src/ScreenOrientation.tile.dark.png', png);
    console.log('Tile  written:', png.length, 'bytes');
}
