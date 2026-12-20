import { numberSetting } from '../motion.js'
import { seed, obstacles, step } from './simulation.js'

const quad = `
layout(location=1) in vec2 vertex;
out vec2 uv;
vec2 corner(){
 uv=vertex;
 return uv*2.-1.;
}`

const material = `
in vec2 uv;
uniform sampler2D field;
uniform vec3 oil,a,b,c;
uniform vec2 res;
uniform float spacing,blend;
uniform vec3 fingers[8];

out vec4 color;

float hash(vec2 p){
 vec3 q=fract(p.xyx*.1031);
 q+=dot(q,q.yzx+33.33);
 return fract((q.x+q.y)*q.z);
}
float density(vec2 p){return texture(field,p).a*5.;}
void main(){
 vec2 p=uv*res;
 vec4 f=texture(field,uv)*5.;
 vec2 d=spacing*.09/res;
 vec2 slope=vec2(density(uv-vec2(d.x,0.))-density(uv+vec2(d.x,0.)),
                 density(uv-vec2(0.,d.y))-density(uv+vec2(0.,d.y)));
 vec3 n=normalize(vec3(slope*(1.-smoothstep(1.35,2.1,f.a)),.23));
 vec2 q=p-n.xy*7.;
 float film=0.;
 for(int i=0;i<8;i++){
   vec2 v=p-fingers[i].xy;
   float r=length(v)/87.;
   float dent=fingers[i].z*exp(-r*r);
   q+=v*dent*.63;
   film+=dent*(.09*(v.y-v.x)/60.-.055);
 }
 vec2 cell=floor(q/61.);
 vec2 u=fract(q/61.)-.5;
 float seed=hash(cell);
 u+=(vec2(hash(cell+4.),hash(cell-2.))-.5)*.72;
 float radius=.011+.055*pow(seed,6.);
 float bubble=length(u)/radius;
 float air=(.24*exp(-18.*pow(abs(bubble-.82),2.))*(u.y-u.x)/radius
           +.65*exp(-14.*dot(u/radius+.32,u/radius+.32)))*step(.36,seed);
 float wave=sin(q.x*.008+sin(q.y*.013))+cos(q.y*.016+q.x*.005);
 vec3 base=oil*(.975+.021*wave)+air;
 vec3 weights=f.rgb/max(.001,f.a);
 vec3 hard=smoothstep(vec3(-.035),vec3(.035),weights-max(weights.yzx,weights.zxy));
 weights=mix(hard/max(.01,dot(hard,vec3(1))),weights,blend);
 vec3 dye=a*weights.x+b*weights.y+c*weights.z;
 float edge=1.-smoothstep(.85,2.1,f.a);
 float light=dot(n,normalize(vec3(-.55,-.75,.65)));
 vec3 ink=dye*(1.17-.105*min(f.a,3.)+.15*light-.31*edge*edge);
 ink+=vec3(.82,.85,.98)*(.73*pow(max(light,0.),37.)+.11*pow(max(light,0.),6.));
 ink+=.22*edge*max(0.,-light)+.045*wave*dye;
 float aa=max(.012,fwidth(f.a)*.56);
 float mask=smoothstep(.88-aa,.88+aa,f.a);
 base*=1.-.13*smoothstep(.13,.86,f.a);
 float fold=sin(q.x*.026+q.y*.031+wave*1.6+sin(q.y*.054)*.22);
 film+=.055*pow(max(fold,0.),48.)*smoothstep(.2,1.8,wave)+.012*fold;
 color=vec4(mix(base,ink,mask)+film+(hash(p)-.5)*.014,1.);
}`

