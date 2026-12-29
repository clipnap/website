'use client';
import type { MotionValue } from 'motion/react';
import { useEffect, useRef } from 'react';

import { feed } from './smooth';

const vertex = 'attribute vec2 p;varying vec2 v;void main(){v=p;gl_Position=vec4(p,0.,1.);}';

// One lit sphere with craters. The light sits to the left and slightly behind, so the lit part is the letter C.
const fragment = `precision highp float;varying vec2 v;uniform vec3 light;uniform float px;uniform vec2 spin;
vec3 hash(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float bowls(vec3 q){vec3 c=floor(q),f=fract(q);float h=0.;
for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(x,y,z),r=hash(c+g);
float s=.12+.3*r.x*r.y,d=length(g+.2+.6*r-f)/s;h+=(d<1.?d*d*d*d-1.:0.)*s*.8+.3*s*exp(-28.*(d-1.)*(d-1.));}return h;}
vec3 turn(vec3 n){float a=cos(spin.y),b=sin(spin.y);n=vec3(n.x,a*n.y-b*n.z,b*n.y+a*n.z);a=cos(spin.x);b=sin(spin.x);return vec3(a*n.x-b*n.z,n.y,b*n.x+a*n.z);}
float height(vec3 n){n=turn(n);return bowls(n*2.3+4.)*.55+bowls(n*5.1+9.)*.22;}
vec3 ball(vec2 p){return vec3(p,sqrt(max(0.,1.-dot(p,p))));}
void main(){float r=length(v);if(r>1.){gl_FragColor=vec4(0.);return;}
vec3 n=ball(v);float e=.012,h=height(n);
vec3 t=normalize(cross(vec3(0.,1.,0.),n)+vec3(1e-4,0.,0.)),b=cross(n,t);
vec3 m=normalize(n-.2*(t*(height(normalize(n+t*e))-h)+b*(height(normalize(n+b*e))-h))/e*.55);
float lit=max(0.,dot(m,light))*smoothstep(-.08,.25,dot(n,light));
vec3 night=vec3(.145,.105,.17)+.03*h,rose=vec3(.85,.24,.44),day=mix(vec3(.93,.66,.76),vec3(.985,.96,.975),smoothstep(.12,.6,lit))*(1.+.5*h);
vec3 c=mix(night,mix(rose,day,smoothstep(.0,.3,lit)),smoothstep(0.,.16,lit));
gl_FragColor=vec4(c,1.)*smoothstep(1.,1.-px,r);}`;

/**
 * The light follows the pointer and dragging turns the moon. It fills up as the visitor scrolls, or as `phase` (0 to 1) and
 * `turn` say. Without WebGL the flat crescent stays.
 */
export function Moon({ className, phase, turn }: { className?: string; phase?: MotionValue<number>; turn?: MotionValue<number> }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    // Not drawn on this screen, so do not start the graphics chip for it.
    if (!canvas.clientWidth) return;
    const gl = canvas.getContext('webgl', { premultipliedAlpha: true, antialias: false });
    if (!gl) return;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(program, 0, 'p');
    gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
    const light = gl.getUniformLocation(program, 'light');
    const px = gl.getUniformLocation(program, 'px');
    const spin = gl.getUniformLocation(program, 'spin');

    // Phones draw it once: redrawing it during every scroll is too much for them.
    const still = matchMedia(`(prefers-reduced-motion: reduce), ${feed}`).matches;
    const goal = { x: 0, y: 0, full: 0, turn: 0, tip: 0 };
    const now = { ...goal };
    let frame = 0;
    let scrolled = scrollY;

    const draw = () => {
      const [x, y, z] = [-0.92 + now.x * 0.4, 0.34 - now.y * 0.45, -0.12 + now.full * 1.3 + now.x * 0.12];
      const size = Math.hypot(x, y, z);
      gl.uniform3f(light, x / size, y / size, z / size);
      gl.uniform2f(spin, now.turn, now.tip);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    // Runs only until the moon has caught up, so it costs nothing while the page is still.
    const step = () => {
      let left = 0;
      for (const key of ['x', 'y', 'full', 'turn', 'tip'] as const) {
        const gap = goal[key] - now[key];
        now[key] += gap * 0.08;
        left += Math.abs(gap);
      }
      draw();
      frame = left > 0.002 ? requestAnimationFrame(step) : 0;
    };
    const wake = () => {
      frame ||= requestAnimationFrame(step);
    };
    const point = (event: PointerEvent) => {
      goal.x = (event.clientX / innerWidth) * 2 - 1;
      goal.y = (event.clientY / innerHeight) * 2 - 1;
      wake();
    };
    const drag = (event: PointerEvent) => {
      if (!event.buttons || !canvas.hasPointerCapture(event.pointerId)) return;
      goal.turn += (event.movementX / canvas.clientWidth) * 4;
      goal.tip = Math.max(-0.9, Math.min(0.9, goal.tip + (event.movementY / canvas.clientWidth) * 4));
      wake();
    };
    const grab = (event: PointerEvent) => canvas.setPointerCapture(event.pointerId);
    const scroll = () => {
      if (scrollY > innerHeight * 1.2) return;
      goal.turn += (scrollY - scrolled) * 0.0012;
      scrolled = scrollY;
      goal.full = Math.min(1, scrollY / (innerHeight * 0.8));
      wake();
    };
    const resize = new ResizeObserver(() => {
      const size = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 1.5));
      canvas.width = canvas.height = size;
      gl.viewport(0, 0, size, size);
      gl.uniform1f(px, 3 / size);
      draw();
    });
    resize.observe(canvas);
    canvas.style.opacity = '1';
    const told = [
      phase?.on('change', (value) => {
        goal.full = value;
        wake();
      }),
      turn?.on('change', (value) => {
        goal.turn = value;
        wake();
      }),
    ];
    if (phase) goal.full = now.full = phase.get();
    if (!still) {
      addEventListener('pointermove', point, { passive: true });
      if (!phase) addEventListener('scroll', scroll, { passive: true });
      canvas.addEventListener('pointerdown', grab);
      canvas.addEventListener('pointermove', drag);
    }
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      told.forEach((stop) => stop?.());
      removeEventListener('pointermove', point);
      removeEventListener('scroll', scroll);
    };
  }, []);

  return (
    <div aria-hidden="true" className={className}>
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full">
        <circle cx="50" cy="50" r="49.5" fill="#251b2b" />
        <path d="M62 1.9A49.5 49.5 0 1 0 62 98.1A56 56 0 0 1 62 1.9Z" fill="#f7f2f8" />
      </svg>
      <canvas ref={ref} className="absolute inset-0 size-full cursor-grab touch-pan-y rounded-full opacity-0 transition-opacity duration-500 active:cursor-grabbing" />
    </div>
  );
}
