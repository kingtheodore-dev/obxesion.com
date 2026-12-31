// WebGL layer: lensed black hole, accretion disk, nebula and the "\" blade of light.
window.FXstate = { hole: 0, slash: 0 };
(() => {
  const cv = document.getElementById('gl'), gl = cv.getContext('webgl');
  if (!gl) { cv.remove(); return; }
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); cv.style.display = 'none'; });
  const fs = `precision mediump float;uniform vec2 res;uniform float T,hole,slash,R;
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);
   float a=fract(sin(dot(i,vec2(12.9,78.2)))*4375.5),b=fract(sin(dot(i+vec2(1,0),vec2(12.9,78.2)))*4375.5),
   c=fract(sin(dot(i+vec2(0,1),vec2(12.9,78.2)))*4375.5),d=fract(sin(dot(i+1.,vec2(12.9,78.2)))*4375.5);
   return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);}
  void main(){
   vec2 p=(gl_FragCoord.xy-res*.5)/R; float r=length(p);
   vec3 col=vec3(.025,.015,.06)*n(p*.8+T*.04)*n(p*2.-T*.03)*2.;
   vec2 q=mat2(.73,-.68,.68,.73)*p;
   vec2 e=vec2(q.x,q.y*5.); float d=length(e);
   float swirl=n(vec2(atan(e.y,e.x)*3.-T*2.,d*6.));
   float disk=smoothstep(1.,1.4,d)*smoothstep(3.,1.5,d)*(.35+swirl);
   float ring=.035/(abs(r-1.04)+.025);
   float halo=exp(-abs(r-1.3)*5.)*(.4+n(vec2(atan(p.y,p.x)*4.+T,r*8.)));
   vec3 tint=mix(vec3(1.,.35,.7),vec3(.3,.75,1.),clamp(q.x*.3+.5,0.,1.));
   col+=hole*(tint*(disk+halo*.5)+vec3(.8,.75,1.)*ring*.5);
   if(r<1.&&!(q.y<0.&&disk>.1)) col*=1.-hole;
   float l=abs(p.x+p.y)*.707, fade=smoothstep(3.6,0.,length(p));
   col+=slash*fade*(vec3(1.)*.025/(l+.008)+vec3(.5,.3,1.)*exp(-l*5.));
   gl_FragColor=vec4(col,1.);}`;
  const prog = gl.createProgram();
  [[gl.VERTEX_SHADER, 'attribute vec2 v;void main(){gl_Position=vec4(v,0,1);}'], [gl.FRAGMENT_SHADER, fs]].forEach(([type, src]) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s);
  });
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { cv.remove(); return; }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = k => gl.getUniformLocation(prog, k), U = ['res', 'T', 'hole', 'slash', 'R'].map(u);
  (function draw(now = 0) {
    requestAnimationFrame(draw);
    const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(devicePixelRatio || 1, 1.5);
    if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); gl.viewport(0, 0, cv.width, cv.height); }
    gl.uniform2f(U[0], cv.width, cv.height); gl.uniform1f(U[1], now / 1000);
    gl.uniform1f(U[2], FXstate.hole); gl.uniform1f(U[3], FXstate.slash);
    gl.uniform1f(U[4], Math.min(w / 6, h / 6) * d);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  })();
})();
