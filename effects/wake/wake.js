import { numberSetting } from '../motion.js'
import { Motion } from '../gesture.js'
const vertex = `#version 300 es
out vec2 uv;
void main(){
 uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
 gl_Position=vec4(uv*2.-1.,0.,1.);
}`
const fragment = `#version 300 es
precision highp float;
uniform highp sampler2D field,photo;
uniform vec2 pixel,crop;
uniform vec4 impulses[32];
uniform int count;
uniform vec2 size;
uniform float damping,gain;
uniform bool render;
in vec2 uv;
out vec4 color;
vec2 unpackState(vec4 value){
#ifdef BYTE_FIELD
 return (value.rg*255.-128.+value.ba)*.0625;
#else
 return value.rg;
#endif
}
vec2 sampleAt(vec2 offset){return unpackState(texture(field,uv+offset*pixel));}
void main(){
 vec2 state=unpackState(texture(field,uv));
 vec2 l=sampleAt(vec2(-1,0)),r=sampleAt(vec2(1,0));
 vec2 u=sampleAt(vec2(0,1)),d=sampleAt(vec2(0,-1));
 if(render){
 vec2 slope=vec2(r.x-l.x,u.x-d.x);
 vec2 normal=slope/(.044+length(slope))*gain;
 vec2 pos=(uv-.5+normal*25./size)*crop+.5;
 float light=dot(normal,vec2(-.6,.8));
 float glint=.32*pow(max(0.,light),5.);
 color=vec4(texture(photo,pos).rgb+glint+.105*light,1.);
 }else{
 vec2 lap=l+r+u+d-4.*state;
 float v=(state.y+.39*lap.x+.017*lap.y)*damping;
 for(int i=0;i<count;i++){
   vec4 pulse=impulses[i];
   vec2 delta=(uv-pulse.xy)*size;
   float q=dot(delta,delta)/pulse.w;
   v+=pulse.z*(1.-q)*exp(-q);
 }
 vec2 nextState=vec2(state.x+v,v);
#ifdef BYTE_FIELD
 vec2 scaled=clamp(nextState*16.+128.,0.,255.);
 color=vec4(floor(scaled)/255.,fract(scaled));
#else
 color=vec4(nextState,0.,1.);
#endif
 }
}`
export const Wake = Base =>
  class extends Motion(Base) {
    setup() {
      this.img = this.querySelector('img')
      if (!this.img) return
      this.used = false
      this.num = numberSetting(this)
      this.on(this.img, 'load', () => this.layout())
      this.on(this, 'pointerleave', () => (this.tip = null))
      this.on(this, 'pointerdown', (e) => this.hit(e, 1))
      this.on(this, 'pointermove', (e) => this.hit(e, 0.21))
      this.on(this, 'keydown', (e) => {
        if (e.key === 'Enter') this.drop(0.5, 0.5)
      })
    }
    hit(e, z) {
      const b = this.getBoundingClientRect()
      const x = e.clientX - b.left,
        y = b.bottom - e.clientY
      if (z === 1) this.drop(x / b.width, 1 - y / b.height)
      else if (this.active && this.g) {
        this.used = true
        const [X, Y] = this.tip || [x, y]
        const length = Math.hypot(x - X, y - Y),
          n = Math.ceil(length / 5)
        for (let i = 1; i <= n; i++)
          this.pending.push([
            (X + ((x - X) * i) / n) / b.width,
            (Y + ((y - Y) * i) / n) / b.height,
            (0.28 * length) / n / 5,
            64,
          ])
        this.life = 3
        this.run()
      }
      this.tip = [x, y]
    }
    drop(x = 0.5, y = 0.5, z = 1, invite = false) {
      if (!this.active || !this.g || ![x, y, z].every(Number.isFinite)) return
      if (!invite) this.used = true
      for (let i = 0; i < (invite ? 1 : 5); i++)
        this.rings.push({
          delay: i * 21,
          pulse: [x, 1 - y, z * (1 - i * 0.09), 100],
        })
      this.life = invite ? 2.6 : 3.65
      this.run()
    }
    pause() {
      this.pending = []
      this.rings = []
      this.tip = null
      clearTimeout(this.timer)
      this.nextDrop = 1200
      this.life = 0
      if (this.canvas) this.canvas.hidden = true
    }
    clean() {
      this.pause()
      this.canvas?.remove()
      this.g?.getExtension('WEBGL_lose_context')?.loseContext()
      this.g = this.canvas = null
    }
    layout() {
      if (!this.img) return
      const key = [
        this.clientWidth,
        this.clientHeight,
        this.img.currentSrc,
        this.still,
      ].join()
      if (this.g && key === this.key) return
      this.key = key
      this.clean()
      if (
        this.still ||
        !this.img.naturalWidth ||
        !this.clientWidth ||
        !this.clientHeight
      )
        return
      const c = document.createElement('canvas'),
        g = c.getContext('webgl2', { alpha: false, antialias: false })
      if (!g) return
      const half = !!g.getExtension('EXT_color_buffer_float')
      g.disable(g.DITHER)
      if (!half) g.clearColor(128 / 255, 128 / 255, 0, 0)
      this.g = g
      this.canvas = c
      c.addEventListener('webglcontextlost', e => {
        if (this.canvas !== c) return
        e.preventDefault()
        this.pause()
        this.g = null
        this.stop()
      })
      c.addEventListener('webglcontextrestored', () => {
        if (this.canvas === c) this.layout()
      })
      c.hidden = true
      c.ariaHidden = 'true'
      const program = g.createProgram()
      for (const [type, src] of [
        [g.VERTEX_SHADER, vertex],
        [
          g.FRAGMENT_SHADER,
          half
            ? fragment
            : fragment.replace(
                'precision highp',
                '#define BYTE_FIELD\nprecision highp',
              ),
        ],
      ]) {
        const sh = g.createShader(type)
        g.shaderSource(sh, src)
        g.compileShader(sh)
        g.attachShader(program, sh)
      }
      g.linkProgram(program)
      if (!g.getProgramParameter(program, g.LINK_STATUS)) return this.clean()
      g.useProgram(program)
      const loc = (name) => g.getUniformLocation(program, name)
      this.uniform = loc
      const w = this.clientWidth,
        h = this.clientHeight,
        s = Math.min(1.5, devicePixelRatio, 2100 / Math.max(w, h))
      c.width = w * s
      c.height = h * s
      const scale = Math.min(0.48, 640 / Math.max(w, h))
      const W = (this.W = Math.ceil(w * scale)),
        H = (this.H = Math.ceil(h * scale))
      const texture = () => {
        const tex = g.createTexture()
        g.bindTexture(g.TEXTURE_2D, tex)
        for (const key of [g.TEXTURE_WRAP_S, g.TEXTURE_WRAP_T])
          g.texParameteri(g.TEXTURE_2D, key, g.CLAMP_TO_EDGE)
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR)
        return tex
      }
      this.buffers = [0, 1].map(() => {
        const tex = texture(),
          fb = g.createFramebuffer()
        g.texImage2D(
          g.TEXTURE_2D,
          0,
          half ? g.RG16F : g.RGBA8,
          W,
          H,
          0,
          half ? g.RG : g.RGBA,
          half ? g.HALF_FLOAT : g.UNSIGNED_BYTE,
          null,
        )
        g.bindFramebuffer(g.FRAMEBUFFER, fb)
        g.framebufferTexture2D(
          g.FRAMEBUFFER,
          g.COLOR_ATTACHMENT0,
          g.TEXTURE_2D,
          tex,
          0,
        )
        g.clear(g.COLOR_BUFFER_BIT)
        return { tex, fb }
      })
      g.activeTexture(g.TEXTURE1)
      texture()
      g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true)
      try {
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, this.img)
      } catch {
        return this.clean()
      }
      g.activeTexture(g.TEXTURE0)
      g.uniform1i(loc('photo'), 1)
      const ratio = ((w / h) * this.img.naturalHeight) / this.img.naturalWidth
      g.uniform2f(loc('crop'), Math.min(1, ratio), Math.min(1, 1 / ratio))
      g.uniform2f(loc('pixel'), 1 / W, 1 / H)
      g.uniform2f(loc('size'), w, h)
      this.acc = 0
      this.append(c)
      this.run()
    }
    tick(dt) {
      if (!this.g) return false
      if (!this.used && this.nextDrop) {
        this.timer = setTimeout(() => {
          if (this.used || !this.active || !this.g) return
          this.drop(0.25 + Math.random() * 0.5, 0.3 + Math.random() * 0.4, 0.26, true)
          this.nextDrop = 5000
        }, this.nextDrop)
        this.nextDrop = 0
      }
      if (this.life <= 0) return false
      const g = this.g,
        c = this.canvas,
        u = this.uniform
      const calm = this.num('calm', 0.45, 0, 1)
      g.uniform1f(
        u('gain'),
        (this.num('strength', 0.65, 0, 1) / 0.65) * Math.min(1, this.life / 0.85),
      )
      g.uniform1f(u('damping'), 0.9987 - calm * 0.006)
      this.acc += dt * 120
      const draw = (render) => {
        g.bindFramebuffer(g.FRAMEBUFFER, render ? null : this.buffers[1].fb)
        g.viewport(0, 0, render ? c.width : this.W, render ? c.height : this.H)
        g.bindTexture(g.TEXTURE_2D, this.buffers[0].tex)
        g.uniform1i(u('render'), +render)
        g.drawArrays(g.TRIANGLES, 0, 3)
      }
      while (this.acc >= 1) {
        for (const ring of this.rings)
          if (ring.delay-- === 0) this.pending.unshift(ring.pulse)
        this.rings = this.rings.filter((r) => r.delay >= 0)
        const pulses = this.pending.splice(0, 32)
        g.uniform1i(u('count'), pulses.length)
        if (pulses.length) g.uniform4fv(u('impulses[0]'), pulses.flat())
        draw(false)
        this.buffers.reverse()
        this.acc--
      }
      draw(true)
      this.life -= dt
      this.fade = Math.min(1, (c.hidden ? 0 : this.fade) + dt * 9)
      c.hidden = this.life <= 0
      c.style.opacity = Math.min(this.fade, Math.max(0, this.life / 0.4))
      if (c.hidden) {
        for (const { fb } of this.buffers) {
          g.bindFramebuffer(g.FRAMEBUFFER, fb)
          g.clear(g.COLOR_BUFFER_BIT)
        }
      }
      return !c.hidden
    }
  }
