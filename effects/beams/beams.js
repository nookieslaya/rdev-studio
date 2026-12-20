import { motion } from '../motion.js'
import { scene } from '../gl.js'

export function connectBeams(host) {
  return motion(host, { attributes: true }, (api) =>
    scene(host, api, ({ gl, own, program, color }) => {
      const { num, attr } = api
      const show = program(`
 uniform vec3 A,B;
 uniform float t,x,lean,w,l,k,ratio;
 float hash(vec2 p){return fract(sin(dot(p,vec2(23.12,78.93)))*43758.54);}
 float noise(float v){return mix(hash(vec2(floor(v))),hash(vec2(floor(v)+1.)),smoothstep(0.,1.,fract(v)));}
 void main(){
 vec2 p=vec2((uv.x-x)*ratio,1.12-uv.y);
 float a=atan(p.x,p.y)-lean;
 float u=a/w;
 float clouds=noise(u*8.+t*.22)*.65+noise(u*24.-t*.31)*.27+noise(u*80.+t*.44)*.08;
 float light=exp(-u*u*1.6-length(p)*1.8/l)*(.32+2.6*clouds*clouds);
 vec2 grid=uv*vec2(ratio,1.)*29.;
 float id=hash(floor(grid));
 vec2 dust=fract(grid)-.5-.36*sin(vec2(1.,1.4)*t*.55+id*110.);
 light*=1.+exp(-dot(dust,dust)*410.)*id*1.9;
 vec3 tint=mix(A,B,noise(u*3.+t*.12));
 frag=vec4(vec3(.015,.035,.065)+tint*(1.-exp(-light*k*1.6))+(hash(gl_FragCoord.xy)-.5)/255.,1);
 }`)
      let lean = 0,
        t = 0,
        colors
      return ({ dt, mouse, inside, dirty, aspect }) => {
        if (dirty) colors = { A: color('beams-color', '#afffd1'), B: color('beams-accent', '#ffe4a3') }
        const x = attr('origin') === 'top' ? 0.5 : attr('origin') === 'top-right' ? 0.92 : 0.08
        const target = inside ? Math.atan(((mouse[0] - 0.5) * aspect) / (1.4 - mouse[1])) * 0.7 : 0
        lean += (target - lean) * (1 - Math.exp(-dt / 145))
        const speed = num('speed', 1)
        t += dt * 0.001 * speed
        show({
          ...colors,
          x,
          t,
          ratio: aspect,
          lean: lean + (0.5 - x) * 1.25,
          w: num('spread', 0.85, 0.05, 3),
          l: num('length', 1, 0.05, 4),
          k: num('strength', 0.8, 0, 1),
        })
        return speed > 0 || Math.abs(target - lean) > 0.001
      }
    }),
  )
}
