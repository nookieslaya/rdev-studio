import { motion } from '../motion.js'
import { scene } from '../gl.js'

export function connectFluid(host) {
  return motion(host, { attributes: true }, (api) =>
    scene(host, api, ({ gl, own, program, color }) => {
      const { num } = api

      const aspectRatio = Math.max(0.5, Math.min(2, host.clientWidth / (host.clientHeight || 1)))
      function buffer(short) {
        const w = Math.round(short * Math.max(1, aspectRatio)),
          h = Math.round(short * Math.max(1, 1 / aspectRatio))
        const tex = own('Texture'),
          fb = own('Framebuffer')
        gl.bindTexture(gl.TEXTURE_2D, tex)
        gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h)
        for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
          gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
        gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
        if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE)
          throw Error('Float framebuffer unavailable')
        return { tex, fb, w, h }
      }
      const narrow = host.clientWidth < 600,
        size = narrow ? 96 : 160,
        res = narrow ? 256 : 512
      const curls = buffer(size),
        forward = buffer(res)
      let v = buffer(size),
        tmp = buffer(size),
        p = buffer(size),
        q = buffer(size),
        d = buffer(res),
        next = buffer(res)
      const common = `
 uniform highp sampler2D V,P,D;
 uniform vec2 px,a,b;
 uniform vec4 m;
 uniform float dt,k,s,f,burst,ratio,seed;
 vec2 r(vec2 x){return x*vec2(ratio,1.);}
 float spot(vec2 x,float width){return exp(-dot(x,x)*width);}
 vec2 twist(vec2 x){return vec2(-x.y,x.x)*spot(x,45.);}
 vec2 vel(vec2 x){return texture(V,x).xy;}
 float pressure(vec2 x){return texture(P,x).x;}
 vec2 trail(){
   vec2 delta=r(m.zw),x=r(uv-m.xy);
   return x+delta*clamp(-dot(x,delta)/max(dot(delta,delta),1e-8),0.,1.);
 }
 float stroke(){return min(1.,length(r(m.zw))*60.);}
 `
      const curl = program(
        common +
          `
 void main(){
   vec2 h=vec2(px.x,0),j=vec2(0,px.y);
   frag=vec4(.5*(vel(uv+h).y-vel(uv-h).y-vel(uv+j).x+vel(uv-j).x),0,0,1);
 }`,
      )
      const advect = program(
        common +
          `
 void main(){
 vec2 x=r(uv-m.xy);
 vec2 h=vec2(px.x,0),j=vec2(0,px.y);
 vec2 grad=vec2(abs(pressure(uv+j*2.))-abs(pressure(uv-j*2.)),
                abs(pressure(uv-h*2.))-abs(pressure(uv+h*2.)));
 float spin=.25*(pressure(uv+h)+pressure(uv-h)+pressure(uv+j)+pressure(uv-j));
 vec2 flow=vel(uv-vel(uv)*dt)*exp(-.65*dt);
 flow+=dt*s*18.*spin*grad/(length(grad)+.004);
 flow+=dt*(1.5+s*6.)*(twist(r(uv-a))-twist(r(uv-b)));
 vec2 z=trail();
 vec2 push=m.zw/max(.045,length(r(m.zw)));
 flow+=k*spot(z,720.)*(push*1.35+s*stroke()*vec2(-z.y,z.x)*24.);
 flow+=k*burst*spot(x,155.)*(x*25.+s*vec2(-x.y,x.x)*14.);
 frag=vec4(clamp(flow,vec2(-2.),vec2(2.)),0,1);
 }`,
      )
      const solve = program(
        common +
          `
 void main(){
 vec2 h=vec2(px.x,0),j=vec2(0,px.y);
 float div=.5*(vel(uv+h).x-vel(uv-h).x+vel(uv+j).y-vel(uv-j).y);
 frag=vec4(.25*(pressure(uv+h)+pressure(uv-h)+pressure(uv+j)+pressure(uv-j)-div),0,0,1);
 }`,
      )
      const project = program(
        common +
          `
 void main(){
 vec2 h=vec2(px.x,0),j=vec2(0,px.y);
 frag=vec4(vel(uv)-.5*vec2(pressure(uv+h)-pressure(uv-h),pressure(uv+j)-pressure(uv-j)),0,1);
 }`,
      )
      const transport = program(
        common +
          `
 void main(){
   vec2 source=uv-dt*vel(uv-.5*dt*vel(uv));
   frag=texture(D,source);
 }`,
      )
      const dye = program(
        common +
          `
 void main(){
 // Limit MacCormack correction to the four original donor cells.
 vec2 source=uv-dt*vel(uv-.5*dt*vel(uv));
 vec2 back=uv+dt*vel(uv+.5*dt*vel(uv));
 vec2 c=texture(P,uv).xy+.5*(texture(D,uv).xy-texture(P,back).xy);
 vec2 corner=(floor(source/px-.5)+.5)*px;
 vec2 l=texture(D,corner).xy,h=texture(D,corner+px).xy;
 vec2 u=texture(D,corner+vec2(px.x,0)).xy,v=texture(D,corner+vec2(0,px.y)).xy;
 c=clamp(c,min(min(l,h),min(u,v)),max(max(l,h),max(u,v)))*exp(-dt*f);
 vec2 ink=vec2(spot(r(uv-a),160.),spot(r(uv-b),160.));
 c+=dt*4.*ink+seed*vec2(spot(r(uv-a),12.),spot(r(uv-b),12.));
 float ring=length(r(uv-m.xy))-.064;
 float deposit=stroke()*spot(trail(),1100.)+burst*exp(-ring*ring*2400.);
 c=mix(c,vec2(.12+.88*m.x,1.-.88*m.x),min(1.,k*deposit*1.6));
 frag=vec4(min(c,vec2(2.)),0,1);
 }`,
      )
      const show = program(
        common +
          `
 uniform vec3 A,B,G;
 void main(){
 vec2 c=texture(D,uv).xy;
 float t=c.x+c.y;
 frag=vec4(mix(G,mix(A,B,c.y/(t+.001)),.84*(1.-exp(-2.6*t))),1);
 }`,
      )
      let clock = 0,
        seed = 1,
        colors
      return ({ dt, mouse, splash, aspect, dirty }) => {
        if (dirty)
          colors = {
            A: color('fluid-from', '#5141ea'),
            B: color('fluid-to', '#ee308f'),
            G: color('fluid-ground', '#100a32'),
          }
        const speed = num('speed', 1),
          step = Math.min(0.04, dt * 0.001 * speed)
        clock += step * 0.5
        const args = {
          dt: step,
          ratio: aspect,
          k: num('strength', 0.85, 0, 1),
          s: num('swirl', 0.7, 0, 1),
          f: num('fade', 0.65, 0, 1),
          a: [0.36 + 0.24 * Math.sin(clock), 0.52 + 0.29 * Math.cos(clock * 1.3)],
          b: [0.64 + 0.23 * Math.cos(clock * 0.8), 0.44 + 0.28 * Math.sin(clock * 1.4)],
          m: mouse,
          burst: +splash,
          seed,
        }
        const px = [1 / v.w, 1 / v.h]
        curl({ px, V: v }, curls)
        advect({ ...args, px, P: curls, V: v }, tmp)
        for (let i = 0; i < 16; i++) {
          solve({ px, V: tmp, P: p }, q)
          ;[p, q] = [q, p]
        }
        project({ px, V: tmp, P: p }, v)
        transport({ dt: step, V: v, D: d }, forward)
        dye({ ...args, P: forward, px: [1 / d.w, 1 / d.h], V: v, D: d }, next)
        ;[d, next] = [next, d]
        show({ ...colors, D: d })
        seed = 0
        return speed > 0
      }
    }),
  )
}
