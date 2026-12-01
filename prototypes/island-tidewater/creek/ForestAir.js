// Native Tidewater AirHaze/AirMotes integration (4811ba48, MIT; see NOTICE).
// Uses declarative biome microclimate parameters from WorldEnvironment /
// BiomeClimateRegistry instead of hardcoded island coordinates, and packs
// overcast mist blending into the existing forestAir uniform block (zero extra
// texture, sampler, or UBO bindings in the 31/32-texture beauty pass).
import { AirHaze } from '../vendor/tidewater/src/post/AirHaze.js';
import { AirMotes } from '../vendor/tidewater/src/fx/AirMotes.js';
import { ShaderModule, UniformBlock } from '../vendor/tidewater/src/engine/gpu/Shader.js';
import { FullscreenPass } from '../vendor/tidewater/src/engine/render/FullscreenPass.js';
import { Vector3 } from '../vendor/tidewater/src/engine/index.js';
import { G } from '../vendor/tidewater/src/core/Globals.js';
import { groveModule, groveWeight } from './GroveDesign.js';
import { worldEnvModule } from './WorldEnvironment.js';

export class ForestAir extends AirHaze {
  constructor(options, terrainData) {
    super(options);
    this.terrainData = terrainData;
    this.activeZone = null;
    this._lastFogTarget = new Vector3();
    this._hasFogTarget = false;
    this.localAir = new UniformBlock('MuseumForestAir', {
      center: ['vec3f', new Vector3(0, 12, 0)],
      radius: ['vec3f', new Vector3(400, 32, 400)],
      sigma: ['f32', 0.00028],
      enabled: ['f32', 1],
      tint: ['vec3f', new Vector3(1, 1, 0.98)],
      overcastMist: ['f32', 0],
      mistColor: ['vec3f', new Vector3(0.45, 0.50, 0.56)],
    }, { label: 'world-fixed regional local atmosphere' });
    this.localModule = new ShaderModule({
      name: 'museumForestAir',
      deps: [worldEnvModule],
      uniforms: this.localAir,
      uniformName: 'forestAir',
      code: `
fn groveAirErf(x:f32)->f32{
 let a=abs(x);let t=1.0/(1.0+.3275911*a);
 let y=1.0-(((((1.061405429*t-1.453152027)*t)+1.421413741)*t-.284496736)*t+.254829592)*t*exp(-a*a);
 return select(-y,y,x>=0.0);
}
fn groveAirSigma(p:vec3f)->f32{let q=(p-forestAir.center)/forestAir.radius;return forestAir.sigma*forestAir.enabled*exp(-dot(q,q));}
// Analytic integral of the same ellipsoidal Gaussian, shared by the marcher,
// its normalization and full-resolution extinction. No terrain texture taps.
// Along one ray only the integration endpoint d changes. Compute the Gaussian
// amplitude, rate and lower erf bound once for every march through the medium.
fn groveAirIntegral(cam:vec3f,dir:vec3f)->vec4f{
 if(forestAir.enabled<.5||forestAir.sigma<=1e-6){return vec4f(0.0);}
 let q=(cam-forestAir.center)/forestAir.radius;let v=dir/forestAir.radius;
 let a=max(dot(v,v),1e-10);let b=dot(q,v);let c=dot(q,q);let perpendicular=c-b*b/a;
 if(perpendicular>12.0){return vec4f(0.0);}
 let sa=sqrt(a);let offset=b/sa;
 let amplitude=forestAir.sigma*forestAir.enabled*exp(-max(perpendicular,0.0))*.886226925/sa;
 return vec4f(amplitude,sa,offset,groveAirErf(offset));
}
fn groveAirRayTau(integral:vec4f,d:f32)->f32{
 if(integral.x==0.0){return 0.0;}
 return max(0.0,integral.x*(groveAirErf(integral.y*d+integral.z)-integral.w));
}
fn groveAirTau(cam:vec3f,dir:vec3f,d:f32)->f32{
 return groveAirRayTau(groveAirIntegral(cam,dir),d);
}
fn groveAirSegment(cam:vec3f,dir:vec3f,d:f32)->vec2f{
 if(forestAir.enabled<.5||forestAir.sigma<=1e-6){return vec2f(0.0);}
 let q=(cam-forestAir.center)/forestAir.radius;let v=dir/forestAir.radius;
 let a=dot(v,v);let b=dot(q,v);let det=b*b-a*(dot(q,q)-9.0);
 if(det<=0.0){return vec2f(0.0);}
 let r=sqrt(det);return clamp(vec2f((-b-r)/a,(-b+r)/a),vec2f(0.0),vec2f(d));
}
`,
    });
  }

