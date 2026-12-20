import { motion } from '../motion.js'
export function connectAurora(host) {
  const root = host.shadowRoot
  return motion(host, { attributes: true }, ({ signal, attr, num, wake, reduced }) => {
    const canvas = root.querySelector('canvas')
    const gl = canvas.getContext('webgl', { alpha: true })
    let program,
      time = 0,
      x = 0,
      target = 0,
      speed,
      next = 0
    // Places the pointer has lit: position and energy. Flares run outwards from a click: position, age, energy.
    const trail = new Float32Array(16),
      flares = new Float32Array(9)
    const resize = () => {
      if (!gl) return
      canvas.width = host.clientWidth * Math.min(devicePixelRatio, 1.5)
      canvas.height = host.clientHeight * Math.min(devicePixelRatio, 1.5)
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    const setup = () => {
      if (!gl || gl.isContextLost()) return
      speed = num('speed', 0.8, 0, 10)
      if (!program) {
        const p = gl.createProgram()
        const attach = (type, src) => {
          const shader = gl.createShader(type)
          gl.shaderSource(shader, src)
          gl.compileShader(shader)
          gl.attachShader(p, shader)
          gl.deleteShader(shader)
        }
        attach(
          gl.VERTEX_SHADER,
          `attribute vec2 a; varying vec2 uv;
          void main(){uv=a*.5+.5;gl_Position=vec4(a,0.,1.);}`,
        )
        attach(
          gl.FRAGMENT_SHADER,
          `precision highp float;
          varying vec2 uv;
          uniform float t,lean,h,power,level,ratio;
          uniform vec2 trail[8];
          uniform vec3 flares[3];
          uniform vec3 low,high;
          float noise(float x){
            float i=floor(x), f=smoothstep(0.,1.,fract(x));
            return mix(fract(sin(i)*43758.54),fract(sin(i+1.)*43758.54),f);
          }
          void main(){
            vec3 c=vec3(.018,.035,.086)+uv.y*.035;
            float lit=0.;
            for(int i=0;i<8;i++){float d=(uv.x-trail[i].x)*ratio;lit+=trail[i].y*exp(-d*d*16.);}
            for(int i=0;i<3;i++){float d=abs(uv.x-flares[i].x)*ratio-flares[i].y*1.5;lit+=flares[i].z*exp(-d*d*22.);}
            lit=1.-exp(-lit);
            for(int j=0;j<3;j++){
              float k=float(j), u=uv.x+(uv.y-.4)*(.12+lean)+k*1.7;
              float a=u*7.+t*.32+k;
              float edge=level+.13+k*.145-lit*(.1-k*.025)+.115*sin(a)+.045*sin(a*2.7-t*.45)+.016*sin(u*51.+t);
              float y=uv.y-edge;
              float r=u*240.+t*3.+4.*sin(a);
              float ray=.36+.39*noise(r)+.25*noise(r*.27);
              float band=smoothstep(-.032,.018,y)*exp(-max(y,0.)*4./(h*(1.+lit*.9)));
              vec3 tint=mix(low,high,clamp(.24*k+y*1.8+.21*sin(a),0.,1.));
              float glow=.73+.33*cos(a*1.5);
              c+=power*tint*band*ray*mix(glow,1.5,lit);
              c+=power*tint*lit*.45*exp(-abs(y)*26.);
            }
            // Bright spots keep their color instead of burning out to white.
            float m=max(c.r,max(c.g,c.b)), over=max(m-.8,0.);
            if(over>0.)c=mix(c/m,vec3(1.),.3*(1.-exp(-over*.5)))*(.8+.2*(1.-exp(-over*5.)));
            gl_FragColor=vec4(c,1.);
          }`,
        )
        gl.linkProgram(p)
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
          gl.deleteProgram(p)
          return
        }
        gl.useProgram(p)
        program = p
        const b = gl.createBuffer(),
          i = gl.getAttribLocation(p, 'a')
        gl.bindBuffer(gl.ARRAY_BUFFER, b)
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
        gl.enableVertexAttribArray(i)
        gl.vertexAttribPointer(i, 2, gl.FLOAT, false, 0, 0)
        signal.addEventListener('abort', () => {
          gl.deleteBuffer(b)
          gl.deleteProgram(p)
        })
      }
      const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
      for (const [key, id, d] of [
        ['from', 'low', '#52ffc9'],
        ['to', 'high', '#9955ff'],
      ]) {
        ctx.fillStyle = d
        ctx.fillStyle = getComputedStyle(host).getPropertyValue('--aurora-' + key)
        ctx.fillRect(0, 0, 1, 1)
        gl.uniform3fv(
          gl.getUniformLocation(program, id),
          Array.from(ctx.getImageData(0, 0, 1, 1).data)
            .slice(0, 3)
            .map((v) => v / 255),
        )
      }
      gl.uniform1f(gl.getUniformLocation(program, 'h'), num('height', 1.2, 0.1, 3))
      gl.uniform1f(gl.getUniformLocation(program, 'power'), num('strength', 1.1, 0, 3))
      gl.uniform1f(gl.getUniformLocation(program, 'level'), num('level', 0, -0.5, 1))
      resize()
    }
    function finish() {
      x = target = 0
      trail.fill(0)
      flares.fill(0)
    }
    function draw(dt) {
      if (!program || !canvas.width || !canvas.height) return
      if (!reduced()) time += dt * 0.001 * speed
      x += (target - x) * 0.09
      gl.uniform1f(gl.getUniformLocation(program, 't'), time)
      gl.uniform1f(gl.getUniformLocation(program, 'lean'), x)
      let energy = 0
      for (let i = 1; i < 16; i += 2) energy += trail[i] *= Math.exp(-dt / 900)
      for (let i = 0; i < 9; i += 3) {
        flares[i + 1] += dt * 0.001
        flares[i + 2] *= Math.exp(-dt / 750)
        energy += flares[i + 2]
      }
      gl.uniform1f(gl.getUniformLocation(program, 'ratio'), canvas.width / canvas.height)
      gl.uniform2fv(gl.getUniformLocation(program, 'trail'), trail)
      gl.uniform3fv(gl.getUniformLocation(program, 'flares'), flares)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      return speed || energy > 0.01 || Math.abs(x - target) > 0.001
    }
    canvas.addEventListener(
      'webglcontextlost',
      (e) => {
        e.preventDefault()
        program = null
        canvas.width = canvas.width
      },
      { signal },
    )
    canvas.addEventListener(
      'webglcontextrestored',
      () => {
        setup()
        wake()
      },
      { signal },
    )
    let flare = 0,
      from
    const place = (e) => {
      const box = host.getBoundingClientRect()
      return (e.clientX - box.left) / box.width
    }
    host.addEventListener(
      'pointermove',
      (e) => {
        if (reduced()) return
        const p = place(e)
        target = (p - 0.5) * 0.4
        // A new light every few percent of the width, otherwise the current one stays bright.
        if (from === undefined || Math.abs(p - from) > 0.04) {
          next = (next + 1) % 8
          from = p
          trail[next * 2 + 1] = 0
        }
        trail[next * 2] = p
        trail[next * 2 + 1] = Math.min(0.9, trail[next * 2 + 1] + 0.22)
        wake()
      },
      { signal },
    )
    host.addEventListener(
      'click',
      (e) => {
        if (reduced()) return
        flares.set([e.detail ? place(e) : 0.5, 0, 1.6], flare * 3)
        flare = (flare + 1) % 3
        wake()
      },
      { signal },
    )
    host.addEventListener(
      'pointerleave',
      () => {
        target = 0
        wake()
      },
      { signal },
    )

    return { setup, draw, finish, resize }
  })
}