function renderer(canvas, g) {
  if (!g) return
  const cleanup = []
  function program(vertex, fragment) {
    const p = g.createProgram()
    for (const [type, src] of [
      [g.VERTEX_SHADER, quad + vertex],
      [g.FRAGMENT_SHADER, fragment],
    ]) {
      const s = g.createShader(type)
      g.shaderSource(s, '#version 300 es\nprecision highp float;\n' + src)
      g.compileShader(s)
      if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(s))
      g.attachShader(p, s)
      g.deleteShader(s)
    }
    g.linkProgram(p)
    if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p))
    cleanup.push(() => g.deleteProgram(p))
    const uniforms = {}
    for (let i = 0; i < g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i++) {
      const { name } = g.getActiveUniform(p, i)
      uniforms[name.split('[')[0]] = g.getUniformLocation(p, name)
    }
    return { p, ...uniforms }
  }
  const splat = program(
    `
 layout(location=0) in vec3 particle;
 uniform vec2 res;
 uniform float spacing;
 flat out float dye;
 void main(){
   vec2 v=corner();
   gl_Position=vec4((particle.xy+v*2.05*spacing)/res*2.-1.,0.,1.);
   dye=particle.z;
 }`,
    `
 in vec2 uv;
 flat in float dye;
 out vec4 result;
 void main(){
   vec2 v=uv*2.-1.;
   float k=max(0.,1.-dot(v,v));
   result=vec4(vec3(equal(vec3(dye),vec3(0,1,2))),1.)*k*k*k*k*.2;
 }`,
  )
  const shade = program('void main(){vec2 v=corner();gl_Position=vec4(v.x,-v.y,0.,1.);}', material)
  const corners = g.createBuffer()
  g.bindBuffer(g.ARRAY_BUFFER, corners)
  g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW)
  g.vertexAttribPointer(1, 2, g.FLOAT, false, 0, 0)
  g.enableVertexAttribArray(1)
  cleanup.push(() => g.deleteBuffer(corners))
  const buf = g.createBuffer(),
    tex = g.createTexture(),
    fb = g.createFramebuffer()
  g.bindBuffer(g.ARRAY_BUFFER, buf)
  g.bufferData(g.ARRAY_BUFFER, 700 * 12, g.DYNAMIC_DRAW)
  g.vertexAttribPointer(0, 3, g.FLOAT, false, 0, 0)
  g.vertexAttribDivisor(0, 1)
  g.bindTexture(g.TEXTURE_2D, tex)
  for (const key of [g.TEXTURE_MIN_FILTER, g.TEXTURE_MAG_FILTER]) g.texParameteri(g.TEXTURE_2D, key, g.LINEAR)
  for (const key of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T]) g.texParameteri(g.TEXTURE_2D, key, g.CLAMP_TO_EDGE)
  const half = g.getExtension('EXT_color_buffer_float') || g.getExtension('EXT_color_buffer_half_float')
  let w, h
  return {
    resize(W, H) {
      const scale = Math.min(devicePixelRatio, 1.35, Math.sqrt(2350000 / (W * H)))
      canvas.width = Math.round(W * scale)
      canvas.height = Math.round(H * scale)
      w = Math.ceil(W * 0.55)
      h = Math.ceil(H * 0.55)
      g.bindFramebuffer(g.FRAMEBUFFER, fb)
      g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tex, 0)
      if (half) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA16F, w, h, 0, g.RGBA, g.HALF_FLOAT, null)
      if (!half || g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE)
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA8, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, null)
    },
    draw(s) {
      g.bindFramebuffer(g.FRAMEBUFFER, fb)
      g.viewport(0, 0, w, h)
      g.clear(g.COLOR_BUFFER_BIT)
      g.useProgram(splat.p)
      g.enableVertexAttribArray(0)
      g.bufferSubData(g.ARRAY_BUFFER, 0, s.data)
      g.uniform2f(splat.res, s.w, s.h)
      g.uniform1f(splat.spacing, s.r)
      g.enable(g.BLEND)
      g.blendFunc(g.ONE, g.ONE)
      g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, s.data.length / 3)
      g.disableVertexAttribArray(0)
      g.disable(g.BLEND)
      g.bindFramebuffer(g.FRAMEBUFFER, null)
      g.viewport(0, 0, canvas.width, canvas.height)
      g.useProgram(shade.p)
      g.uniform2f(shade.res, s.w, s.h)
      g.uniform1f(shade.spacing, s.r)
      g.uniform1f(shade.blend, +s.mix)
      g.uniform3fv(shade.fingers, s.dents)
      for (const key of ['oil', 'a', 'b', 'c']) g.uniform3fv(shade[key], s[key])
      g.drawArrays(g.TRIANGLE_STRIP, 0, 4)
      canvas.hidden = false
    },
    dispose() {
      cleanup.forEach((fn) => fn())
      g.deleteFramebuffer(fb)
      g.deleteTexture(tex)
      g.deleteBuffer(buf)
    },
  }
}