  get module() {
    const m = super.module;
    if (!this._forestModule) {
      m.deps.push(this.localModule);
      m.code += `
fn groveAirInScatter(cam:vec3f,dir:vec3f,d:f32)->f32{
 let hc=max(cam.y-frame.seaLevel,0.0);
 let tau=(hazeLayerDepth(HZ_MARINE_SIGMA,HZ_MARINE_H,hc,dir.y,d)+hazeLayerDepth(HZ_AEROSOL_SIGMA,HZ_AEROSOL_H,hc,dir.y,d))*hazeParams.density+groveAirTau(cam,dir,d);
 return 1.0-exp(-tau);
}
`;
      this._forestModule = true;
    }
    return m;
  }

  get compositeModule() {
    const m = super.compositeModule;
    if (!this._forestComposite) {
      const raySeam = 'let dist = R.dist; let dir = R.dir; let sky = R.sky;';
      const fogAtmoSeam = 'var fog = atmosphereSkyLuminance( vh );';
      const a = 'let tau = ( hazeLayerDepth( HZ_MARINE_SIGMA, HZ_MARINE_H, camH, dir.y, dist ) + hazeLayerDepth( HZ_AEROSOL_SIGMA, HZ_AEROSOL_H, camH, dir.y, dist ) ) * hazeParams.density;';
      const b = 'hazeInScatter( camH, dir.y, min( dist, 2500.0 ) )';
      if (!m.code.includes(raySeam) || !m.code.includes(fogAtmoSeam) || !m.code.includes(a) || !m.code.includes(b)) {
        throw Error('Pinned native haze composite seam changed');
      }
      // Ultra-far ocean pixels (z > 231 km near camera.far = 300 km at high altitude)
      // fall below reversed-Z 1e-7. Check underwaterMask ONLY when sky == true so
      // non-sky pixels (scene majority) perform 0 extra underwaterMask loads!
      m.code = m.code.replace(raySeam, `var dist = R.dist; let dir = R.dir; var sky = R.sky;
			if ( sky ) {
				let rMaskSz = vec2i( textureDimensions( underwaterMask ) );
				let rMaskPx = clamp( vec2i( uv * vec2f( rMaskSz ) ), vec2i( 0 ), rMaskSz - 1 );
				if ( textureLoad( underwaterMask, rMaskPx, 0 ).g > 0.5 ) {
					sky = false;
					dist = HZ_FAR_CLAMP;
				}
			}`);
      // Use the exact same overcast/storm skyAtmoWeather(vh) as MuseumSky so distant
      // ocean/terrain melts seamlessly into the horizon sky with zero brightness step.
      m.code = m.code.replace(fogAtmoSeam, '#if HZ_MOON\n\t\t\tvar fog = skyAtmoWeather( vh );\n#else\n\t\t\tvar fog = atmosphereSkyLuminance( vh );\n#endif');
      // At high altitude in overcast/rain, gently boost far-horizon extinction so the
      // 60 km far ocean edge reaches full fog opacity before meeting the sky backdrop.
      m.code = m.code.replace(a, `let highOcBoost = 1.0 + smoothstep( 0.35, 0.90, worldEnv.weather.w ) * smoothstep( 120.0, 750.0, camH ) * 0.65;
				let tau = ( hazeLayerDepth( HZ_MARINE_SIGMA, HZ_MARINE_H, camH, dir.y, dist ) + hazeLayerDepth( HZ_AEROSOL_SIGMA, HZ_AEROSOL_H, camH, dir.y, dist ) ) * hazeParams.density * highOcBoost + groveAirTau(underwaterParams.camPos,dir,dist);`);
      m.code = m.code.replace('var acc = vec2f( 0.0 );', 'var acc = vec3f( 0.0 );').replace('acc += s.xy * wt;', 'acc += s.xyw * wt;');
      const hook = 'out = max( out + near - deficit, vec3f( 0.0 ) );';
      if (!m.code.includes(hook)) throw Error('Pinned native haze energy composite changed');
      m.code = m.code.replace(hook, hook + `
    let tauLocal=groveAirTau(underwaterParams.camPos,dir,dist);
    if(tauLocal>1e-5){
     let exactGlobal=hazeInScatter(camH,dir.y,min(dist,2500.0));
     let exactTotal=groveAirInScatter(underwaterParams.camPos,dir,min(dist,2500.0));
     let globalAll=clamp(sh.y*exactGlobal,0.0,exactTotal);let localAll=max(exactTotal-globalAll,0.0);
     let globalLit=sat(sh.x)*globalAll;let localLit=sat(sh.z)*localAll;
     let tauGlobal=(hazeLayerDepth(HZ_MARINE_SIGMA,HZ_MARINE_H,camH,dir.y,dist)+hazeLayerDepth(HZ_AEROSOL_SIGMA,HZ_AEROSOL_H,camH,dir.y,dist))*hazeParams.density;
     let localFog=fog*forestAir.tint;let localEp=Ep*forestAir.tint;
     var physical=c.rgb*exp(-tauGlobal-tauLocal)+fog*globalAll*(1.0-fSun*(1.0-h));
     physical+=(Ep*globalLit*(1.0-h)+localEp*localLit)*hazeParams.shafts-fog*fSun*(globalAll-globalLit)*h;
     physical+=localFog*localAll*(1.0-fSun);
     // The atmospheric sky already contains the global aerosol. Only the
     // new local volume gets an extra transmission / emission here.
     if(sky){physical=c.rgb*exp(-tauLocal)-fog*fSun*(globalAll-globalLit)+localFog*localAll*(1.0-fSun)+localEp*localLit*hazeParams.shafts;}
     out=mix(out,max(physical,vec3f(0.0)),smoothstep(1e-5,.001,tauLocal));
    }
   `);
      this._forestComposite = true;
    }
    return m;
  }

