import { motion } from '../motion.js'
import { surface } from '../surface.js'

function terrain(gl) {
  if (!gl?.getExtension('OES_standard_derivatives')) return
  const p = gl.createProgram()
  function shader(type, source) {
    const s = gl.createShader(type)
    gl.shaderSource(s, source)
    gl.compileShader(s)
    gl.attachShader(p, s)
    gl.deleteShader(s)
  }
  shader(gl.VERTEX_SHADER, 'attribute vec2 pos;void main(){gl_Position=vec4(pos,0.,1.);}')
  shader(
    gl.FRAGMENT_SHADER,
    `
    #extension GL_OES_standard_derivatives : enable
    precision highp float;
    uniform vec4 cfg,hill,peak,line,accent;
    void main(){
      vec2 pt=vec2(gl_FragCoord.x,cfg.x-gl_FragCoord.y)/cfg.y;
      float t=cfg.z;
      vec2 q=pt/105.;
      q+=.34*vec2(sin(q.y*1.7+t),cos(q.x*1.4-t));
      float z=sin(q.x+t)*.62+cos(q.y-t*.7)*.53+.32*sin(2.*q.x+q.y+t)
        +.12*cos(3.*q.y-q.x)+.05*sin(q.x*4.+q.y*3.);
      vec2 a=(pt-hill.xy)/86., b=(pt-peak.xy)/peak.w;
      // Pull the ground up to one height, so a hill shows in a valley as well.
      z=mix(z,2.3,hill.z*exp(-dot(a,a)));
      z=mix(z,2.3,peak.z*exp(-dot(b,b)));
      float level=z*cfg.w;
      float slope=max(.00001,length(vec2(dFdx(level),dFdy(level))));
      float major=1.-step(.5,mod(floor(level+.5),5.));
      float d=abs(fract(level+.5)-.5)/slope;
      float width=(.43+.4*major)*cfg.y;
      vec4 c=mix(line,accent,smoothstep(.35,1.8,z));
      float alpha=c.a*(.52+.42*major)*(1.-smoothstep(width-.5,width+.5,d));
      gl_FragColor=vec4(c.rgb*alpha,alpha);
    }`,
  )
  gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
    gl.deleteProgram(p)
    return
  }
  gl.useProgram(p)
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const pos = gl.getAttribLocation(p, 'pos')
  gl.enableVertexAttribArray(pos)
  gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0)
  const uniforms = {}
  for (const key of ['cfg', 'hill', 'peak', 'line', 'accent']) uniforms[key] = gl.getUniformLocation(p, key)
  return {
    set: (key, ...v) => gl.uniform4f(uniforms[key], ...v),
    dispose() {
      gl.deleteBuffer(buffer)
      gl.deleteProgram(p)
    },
  }
}

export function connectContour(host) {
  const { canvas, point, resize } = surface(host)
  const gl = canvas.getContext('webgl')
  let program = terrain(gl)
  canvas.classList.toggle('still', !program)
  const pixel = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  return motion(
    host,
    { attributeFilter: ['speed', 'density', 'strength', 'style', 'class'] },
    ({ num, signal, wake, reduced }) => {
      signal.addEventListener('abort', () => program?.dispose())
      canvas.addEventListener(
        'webglcontextlost',
        (event) => {
          event.preventDefault()
          program = null
          canvas.classList.add('still')
        },
        { signal },
      )
      canvas.addEventListener(
        'webglcontextrestored',
        () => {
          program = terrain(gl)
          canvas.classList.toggle('still', !program)
          setup()
          wake()
        },
        { signal },
      )
      let ratio,
        t = 0,
        x = 0,
        y = 0,
        u = 0,
        v = 0,
        z = 0,
        target = 0,
        px = 0,
        py = 0,
        age = 10
      function fit() {
        if (!program) return
        ratio = resize().ratio
        gl.viewport(0, 0, canvas.width, canvas.height)
      }
      function move(e) {
        if (reduced()) return
        ;[u, v] = point(e)
        if (!z) {
          x = u
          y = v
        }
        target = 1
        wake()
      }
      for (const event of ['pointermove', 'pointerdown']) host.addEventListener(event, move, { signal })
      for (const event of ['pointerleave', 'pointercancel', 'pointerup'])
        host.addEventListener(
          event,
          (e) => {
            if (event !== 'pointerup' || e.pointerType !== 'mouse') {
              target = 0
              wake()
            }
          },
          { signal },
        )
      host.addEventListener(
        'click',
        (e) => {
          if (reduced() || e.target.closest('button,a')) return
          ;[px, py] = point(e)
          age = 0
          wake()
        },
        { signal },
      )
      function setup() {
        if (!program) return
        fit()
        for (const key of ['line', 'accent']) {
          pixel.clearRect(0, 0, 1, 1)
          pixel.fillStyle = key === 'line' ? '#577965' : '#cf672d'
          pixel.fillStyle = getComputedStyle(host).getPropertyValue('--contour-' + key)
          pixel.fillRect(0, 0, 1, 1)
          program.set(key, ...Array.from(pixel.getImageData(0, 0, 1, 1).data, (n) => n / 255))
        }
      }
      function draw(dt) {
        if (!program) return false
        const speed = reduced() ? 0 : num('speed', 1),
          power = num('strength', 0.85, 0, 1)
        t += dt * 0.00012 * speed
        age += dt / 1000
        const k = 1 - Math.exp(-dt / 105)
        x += (u - x) * k
        y += (v - y) * k
        z += (target - z) * (1 - Math.exp(-dt / (target ? 160 : 560)))
        program.set('cfg', canvas.height, ratio, t, num('density', 7, 1, 30))
        program.set('hill', x, y, z * power, 0)
        program.set('peak', px, py, power * Math.max(0, 1 - age / 2), 45 + Math.min(age, 2) * 100)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        return (
          speed ||
          (power && (age < 2 || Math.abs(z - target) > 0.001 || Math.abs(x - u) + Math.abs(y - v) > 0.1))
        )
      }
      return {
        setup,
        resize: fit,
        draw,
        finish() {
          target = z = 0
          age = 10
        },
      }
    },
  )
}
