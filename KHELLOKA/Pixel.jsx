import { useEffect, useRef } from 'react';

/* Pixel art from rows of text. With no palette, 'X' is a lit cell in
   currentColor; with one, each letter maps to a colour. Drawn as SVG rects
   with crispEdges so it stays hard-edged at any size. All art on this page
   is original and made this way. */
export default function Pixel({ rows, size = 6, palette, className, title }) {
  const w = Math.max(...rows.map(r => r.length));
  const cells = [];
  rows.forEach((row, y) => [...row].forEach((c, x) => {
    const fill = palette ? palette[c] : (c === 'X' ? 'currentColor' : null);
    /* 1.02: a hair of overlap, or scaled cells show seams between them */
    if (fill) cells.push(<rect key={x + '-' + y} x={x} y={y} width="1.02" height="1.02" fill={fill} />);
  }));
  return (
    <svg className={className} viewBox={`0 0 ${w} ${rows.length}`}
         width={size ? w * size : undefined} height={size ? rows.length * size : undefined}
         shapeRendering="crispEdges"
         role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {cells}
    </svg>
  );
}

export const ART = {
  lt: ['...X', '..X.', '.X..', 'X...', '.X..', '..X.', '...X'],
  slash: ['....X', '....X', '...X.', '..X..', '.X...', 'X....', 'X....'],
  gt: ['X...', '.X..', '..X.', '...X', '..X.', '.X..', 'X...'],
  heart: ['.XX.XX.', 'XXXXXXX', 'XXXXXXX', '.XXXXX.', '..XXX..', '...X...'],
  play: ['X....', 'XXX..', 'XXXXX', 'XXX..', 'X....'],
  /* dock icons */
  book: ['XXXX.XXXX', 'X..XXX..X', 'X..XXX..X', 'X..XXX..X', 'X..XXX..X', 'XXXXXXXXX', '....X....'],
  door: ['XXXXXXX', 'X.....X', 'X.....X', 'X...X.X', 'X.....X', 'X.....X', 'XXXXXXX'],
  mail: ['XXXXXXXXX', 'XX.....XX', 'X.X...X.X', 'X..X.X..X', 'X...X...X', 'X.......X', 'XXXXXXXXX'],
  pad: ['.XXXXXXX.', 'XX.XXX.XX', 'X...X.X.X', 'XX.XXX.XX', 'XXX...XXX', 'XX.....XX'],
  /* section-rail marker: a little lander */
  ship: ['..X..', '.XXX.', 'XXXXX', 'XX.XX', 'X...X'],
};

/* Downsample a portrait onto a small canvas, then scale it up with nearest
   neighbour so the card shows chunky pixels instead of a smoothed photo. */
export function PixelPortrait({ src, cells = 48, className, onError }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const img = new Image();
    img.onload = () => {
      const ctx = canvas.getContext('2d');
      const side = Math.min(img.naturalWidth, img.naturalHeight);
      const sx = (img.naturalWidth - side) / 2;
      const sy = Math.max(0, (img.naturalHeight - side) * 0.15);
      ctx.imageSmoothingEnabled = false;
      ctx.clearRect(0, 0, cells, cells);
      ctx.drawImage(img, sx, sy, side, side, 0, 0, cells, cells);
    };
    img.onerror = () => onError?.();
    img.src = src;
    return () => { img.onload = null; img.onerror = null; };
  }, [src, cells, onError]);

  return (
    <canvas
      ref={ref}
      className={className}
      width={cells}
      height={cells}
      aria-hidden="true"
    />
  );
}

/* An original pixel bust, shown only if public/avatar.webp fails to load. It is not
   a likeness of anyone - replace it with your own art when you have it. */
export const BUST = {
  palette: { H: '#2a1d14', S: '#c98d62', D: '#a86f48', E: '#121212', W: '#ffffff', M: '#7a2e2e', K: '#2b2b33', C: '#ceff00' },
  rows: [
    '....HHHHHHHH....',
    '...HHHHHHHHHH...',
    '..HHHHHHHHHHHH..',
    '..HHHSSSSSSHHH..',
    '..HHSSSSSSSSHH..',
    '..HSSSSSSSSSSH..',
    '.DSSEESSSSEESSD.',
    '.DSSEWSSSSEWSSD.',
    '..SSSSSDDSSSSS..',
    '..SSSSSSSSSSSS..',
    '..SSSMWWWWMSSS..',
    '...SSSMMMMSSS...',
    '....SSSSSSSS....',
    '.....DSSSSD.....',
    '..KKKKDSSDKKKK..',
    '.KKKKCKKKKCKKKK.',
    'KKKKKCKKKKCKKKKK',
    'KKKKKKKKKKKKKKKK',
  ],
};