  createMarchPass() {
    // Native 16 global samples plus 8 samples restricted to the local medium's
    // intersection, in the existing march pass. No extra render targets/pass.
    return new FullscreenPass({
      label: 'haze march',
      modules: [this.module],
      defines: { ...this._defines(), MUSEUM_HAZE_MARCH: 1 },
      colorFormats: ['rgba16float'],
      code: `
fn fragment(in:FSIn)->vec4f{
 let R=hazeRay(in.uv);var out=vec4f(0.0,0.0,R.dist,0.0);
 if(hazeParams.enabled>.5&&frame.cameraUnderwater<.5&&hazeParams.shafts>0.0){
  let cam=underwaterParams.camPos;let tMax=min(R.dist,2500.0);
  let localIntegral=groveAirIntegral(cam,R.dir);
  let jitter=fract(interleavedGradientNoise(in.pos.xy)+hazeParams.frame*.61803398875);
  let sigM=HZ_MARINE_SIGMA*hazeParams.density;let sigA=HZ_AEROSOL_SIGMA*hazeParams.density;
  var lit=0.0;var all=0.0;var localLit=0.0;var localAll=0.0;var tau=0.0;var tPrev=0.0;
  var sc0:array<vec4f,4>;var scd:array<vec4f,4>;
  let last=i32(shadowParams.count)-1;
  var shadowReach=0.0;
  if(shadowParams.enabled>.5){
   for(var c=0;c<=last;c++){
    sc0[c]=shadowParams.matrices[c]*vec4f(cam,1.0);
    scd[c]=shadowParams.matrices[c]*vec4f(R.dir,0.0);
    let b=shadowParams.blend[c];
    let margin=max(max(b.z,b.w),1e-5);
    shadowReach=max(shadowReach,select(b.y+margin*.5,b.y,c==last));
   }
  }
  for(var i=0;i<16;i++){
   let u=(f32(i)+jitter)/16.0;let t=u*u*tMax;let dt=u*.125*tMax;let P=cam+R.dir*t;
   let h=max(P.y-frame.seaLevel,0.0);let sig=exp(h/-HZ_MARINE_H)*sigM+exp(h/-HZ_AEROSOL_H)*sigA;
   tau+=sig*(t-tPrev);tPrev=t;let Tr=exp(-tau-groveAirRayTau(localIntegral,t));let w=sig*Tr*dt;
   var v=1.0;
   let d=length(P-frame.cameraPos);
   if(shadowParams.enabled>.5 && d<=shadowReach){
    for(var c=0;c<=last;c++){
     let b=shadowParams.blend[c];
     let center=(b.x+b.y)*.5;
     let margin=max(select(b.w,b.z,d<center),1e-5);
     let csmX=b.x-margin*.5;
     let csmY=select(b.y+margin*.5,b.y,c==last);
     if(d>=csmX&&d<=csmY){
      var ratio=clamp(min(d-csmX,csmY-d)/margin,0.0,1.0);
      if(c==0&&d<=center){ratio=1.0;}
      let sc=sc0[c]+scd[c]*t;let uv=vec2f(sc.x*.5+.5,.5-sc.y*.5);
      if(!(any(uv<=vec2f(0.0))||any(uv>=vec2f(1.0))||sc.z>1.0)){
       let cv=select(0.0,1.0,sc.z-2e-5<=_shadowDepth(uv,c));
       v-=(1.0-cv)*ratio;
      }
     }
    }
    v=max(v,0.0);
   }
#if HZ_TERRAIN
   if(v>0.0){v*=terrainSunShadowAt(P);}
#endif
#if HZ_CLOUDS
   if(v>0.0 && cloudsParams.shadowStrength!=0.0){
    let L=frame.sunDir;
    let g=P.xz-L.xz*(max(P.y,0.0)/max(L.y,.08));
    v*=cloudsShadow(g);
   }
#endif
   lit+=w*v;all+=w;
  }
  let seg=groveAirSegment(cam,R.dir,tMax);let step=(seg.y-seg.x)/8.0;
  if(step>.001){
   let hc=max(cam.y-frame.seaLevel,0.0);
   for(var i=0;i<8;i++){
    let t=seg.x+(f32(i)+jitter)*step;let P=cam+R.dir*t;
    let globalTau=(hazeLayerDepth(HZ_MARINE_SIGMA,HZ_MARINE_H,hc,R.dir.y,t)+hazeLayerDepth(HZ_AEROSOL_SIGMA,HZ_AEROSOL_H,hc,R.dir.y,t))*hazeParams.density;
    let w=groveAirSigma(P)*exp(-globalTau-groveAirRayTau(localIntegral,t))*step;
    var lv=1.0;
    let d=length(P-frame.cameraPos);
    if(shadowParams.enabled>.5 && d<=shadowReach){
     for(var c=0;c<=last;c++){
      let b=shadowParams.blend[c];
      let center=(b.x+b.y)*.5;
      let margin=max(select(b.w,b.z,d<center),1e-5);
      let csmX=b.x-margin*.5;
      let csmY=select(b.y+margin*.5,b.y,c==last);
      if(d>=csmX&&d<=csmY){
       var ratio=clamp(min(d-csmX,csmY-d)/margin,0.0,1.0);
       if(c==0&&d<=center){ratio=1.0;}
       let sc=sc0[c]+scd[c]*t;let uv=vec2f(sc.x*.5+.5,.5-sc.y*.5);
       if(!(any(uv<=vec2f(0.0))||any(uv>=vec2f(1.0))||sc.z>1.0)){
        let cv=select(0.0,1.0,sc.z-2e-5<=_shadowDepth(uv,c));
        lv-=(1.0-cv)*ratio;
       }
      }
     }
     lv=max(lv,0.0);
    }
#if HZ_TERRAIN
    if(lv>0.0){lv*=terrainSunShadowAt(P);}
#endif
#if HZ_CLOUDS
    if(lv>0.0 && cloudsParams.shadowStrength!=0.0){
     let L=frame.sunDir;
     let g=P.xz-L.xz*(max(P.y,0.0)/max(L.y,.08));
     lv*=cloudsShadow(g);
    }
#endif
    localLit+=w*lv;localAll+=w;
   }
  }
  let exact=hazeInScatter(max(cam.y-frame.seaLevel,0.0),R.dir.y,tMax);out=vec4f(lit/max(all,1e-12),all/max(exact,1e-12),R.dist,localLit/max(localAll,1e-12));
 }
 return out;
}
`,
    });
  }

