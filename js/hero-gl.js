// Transição WebGL do hero: dissolução com displacement por ruído + separação cromática (RGB split).
// WebGL1 puro (sem biblioteca). Se algo falhar, retorna null e o site usa o wipe em CSS.
const VERT = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FRAG = `precision highp float;varying vec2 v;uniform sampler2D a,b;uniform float t,ar;
vec2 fit(vec2 uv){vec2 q=uv-.5;float r=ar/1.5;if(r>1.)q.x*=r;else q.y/=r;return q+.5;}
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
vec3 pick(sampler2D s,vec2 uv){vec2 u=fit(uv);vec3 c=texture2D(s,vec2(u.x,1.-u.y)).rgb;float m=step(0.,u.x)*step(u.x,1.)*step(0.,u.y)*step(u.y,1.);return mix(vec3(.051),c,m);}
vec3 split(sampler2D s,vec2 uv,float k){return vec3(pick(s,uv+vec2(k,0.)).r,pick(s,uv).g,pick(s,uv-vec2(k,0.)).b);}
void main(){
  float e=t*t*(3.-2.*t);
  float front=v.x*.6+n(v*vec2(4.,3.)+vec2(0.,e*2.))*.4;
  float s=e*1.4-.2;
  float m=1.-smoothstep(s-.2,s,front);
  float band=m*(1.-m)*4.;
  vec2 d=(vec2(n(v*6.+1.),n(v*6.+7.))-.5)*.14*band;
  float k=.014*band;
  vec3 ca=split(a,v+d*m,k), cb=split(b,v-d*(1.-m),k);
  gl_FragColor=vec4(mix(ca,cb,m),1.);
}`;

const loadImage = url => new Promise((resolve, reject) => {
  const img = new Image(); img.decoding = 'async';
  img.onload = () => resolve(img); img.onerror = reject; img.src = url;
});

export function createHeroGL(frame, {duration = 950} = {}) {
  const canvas = document.createElement('canvas');
  canvas.className = 'lighttable-gl'; canvas.setAttribute('aria-hidden', 'true');
  const gl = canvas.getContext('webgl', {antialias: false, alpha: false, premultipliedAlpha: false});
  if (!gl) return null;
  const compile = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
  const vs = compile(gl.VERTEX_SHADER, VERT), fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) return null;
  const program = gl.createProgram();
  gl.attachShader(program, vs); gl.attachShader(program, fs); gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(program, 'p');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uT = gl.getUniformLocation(program, 't'), uAr = gl.getUniformLocation(program, 'ar');
  gl.uniform1i(gl.getUniformLocation(program, 'a'), 0);
  gl.uniform1i(gl.getUniformLocation(program, 'b'), 1);

  const textures = new Map();
  const texture = async url => {
    if (textures.has(url)) return textures.get(url);
    const img = await loadImage(url);
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
    for (const [k, val] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, val);
    textures.set(url, tex);
    return tex;
  };
  const bind = (unit, tex) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); };

  const resize = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(frame.clientWidth * dpr), h = Math.round(frame.clientHeight * dpr);
    if (w && h && (canvas.width !== w || canvas.height !== h)) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform1f(uAr, canvas.width / canvas.height);
  };
  const draw = t => { resize(); gl.uniform1f(uT, t); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };

  let lost = false, token = 0, frameId = 0;
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); lost = true; });
  frame.append(canvas);

  // Retorna null se não puder animar (o chamador usa o fallback); senão, uma Promise.
  // `commit` roda ao fim: é onde o <img> real recebe a nova foto, antes de o canvas sumir.
  function go(fromUrl, toUrl, commit) {
    if (lost || gl.isContextLost()) return null;
    const mine = ++token;
    cancelAnimationFrame(frameId);
    return Promise.all([texture(fromUrl), texture(toUrl)]).then(([a, b]) => new Promise(resolve => {
      if (mine !== token) return resolve(false);
      bind(0, a); bind(1, b);
      canvas.classList.add('on');
      const start = performance.now();
      const step = now => {
        if (mine !== token) return resolve(false);
        const t = Math.min(1, (now - start) / duration);
        draw(t);
        if (t < 1) { frameId = requestAnimationFrame(step); return; }
        Promise.resolve(commit?.()).finally(() => { if (mine === token) canvas.classList.remove('on'); resolve(true); });
      };
      frameId = requestAnimationFrame(step);
    })).catch(() => { if (mine === token) { canvas.classList.remove('on'); commit?.(); } return false; });
  }
  return {go, canvas};
}