export const squish = (Base) =>
  class extends Base {
    static observedAttributes = ['amount', 'size', 'thickness', 'mix', 'still', 'style', 'class']
    attributeChangedCallback(name) {
      this.refresh?.(name === 'amount' || name === 'size')
    }
    press(x, y) {
      if (Number.isFinite(x) && Number.isFinite(y) && x >= 0 && x <= 1 && y >= 0 && y <= 1) this.pulse?.(x, y)
    }
    connectedCallback() {
      super.connectedCallback()
      const canvas = document.createElement('canvas')
      canvas.setAttribute('aria-hidden', 'true')
      canvas.hidden = true
      this.prepend(canvas)
      const ctrl = new AbortController(),
        options = { signal: ctrl.signal }
      const reduced = matchMedia('(prefers-reduced-motion: reduce)')
      const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
      const s = { touches: [], boxes: [], dents: new Float32Array(24), time: 0 }
      let settling = 0
      let gl,
        gpu,
        visible = false,
        raf = 0,
        last = 0,
        elapsed = 0,
        dirty = true,
        reset = true,
        lost = false
      const wake = () => {
        if (!ctrl.signal.aborted && !raf && visible && !document.hidden && !lost) raf = requestAnimationFrame(frame)
      }
      this.refresh = (restart = false) => {
        dirty = true
        reset ||= restart
        wake()
      }
      const resize = new ResizeObserver(() => this.refresh())
      const changes = new MutationObserver(() => {
        resize.disconnect()
        resize.observe(this)
        this.refresh()
      })
      changes.observe(this, { childList: true, subtree: true, attributeFilter: ['data-squish-avoid'] })
      const measure = () => {
        const rect = this.getBoundingClientRect()
        const w = this.clientWidth,
          h = this.clientHeight
        if (!w || !h) return false
        reset ||= w !== s.w || h !== s.h
        s.w = w
        s.h = h
        s.mix = this.hasAttribute('mix')
        s.damping = 0.88 - 0.1 * numberSetting(this)('thickness', 1, 0.3, 3)
        const css = getComputedStyle(this)
        for (const key of ['oil', 'a', 'b', 'c']) {
          ctx.fillStyle = { oil: '#ffefb5', a: '#3445bb', b: '#ed3164', c: '#3445bb' }[key]
          ctx.fillStyle = css.getPropertyValue('--squish-' + key).trim()
          ctx.fillRect(0, 0, 1, 1)
          s[key] = Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3), (v) => v / 255)
        }
        if (!reset) {
          const boxes = obstacles(this, rect, w, h, s.r, resize)
          reset = JSON.stringify(boxes) !== JSON.stringify(s.boxes)
        }
        if (reset) {
          settling = 0
          s.dents.fill(0)
          gpu.resize(w, h)
          seed(s, this, rect, resize)
          for (let i = 0; i < 110; i++) step(s, false)
        }
        dirty = reset = false
        return true
      }
      const frame = (now) => {
        raf = 0
        if (!gpu) {
          try {
            gl ||= canvas.getContext('webgl2', { alpha: false, antialias: false })
            gpu = renderer(canvas, gl)
          } catch (error) {
            console.warn(error)
          }
          if (!gpu) {
            lost = true
            return
          }
        }
        if (dirty && !measure()) return
        const idle = !this.hasAttribute('still')
        let active = idle || !!s.touches.length || !!s.returning || !!settling
        if (!reduced.matches && (idle || s.touches.length || s.returning || settling)) {
          elapsed += last ? Math.min(66, now - last) : 1000 / 60
          last = now
          while (elapsed >= 1000 / 60) {
            s.time++
            active = step(s, idle)
            if (idle || s.touches.length) settling = 0
            else if (++settling > 360) active = false
            elapsed -= 1000 / 60
          }
        }
        gpu.draw(s)
        if (!reduced.matches && (idle || active)) wake()
        else last = settling = 0
      }
      const sync = () => {
        cancelAnimationFrame(raf)
        raf = last = elapsed = 0
        s.touches.length = 0
        s.dents.fill(0)
        wake()
      }
      const observer = new IntersectionObserver((entries) => {
        visible = entries.at(-1).isIntersecting
        sync()
      })
      observer.observe(this)
      resize.observe(this)
      document.addEventListener('visibilitychange', sync, options)
      reduced.addEventListener(
        'change',
        () => {
          reset = dirty = true
          sync()
        },
        options,
      )
      canvas.addEventListener(
        'webglcontextlost',
        (e) => {
          e.preventDefault()
          lost = canvas.hidden = true
          sync()
        },
        options,
      )
      canvas.addEventListener(
        'webglcontextrestored',
        () => {
          gpu = null
          lost = false
          this.refresh(true)
        },
        options,
      )
      const touch = (id, x, y, power, life = 0) => {
        if (reduced.matches || !visible || document.hidden) return
        let f = s.touches.find((v) => v.id === id)
        if (!f) {
          if (!power || s.touches.length >= 8) return
          f = { id, oldX: x, oldY: y, z: 0 }
          s.touches.push(f)
        }
        settling = 0
        Object.assign(f, { x, y, power, life })
        wake()
      }
      this.pulse = (x, y) => touch(Symbol(), x * this.clientWidth, y * this.clientHeight, 1, 24)
      const pointer = (e) => {
        if (reduced.matches || !visible) return
        const b = this.getBoundingClientRect()
        const end = e.type === 'pointerleave' || e.type === 'pointercancel'
        touch(
          e.pointerId,
          e.clientX - b.left,
          e.clientY - b.top,
          end ? 0 : e.buttons ? 1 : e.pointerType === 'mouse' ? 0.36 : 0,
        )
      }
      for (const event of ['pointermove', 'pointerdown', 'pointerup', 'pointerleave', 'pointercancel'])
        this.addEventListener(event, pointer, options)
      this.addEventListener('change', () => this.refresh(), options)
      this.stop = () => {
        changes.disconnect()
        ctrl.abort()
        observer.disconnect()
        resize.disconnect()
        cancelAnimationFrame(raf)
        gpu?.dispose()
        gl?.getExtension('WEBGL_lose_context')?.loseContext()
        canvas.remove()
        this.stop = this.refresh = this.pulse = null
      }
    }
    disconnectedCallback() {
      this.stop?.()
    }
  }