  createTemporalPass(src) {
    return new FullscreenPass({
      label: 'haze shafts temporal',
      modules: [this.module],
      defines: this._defines(),
      bindings: { hzCur: { texture: () => this.low.texture }, hzPrev: { texture: () => this.hist[src].texture } },
      colorFormats: ['rgba16float'],
      code: `
fn fragment(in:FSIn)->vec4f{
 let size=vec2i(textureDimensions(hzCur));let p=vec2i(in.pos.xy);let cur=textureLoad(hzCur,p,0);var out=cur;
 if(hazeParams.histValid>.5){
  var lo=cur.xyw;var hi=cur.xyw;
  for(var k=0;k<9;k++){let s=textureLoad(hzCur,clamp(p+vec2i(k%3-1,k/3-1),vec2i(0),size-1),0).xyw;lo=min(lo,s);hi=max(hi,s);}
  let R=hazeRay(in.uv);let world=underwaterParams.camPos+R.dir*cur.z;let clip=frame.prevViewProjNoJitter*vec4f(world,1.0);
  if(clip.w>1e-4){let puv=clip.xy/clip.w*vec2f(.5,-.5)+.5;if(all(puv>=vec2f(0.0))&&all(puv<=vec2f(1.0))){
   let prev=textureSampleLevel(hzPrev,smpLinearClamp,puv,0.0);let expect=length(world-frame.prevCameraPos);
   if(abs(prev.z-expect)<expect*.05+.3){let val=mix(clamp(prev.xyw,lo,hi),cur.xyw,.12);out=vec4f(val.x,val.y,cur.z,val.z);}
  }}
 }
 return out;
}
`,
    });
  }

