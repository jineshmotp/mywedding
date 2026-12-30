import gsap from 'gsap';

/** A drawing that is drawn on the page: first the pencil lines, each at its own moment, then the colour. */
export interface Pen {
  el: HTMLCanvasElement;
  load: () => void;
  /** Draws, or rubs out, up to this point at the speed of a hand. */
  to: (p: number, seconds?: number) => void;
  /** Shows this state at once. */
  now: (p: number) => void;
  /** What belongs to the drawing, such as the steps it sits on: it comes and goes together with it. */
  follow: (parts: HTMLElement[]) => void;
  drop: () => void;
}

/** Seconds for a whole drawing, and for rubbing it out. */
const DRAW = 1.9;
const RUB = 0.45;

const VERTEX = `#version 300 es
out vec2 at;
void main() { vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0; at = vec2(c.x, 1.0 - c.y); gl_Position = vec4(c * 2.0 - 1.0, 0.0, 1.0); }`;
// The map holds three pictures under each other: the lines, when each is drawn, when the colour arrives.
const FRAGMENT = `#version 300 es
precision mediump float;
in vec2 at; out vec4 colour;
uniform sampler2D paint, map; uniform float lines, wash;
float part(float n) { return texture(map, vec2(at.x, (clamp(at.y, 0.002, 0.998) + n) / 3.0)).r; }
void main() {
  float when = part(1.0), reach = part(2.0);
  float pencil = part(0.0) * smoothstep(when - 0.02, when + 0.05, lines * 1.1 - 0.04);
  float wet = smoothstep(reach - 0.02, reach + 0.13, wash * 1.18 - 0.04);
  pencil *= 1.0 - wet; // the paintings carry their own outlines
  vec4 c = texture(paint, at) * wet;
  c.rgb *= 1.0 - 0.9 * wet * (1.0 - wet);
  colour = vec4(vec3(0.2, 0.1, 0.17) * pencil, pencil) + c * (1.0 - pencil);
}`;

const pictures = new Map<string, Promise<HTMLImageElement>>();
function fetchPicture(url: string) {
  let wait = pictures.get(url);
  if (!wait) {
    const img = new Image();
    img.src = url;
    wait = img.decode().then(() => img);
    wait.catch(() => pictures.delete(url));
    pictures.set(url, wait);
  }
  return wait;
}

/** The same picture, unpacked away from the page, so that handing it to the graphics chip does not hold up a scroll. */
async function unpack(url: string): Promise<HTMLImageElement | ImageBitmap> {
  try {
    const answer = await fetch(url);
    return await createImageBitmap(await answer.blob(), { premultiplyAlpha: 'premultiply', colorSpaceConversion: 'none' });
  } catch {
    return fetchPicture(url);
  }
}

const sizeOf = (img: HTMLImageElement | ImageBitmap) =>
  img instanceof HTMLImageElement ? [img.naturalWidth, img.naturalHeight] : [img.width, img.height];

/** `parts` is the address of the drawing without its ending, for its map; `whole` the finished drawing. */
export function makePen(parts: string, whole: string): Pen {
  const el = document.createElement('canvas');
  el.style.visibility = 'hidden';
  let gl: WebGL2RenderingContext | null = null;
  let render: ((p: number) => void) | null = null;
  let asked = false;
  let gone = false;
  let shown = 0;
  let target = 0;
  let pace = DRAW;

  let company: HTMLElement[] = [];
  const paint = () => {
    const there = render ? Math.min(1, shown * 1.8) : 0;
    company.forEach(part => (part.style.opacity = there.toFixed(3)));
    el.style.visibility = shown > 0.004 && render ? '' : 'hidden';
    if (shown > 0.004) render?.(shown);
  };
  const tick = (_: number, delta: number) => {
    if (!render) return;
    const step = delta / 1000 / (target > shown ? pace : RUB);
    shown = target > shown ? Math.min(target, shown + step) : Math.max(target, shown - step);
    paint();
    if (shown === target) gsap.ticker.remove(tick);
  };

  /** Without WebGL the finished drawing simply fades in. */
  const plain = async () => {
    const img = await fetchPicture(whole);
    if (gone) return;
    el.width = img.naturalWidth;
    el.height = img.naturalHeight;
    const pen = el.getContext('2d');
    if (!pen) return;
    render = p => {
      pen.clearRect(0, 0, el.width, el.height);
      pen.globalAlpha = p;
      pen.drawImage(img, 0, 0);
    };
  };

  const setUp = (colours: HTMLImageElement | ImageBitmap, map: HTMLImageElement | ImageBitmap) => {
    const g = gl!;
    const program = g.createProgram()!;
    for (const [kind, source] of [[g.VERTEX_SHADER, VERTEX], [g.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = g.createShader(kind)!;
      g.shaderSource(shader, source);
      g.compileShader(shader);
      g.attachShader(program, shader);
    }
    g.linkProgram(program);
    if (!g.getProgramParameter(program, g.LINK_STATUS)) return false;
    g.useProgram(program);
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    [colours, map].forEach((img, unit) => {
      g.activeTexture(g.TEXTURE0 + unit);
      g.bindTexture(g.TEXTURE_2D, g.createTexture());
      if (unit) g.texImage2D(g.TEXTURE_2D, 0, g.R8, g.RED, g.UNSIGNED_BYTE, img);
      else g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, img);
      for (const side of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, side, g.CLAMP_TO_EDGE);
      for (const size of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, size, g.LINEAR);
    });
    g.uniform1i(g.getUniformLocation(program, 'map'), 1);
    const lines = g.getUniformLocation(program, 'lines');
    const wash = g.getUniformLocation(program, 'wash');
    [el.width, el.height] = sizeOf(colours);
    g.viewport(0, 0, el.width, el.height);
    render = p => {
      g.uniform1f(lines, Math.min(1, p / 0.64));
      g.uniform1f(wash, Math.max(0, (p - 0.36) / 0.64));
      g.drawArrays(g.TRIANGLES, 0, 3);
    };
    return true;
  };

  const load = () => {
    if (asked) return;
    asked = true;
    void Promise.all([unpack(whole), unpack(`${parts}_map.webp`)])
      .then(async ([colours, map]) => {
        if (gone) return;
        gl = el.getContext('webgl2', { premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true });
        const fits = gl && sizeOf(map)[1] <= gl.getParameter(gl.MAX_TEXTURE_SIZE);
        if (!fits || !setUp(colours, map)) {
          // This canvas may already belong to WebGL, so the finished drawing is laid over it by the page itself.
          if (gl) {
            el.style.background = `url(${whole}) 50% 100% / contain no-repeat`;
            render = p => void (el.style.opacity = String(p));
          } else await plain();
        }
        // A phone may take the graphics memory back while the page is away.
        el.addEventListener('webglcontextlost', event => {
          event.preventDefault();
          render = null;
        });
        el.addEventListener('webglcontextrestored', () => {
          if (!gone && setUp(colours, map)) paint();
        });
        if (shown === target) paint();
        else gsap.ticker.add(tick);
      })
      .catch(() => {});
  };

  return {
    el,
    load,
    to: (p, seconds = DRAW) => {
      if (p === target) return;
      target = p;
      pace = seconds;
      if (p > 0) load();
      gsap.ticker.add(tick);
    },
    now: p => {
      target = shown = p;
      if (p > 0) load();
      paint();
    },
    follow: parts => {
      company = parts;
      paint();
    },
    drop: () => {
      gone = true;
      gsap.ticker.remove(tick);
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
      render = null;
    },
  };
}
