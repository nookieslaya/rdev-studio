// A ribbon of threads turns around its own axis. The light of all threads adds up,
// so it glows where the turning ribbon is seen from the side and the threads meet.
const fragment = `
precision highp float;
uniform vec2 size;
uniform vec3 warm, cool;
uniform vec4 shape;
uniform float time;
const float COUNT = 40.;

float middle(float x) {
  return x*tan(radians(-shape.w))*size.x/size.y
    + shape.y*(.26*sin(4.6*x - .8*time) + .1*sin(8.3*x + .55*time + 1.));
}
void main() {
  vec2 uv = gl_FragCoord.xy/size;
  float x = uv.x - .5;
  float y = uv.y - .5;
  float center = middle(x);
  float slope = (middle(x + .004) - center)/.004*size.y/size.x;
  // Pixels across a thread, the same on a small and a large box.
  float scale = size.y/sqrt(1. + slope*slope)/clamp(size.y/520., .7, 1.6);
  float turn = x*shape.x*3.6 + .5*time;
  float spread = .03 + .4*shape.z;
  float core = 0., haze = 0.;
  for (float i = 0.; i < COUNT; i++) {
    float s = i/(COUNT - 1.)*2. - 1.;
    float a = turn + s*.9 + .35*sin(3.*x + s*2. + .7*time);
    float thread = center + spread*(s*cos(a) + .22*sin(a*1.7 + s*3.));
    float d = abs(y - thread)*scale;
    float front = .55 + .45*sin(a);
    // Pulses of light run along the threads.
    float pulse = .5 + .5*sin(9.*x - 1.9*time + s*5.);
    float power = (.25 + .75*front*front)*(.45 + .75*pulse*pulse);
    core += power*exp(-d*d*1.1);
    haze += power/(1. + d*d*.035);
  }
  vec3 tint = mix(warm, cool, smoothstep(.12, .82, uv.x + .12*sin(turn)));
  // Keep the middle of the blend as rich as both ends.
  float gray = dot(tint, vec3(.3, .59, .11));
  tint = max(vec3(0.), gray + (tint - gray)*1.75);
  float shine = core*.75 + haze*.075;
  vec3 light = tint*shine + vec3(1.)*shine*shine*.05;
  light = (1. - exp(-light*1.25))*smoothstep(0., .2, .5 - abs(x));
  gl_FragColor = vec4(light, max(light.r, max(light.g, light.b)));
}`

function renderer(gl) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, 'attribute vec2 p; void main(){gl_Position=vec4(p,0.,1.);}'],
    [gl.FRAGMENT_SHADER, fragment]
  ]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.bindAttribLocation(program, 0, "p")
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) { gl.deleteProgram(program); return }
  gl.useProgram(program)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const [size, shape, time, warm, cool] = ['size','shape','time','warm','cool'].map(name => gl.getUniformLocation(program, name))
  return {
    draw([twist, wave, spread, angle], phase, colors) {
      const {width:w, height:h} = gl.canvas
      gl.viewport(0, 0, w, h)
      gl.uniform2f(size, w, h)
      gl.uniform4f(shape, twist, wave, spread, angle)
      gl.uniform1f(time, phase)
      gl.uniform3fv(warm, colors[0])
      gl.uniform3fv(cool, colors[1])
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
    dispose() { gl.useProgram(null); gl.deleteBuffer(buffer); gl.deleteProgram(program) }
  }
}

export function connectFlow(host, canvas) {
  const gl = canvas.getContext('webgl', {antialias:false, depth:false})
  if (!gl) { canvas.className = 'fallback'; return {update(){}, dispose(){}} }
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const events = new AbortController()
  const options = {signal:events.signal}
  let scene, visible, goal, values, colors, last, frame, phase = 0

  function update() {
    function read(name, fallback, max, min = 0) {
      const raw = host.getAttribute(name)?.trim()
      return raw && Number.isFinite(+raw) ? Math.min(max, Math.max(min, +raw)) : fallback
    }
    goal = [read('twist',1.6,4), read('wave',.45,1), read('spread',.35,1), read('angle',-12,45,-45), read('speed',.55,2)]
    values ??= goal
    wake()
  }
  function draw(now) {
    frame = 0
    const dt = last ? Math.min(.06, (now-last)/1000) : 0
    last = now
    values = values.map((v,i) => motion.matches || Math.abs(goal[i]-v)<.0001 ? goal[i] : v+(goal[i]-v)*(1-Math.exp(-15*dt)))
    if (!motion.matches) phase += dt*values[4]
    const style = getComputedStyle(canvas)
    colors = [style.color, style.borderTopColor].map(c => c.match(/[\d.]+/g).slice(0,3).map(n => n/255))
    scene.draw(values, phase, colors)
    if (!motion.matches && (values[4] || values.some((v,i) => v !== goal[i]))) wake()
    else last = 0
  }
  function wake() {
    if (!visible || document.hidden || !scene) {
      cancelAnimationFrame(frame)
      frame = last = 0
    } else if (!frame) frame = requestAnimationFrame(draw)
  }
  function resize() {
    const ratio = Math.min(devicePixelRatio, 1.5)
    canvas.width = Math.max(1, Math.round(canvas.clientWidth*ratio))
    canvas.height = Math.max(1, Math.round(canvas.clientHeight*ratio))
    wake()
  }
  function restore() {
    scene = renderer(gl)
    canvas.classList.toggle('fallback', !scene)
    update()
  }
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault()
    scene = null
    wake()
  }, options)
  canvas.addEventListener('webglcontextrestored', restore, options)
  document.addEventListener('visibilitychange', wake, options)
  motion.addEventListener('change', wake, options)
  const sizes = new ResizeObserver(resize)
  const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; wake() })
  sizes.observe(canvas)
  view.observe(canvas)
  restore()
  return {update, dispose() {
    events.abort()
    sizes.disconnect()
    view.disconnect()
    cancelAnimationFrame(frame)
    scene?.dispose()
  }}
}