  render() {
    if (!this._passes) this._build();
    // Skip both half-res 4K haze march & temporal render passes completely when
    // shafts are inactive (full night, overcast, drizzle, rain, or underwater),
    // because hazeApply skips reading hazeLow & hazeSS whenever shafts <= 0.
    if (this.enabled.value <= 0.5 || this.shafts.value <= 0 || (G.cameraUnderwater?.value ?? 0) > 0.5) {
      this._histValid = false;
      return;
    }
    super.render();
  }

  // Declarative environment hook driven by WorldEnvironment + BiomeClimateRegistry.
  applyEnvironment({ density, shafts, climate, overcastMist = 0, mistColor = null, dt = 1 / 60 }) {
    if (Number.isFinite(density)) this.density.value = density;
    if (Number.isFinite(shafts)) this.shafts.value = shafts;
    const f = this.localAir.fields;
    f.overcastMist.value = Math.max(0, Math.min(1, overcastMist));
    if (Array.isArray(mistColor) && mistColor.length >= 3) {
      f.mistColor.value.set(mistColor[0], mistColor[1], mistColor[2]);
    }
    if (climate) {
      const zoneChanged = this.activeZone !== climate.id;
      const radiusChanged = f.radius.value.distanceToSquared(climate.fogRadius) > 1e-4;
      const tintChanged = f.tint.value.distanceToSquared(climate.fogTint) > 1e-6;
      const followsVisitor = climate.fogFollowsVisitor ?? (climate.weight === 0);

      if (zoneChanged) {
        this.activeZone = climate.id;
        f.center.value.copy(climate.fogCenter);
        f.radius.value.copy(climate.fogRadius);
        f.tint.value.copy(climate.fogTint);
        this._lastFogTarget.copy(climate.fogCenter);
        this._hasFogTarget = true;
        this._histValid = false;
      } else {
        if (radiusChanged) {
          f.radius.value.copy(climate.fogRadius);
          this._histValid = false;
        }
        if (tintChanged) {
          f.tint.value.copy(climate.fogTint);
        }
        if (followsVisitor) {
          // Keep the local Gaussian world-fixed inside a generous local deadzone
          // (using the same 2.5x vertical ellipsoid aspect as BiomeClimate so hillside
          // walks never drag or pop), smoothly time-damp during walking/flight (even
          // cross-island 500 m/s flight) without breaking temporal haze history, and
          // snap cleanly only on genuine single-frame teleports/landmark jumps.
          const rx = Math.max(f.radius.value.x, 1);
          const ry = Math.max(f.radius.value.y * 2.5, 1);
          const rz = Math.max(f.radius.value.z, 1);
          const jumpX = this._hasFogTarget ? (climate.fogCenter.x - this._lastFogTarget.x) / rx : 0;
          const jumpY = this._hasFogTarget ? (climate.fogCenter.y - this._lastFogTarget.y) / ry : 0;
          const jumpZ = this._hasFogTarget ? (climate.fogCenter.z - this._lastFogTarget.z) / rz : 0;
          const singleFrameJump = Math.hypot(jumpX, jumpY, jumpZ);
          const dx = (climate.fogCenter.x - f.center.value.x) / rx;
          const dy = (climate.fogCenter.y - f.center.value.y) / ry;
          const dz = (climate.fogCenter.z - f.center.value.z) / rz;
          const normDist = Math.hypot(dx, dy, dz);
          if (singleFrameJump > 0.75) {
            f.center.value.copy(climate.fogCenter);
            this._histValid = false;
          } else if (normDist > 0.16) {
            const stepDt = Math.min(0.1, Math.max(0, Number.isFinite(dt) ? dt : 1 / 60));
            const excess = Math.min(1, (normDist - 0.16) / 0.35);
            const dampK = stepDt > 0 ? (1 - Math.exp(-stepDt / 0.85)) * (0.35 + 0.65 * excess) : 0;
            const leashK = normDist > 0.55 ? (1 - 0.55 / normDist) : 0;
            const k = Math.max(dampK, leashK);
            if (k > 0) f.center.value.lerp(climate.fogCenter, k);
          }
        } else if (f.center.value.distanceToSquared(climate.fogCenter) > 1e-4) {
          // Runtime hot-update of a registered fixed-center biome
          f.center.value.copy(climate.fogCenter);
          this._histValid = false;
        }
        this._lastFogTarget.copy(climate.fogCenter);
        this._hasFogTarget = true;
      }
      // Humid rainy air softly amplifies valley/forest mist
      const humidScale = 1 + overcastMist * 0.42;
      f.sigma.value = climate.fogSigma * humidScale;
    }
  }

