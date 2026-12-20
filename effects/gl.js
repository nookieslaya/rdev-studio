import { surface } from './surface.js'

export function scene(host, { signal, wake, reduced }, create) {
  const { canvas, point } = surface(host)
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false })
  let render,
    dirty = true,
    cleanup = []
  const hide = () => (canvas.hidden = true)
  function reset() {
    hide()
    render = null
    cleanup.splice(0).forEach((fn) => fn())
    dirty = true
  }
  signal.addEventListener('abort', reset)
  canvas.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault()
      reset()
    },
    { signal },
  )
  canvas.addEventListener(
    'webglcontextrestored',
    () => {
      reset()
      wake()
    },
    { signal },
  )
  function own(type, ...args) {
    const obj = gl['create' + type](...args)
    cleanup.push(() => gl['delete' + type](obj))
    return obj
  }
  function program(code) {
    const p = own('Program')
    function shader(type, src) {
      const s = own('Shader', type)
      gl.shaderSource(s, '#version 300 es\n' + src)
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s))
      gl.attachShader(p, s)
    }
    shader(
      gl.VERTEX_SHADER,
      `out vec2 uv;
      void main() {
        uv = vec2(gl_VertexID == 1 ? 2. : 0., gl_VertexID == 2 ? 2. : 0.);
        gl_Position = vec4(uv * 2. - 1., 0., 1.);
      }`,
    )
    shader(gl.FRAGMENT_SHADER, 'precision highp float;in vec2 uv;out vec4 frag;\n' + code)
    gl.linkProgram(p)
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p))
    const locations = new Map()
    return (args, target) => {
      gl.useProgram(p)
      let i = 0
      for (const [key, v] of Object.entries(args)) {
        if (!locations.has(key)) locations.set(key, gl.getUniformLocation(p, key))
        const l = locations.get(key)
        if (v?.tex) {
          gl.activeTexture(gl.TEXTURE0 + i)
          gl.bindTexture(gl.TEXTURE_2D, v.tex)
          gl.uniform1i(l, i++)
        } else if (Array.isArray(v)) gl['uniform' + v.length + 'fv'](l, v)
        else gl.uniform1f(l, v)
      }
      gl.bindFramebuffer(gl.FRAMEBUFFER, target?.fb || null)
      gl.viewport(0, 0, target?.w || canvas.width, target?.h || canvas.height)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }
  }
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  const color = (key, d) => {
    ctx.fillStyle = d
    ctx.fillStyle = getComputedStyle(host)
      .getPropertyValue('--' + key)
      .trim()
    ctx.fillRect(0, 0, 1, 1)
    return Array.from(ctx.getImageData(0, 0, 1, 1).data.slice(0, 3), (v) => v / 255)
  }
  const mouse = [0.5, 0.5, 0, 0]
  let inside = false,
    splash = false
  function move(e) {
    if (canvas.hidden || !canvas.clientWidth || !canvas.clientHeight) return
    const [x, y] = point(e),
      u = x / canvas.clientWidth,
      v = 1 - y / canvas.clientHeight
    if (inside) {
      mouse[2] += u - mouse[0]
      mouse[3] += v - mouse[1]
    }
    mouse[0] = u
    mouse[1] = v
    inside = true
    wake()
  }
  host.addEventListener('pointermove', move, { signal })
  host.addEventListener(
    'pointerleave',
    () => {
      inside = false
      wake()
    },
    { signal },
  )
  host.addEventListener(
    'click',
    (e) => {
      move(e)
      splash = true
      wake()
    },
    { signal },
  )
  return {
    setup() {
      dirty = true
    },
    resize() {
      dirty = true
    },
    finish: hide,
    draw(dt) {
      if (reduced() || !gl || gl.isContextLost()) return
      if (dirty) {
        if (!render && !gl.getExtension('EXT_color_buffer_float')) return
        const w = canvas.clientWidth || host.clientWidth,
          h = canvas.clientHeight || host.clientHeight
        const scale = Math.min(devicePixelRatio, 1.5, 1200 / Math.max(w, h))
        canvas.width = Math.max(1, w * scale)
        canvas.height = Math.max(1, h * scale)
        if (!render)
          try {
            render = create({ gl, own, program, color })
          } catch {
            reset()
            return false
          }
      }
      const again = render({ dt, mouse, inside, splash, dirty, aspect: canvas.width / canvas.height })
      canvas.hidden = false
      mouse[2] = mouse[3] = 0
      splash = false
      dirty = false
      return again === true
    },
  }
}