  updateRegion() {
    // Driven declaratively via applyEnvironment() from WorldEnvironment.
  }

  setLocalEnabled(on) {
    this.localAir.fields.enabled.value = on ? 1 : 0;
    this._histValid = false;
  }

  stats() {
    return {
      enabled: this.localAir.fields.enabled.value,
      activeZone: this.activeZone,
      density: this.density.value,
      shafts: this.shafts.value,
      overcastMist: this.localAir.fields.overcastMist.value,
      mistColor: this.localAir.fields.mistColor.value.toArray(),
      center: this.localAir.fields.center.value.toArray(),
      radius: this.localAir.fields.radius.value.toArray(),
      sigma: this.localAir.fields.sigma.value,
      tint: this.localAir.fields.tint.value.toArray(),
      pass: 'native haze march + temporal + depth-aware composite; declarative BiomeClimate ellipsoid + zero-binding overcast mist blend',
      steps: { global: 16, local: 8 },
      normalization: 'same analytic Gaussian in extinction, march transmittance and exact in-scatter',
      history: this._histValid,
    };
  }
}

export class ForestMotes extends AirMotes {
  constructor(options, field, terrainData) {
    super({ ...options, count: 1400, box: 10 });
    this.active = true;
    this.weatherScale = 1;
    this.data = terrainData;
    this.windScale = 0.08;
    const m = this.material;
    m.name = 'Museum forest air motes';
    m.modules.push(groveModule, field.module);
    const change = (a, b) => { if (!m.vertex.includes(a)) throw Error('Pinned native AirMotes seam changed: ' + a.slice(0, 45)); m.vertex = m.vertex.replace(a, b); };
    change('let isGnat = id < 48.0;', 'let isGnat = false;');
    change('let isSeed = id >= 48.0 && id < 96.0;', 'let isSeed = false;');
    change('let rMote = mix( 0.00015, 0.0005, h2.x * h2.x ) * mix( 1.0, 0.6, salt ) * select( 1.0, 2.2, h2.y > 0.96 );',
      'let fineDust = mix( 0.00015, 0.0005, h2.x * h2.x ) * mix( 1.0, 0.6, salt ) * select( 1.0, 2.2, h2.y > 0.96 ); let rMote = select(fineDust,mix(.0025,.0045,h2.x),h2.y>.975);');
    change('frame.windSpeed * 0.25', 'frame.windSpeed * 0.08');
    change('let density = select( select( dMote, dSeed, isSeed ), dGnat, isGnat );', 'let density=museumGroveWeight(xz0)*day*.7;');
    change('sunShadowCascadeHard( p, 0 )', 'sunShadowHard( p )');
    change('let a = cover * fade * keep * air.intensity;', `let water=creekFieldAt(p.xz);let inWater=water.y<0.0&&p.y<water.x+.06;
 let a=cover*fade*keep*air.intensity*select(1.0,0.0,inWater);`);
    change('v.prevWorldPos = v.worldPos - vel * frame.dt;', `let oldP=p-vel*frame.dt;
 let oldGround=terrainHeightAt(xz0-windV.xz*frame.dt);let before=oldP+vec3f(0.0,oldGround-ht,0.0);
 let oldV=normalize(frame.prevCameraPos-before);let oldRight=normalize(cross(vec3f(0.0,1.0,0.0),oldV)+vec3f(1e-5,0.0,0.0));let oldUp=cross(oldV,oldRight);
 let oldPixel=max(length(frame.prevCameraPos-before),.05)*2.0/(p11*frame.resolution.y);let oldSize=max(r,oldPixel*1.2);
 v.prevWorldPos=before+oldRight*(corner.x*oldSize)+oldUp*(corner.y*oldSize);`);
    m.needsUpdate = true;
    this.mesh.name = 'Native forest motes, own habitat';
  }

  update(dt, camera, water) {
    const p = camera.position;
    const h = p.y - this.data.heightAt(p.x, p.z);
    const a = Math.max(0, Math.min(1, (12 - h) / 5));
    const scale = this.weatherScale < 0.01 ? 0 : this.weatherScale;
    this.intensity.value = this.active ? groveWeight(p.x, p.z) * a * scale : 0;
    super.update(dt, camera, water);
  }

  stats() {
    return {
      active: this.active,
      weatherScale: this.weatherScale,
      visible: this.mesh.visible,
      count: 1400,
      intensity: this.intensity.value,
      box: 10,
      windScale: this.windScale,
      space: 'world phase, native drift + own previous pose; smooth world habitat / height / inland water / weather exclusion',
      kind: 'native dust with 2.5% millimetre organic particles; suppressed in rain & heavy overcast',
    };
  }
}
