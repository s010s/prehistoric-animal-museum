// Application composition of Tidewater 4811ba48 (MIT, DRG Software Solutions).
// Ocean simulation/materials stay native; geography and inland volume are ours.
import {Mesh,Vector2} from '../vendor/tidewater/src/engine/index.js';
import {UniformBlock} from '../vendor/tidewater/src/engine/webgpu.js';
import {ShaderModule} from '../vendor/tidewater/src/engine/gpu/Shader.js';
import {IslandOceanLOD} from './IslandOceanLOD.js';
import {G} from '../vendor/tidewater/src/core/Globals.js';
import {LAYERS} from '../vendor/tidewater/src/core/SceneRenderer.js';
import {OceanFFT} from '../vendor/tidewater/src/ocean/OceanFFT.js';
import {WaterSurface} from '../vendor/tidewater/src/ocean/WaterSurface.js';
import {MuseumWaterMaterial} from './MuseumWaterMaterial.js';
import {mainTidalShading} from './MainEstuary.js';
import {coastalWaterOptics} from './CoastalWaterOptics.js';
import {installCoastalPhase} from './CoastalWaveClimate.js';
import {useHybridShoreDirection} from './CoveShoreField.js';
import {WaterQuery} from '../vendor/tidewater/src/ocean/WaterQuery.js';
import {createFoamTexture} from '../vendor/tidewater/src/ocean/FoamTexture.js';
import {SeaDetail} from '../vendor/tidewater/src/ocean/SeaDetail.js';
import {ShoreWaves} from '../vendor/tidewater/src/ocean/ShoreWaves.js';
import {TravellingShoreSim,TravellingBreakers} from './TravellingSurf.js';
import {SurfFoam} from '../vendor/tidewater/src/ocean/SurfFoam.js';
import {Caustics} from '../vendor/tidewater/src/ocean/Caustics.js';
import {installUnderwaterLighting} from '../vendor/tidewater/src/ocean/UnderwaterLighting.js';
import {Spray} from '../vendor/tidewater/src/fx/Spray.js';
import {waterRainRippleModule} from './WorldEnvironment.js';

const names=['waterQueryDispAt','waterQueryHeightAtXZ','waterQueryResult','waterQueryHeightAt','waterQueryCameraState'];
function renderCopy(module){
 let code=module.code;
 for(const name of names)code=code.replaceAll(new RegExp('\\b'+name+'\\b','g'),name.replace('waterQuery','oceanQuery'));
 return new ShaderModule({name:'museum-'+module.name,deps:module.deps,bindings:module.bindings,code});
}

export class CreekSeaQuery {
 constructor(renderer,surface,field,terrain){
  this.ocean=new WaterQuery(renderer,surface);this.field=field;this.terrain=terrain;
  this.cpu=new Float32Array(256);this.cpuValid=true;this.points=new Map([[0,[0,0]]]);
  const results=renderCopy(this.ocean.resultsModule),height=renderCopy(this.ocean.heightModule);
  // Preserve native query dispatch, normal solve, slot layout and async readback.
  // Feed it the inland mean as well: slot 0 is now the same-frame hybrid camera
  // result, calculated once rather than re-evaluated by every post pixel.
  this.ocean._heightModule=new ShaderModule({name:'museum-query-input',deps:[height,field.module],code:`
fn waterQueryHeightAtXZ(p:vec2f)->f32{
 if(museumEstuaryOwns(p)){return creekMeanAt(p);}
 return mix(oceanQueryHeightAtXZ(p),creekMeanAt(p),museumEstuaryBlend(p));
}
`});
  this.resultsModule=new ShaderModule({name:'museum-water-camera',deps:[results],code:`
fn waterQueryCameraState()->vec4f{return oceanQueryCameraState();}
`});
  const domain=new ShaderModule({name:'museum-water-domain',deps:[field.module,surface.terrain.module],code:`
fn museumHasCreek(p:vec2f)->bool{return creekContains(p)&&creekMeanAt(p)>terrainHeightAt(p)-0.01;}
`});
  // The post medium only probes the lens (~0.1m from the camera). Use the
  // same-frame native height/normal there; full FFT Eulerian queries remain in
  // simulation and spray. This keeps the beauty pass within 32 texture bindings.
  this.lensField=[0,0,0,0];
  this.lensRegion=new UniformBlock('MuseumCameraRegion',{inland:['f32',-1],fresh:['f32',0]});
  this.mediumModule=new ShaderModule({name:'museum-lens-water',deps:[this.resultsModule,domain,coastalWaterOptics],uniforms:this.lensRegion,uniformName:'museumCameraRegion',code:`
fn museumCameraInland(p:vec2f)->bool{
 // Re-evaluate the exact GPU predicate at the freshwater edge. Away from it
 // every pixel shares the same region for the camera's scattering integral.
 if(museumCameraRegion.inland<0.0){return creekContains(p);}
 return museumCameraRegion.inland>.5;
}
fn waterQueryHeightAtXZ(p:vec2f)->f32{
 if(museumHasCreek(p)){return creekMeanAt(p);}
 let s=oceanQueryCameraState();
 // When the lens is well below a calm estuary/sea surface (> 14 cm, beyond the
 // 10 cm near clip plane), no pixel without a water hit can start in air.
 if(frame.cameraPos.y<s.x-0.14&&dot(s.yz,s.yz)<0.04){return 1e4;}
 if(terrainHeightAt(p)>=frame.seaLevel+0.6){return -90.0;}
 let estuaryBase=mix(frame.seaLevel,creekMeanAt(p),museumEstuaryBlend(p));
 let ny=sqrt(max(1.0-dot(s.yz,s.yz),0.01));
 let delta=p-frame.cameraPos.xz;
 if(length(delta)>2.0){return select(estuaryBase,max(estuaryBase,s.x),frame.cameraPos.y<s.x);}
 return s.x-dot(delta,s.yz)/ny;
}
`});
  this.module=new ShaderModule({name:'museum-water-volumes',deps:[this.resultsModule,domain,height],code:`
fn waterQueryHeightAtXZ(p:vec2f)->f32{
 if(museumHasCreek(p)){return creekMeanAt(p);}
 if(terrainHeightAt(p)<frame.seaLevel+0.6){return mix(oceanQueryHeightAtXZ(p),creekMeanAt(p),museumEstuaryBlend(p));}
 return -90.0;
}
fn waterQueryHeightAt(slot:u32)->f32{return oceanQueryHeightAt(slot);}
fn waterQueryResult(slot:u32)->vec4f{return oceanQueryResult(slot);}
`});
 }
 allocate(name,n=1){return this.ocean.allocate(name,n);}
 sample(x,z,ground=this.terrain.heightAt(x,z),levels){
  const f=this.field.sample(x,z);
  if(f[1]<.05&&f[0]>G.seaLevel.value+.5&&f[0]>ground-.01){
   if(levels)levels.mean=f[0];
   return f;
  }
  if(ground<G.seaLevel.value+.6){
   let h=G.seaLevel.value;const weight=f[1]<-1?Math.max(0,Math.min(1,(f[0]-G.seaLevel.value)/.2)):0;h=h*(1-weight)+f[0]*weight;
   if(levels)levels.mean=h;
   if(this.ocean.cpuValid)for(const [i]of this.points){const k=i*4,q=this.ocean.resultInputs;if(Math.hypot(q[k]-x,q[k+1]-z)<2){h=this.ocean.cpu[k];break;}}
   return [h,ground-h,0,0];
  }
  if(levels)levels.mean=ground-.2;
  return [ground-.2,10000,0,0];
 }
 height(x,z){const f=this.sample(x,z);return f[1]<.05?f[0]:-90;}
 setPoint(i,x,z){this.points.set(i,[x,z]);this.ocean.setPoint(i,x,z);this.cpu[i*4]=this.sample(x,z)[0];}
 setCamera(x,z){
  this.points.set(0,[x,z]);this.ocean.setCamera(x,z);this.cpu[0]=this.height(x,z);
  const [level,edge]=this.field.sample(x,z,this.lensField),datum=G.seaLevel.value+.5;
  const inland=edge<-.05&&level>datum+.05;
  const outside=edge>.15||level<datum-.05;
  this.lensRegion.fields.inland.value=inland?1:outside?0:-1;
  // Same smooth weights as museumInlandWeightForField, once at the lens
  // rather than a hydrology texture lookup in every scattering sample.
  const h=Math.max(0,Math.min(1,(level-G.seaLevel.value)/1.5));
  const t=Math.max(0,Math.min(1,edge/8));
  this.lensRegion.fields.fresh.value=h*h*(3-2*h)*(1-t*t*(3-2*t));
 }
 update(){this.ocean.update();for(const [i,p]of this.points)this.cpu[i*4]=i===0?this.height(...p):this.sample(...p)[0];}
 cameraState(){const mk=e=>Object.assign(new String(e),{module:this.resultsModule});const r=mk('waterQueryCameraState()');for(const c of 'xyzw')r[c]=mk('waterQueryCameraState().'+c);return r;}
}

export function createCoastalOcean(app,data){
 const {engine,terrainGPU,scene,sky,clouds,sceneRenderer,refraction}=app;
 const fft=new OceanFFT(engine),foamTexture=createFoamTexture(engine);
 // Aerial exploration must not expose a finite ocean edge inside the 60km
 // camera frustum. Outer rings add coarse patches, not extra fine waves.
 const oceanLOD=new IslandOceanLOD(data.terrain);
 const surface=new WaterSurface({fft,cdlod:oceanLOD,foamTexture});surface.terrain=terrainGPU;
 const seaDetail=new SeaDetail();surface.detail=seaDetail;
 const shore=new ShoreWaves(terrainGPU);useHybridShoreDirection(shore,app.shoreField);surface.shore=shore;
 shore.module.deps.push(mainTidalShading);
 installCoastalPhase(shore);
 // The local direction map is clamped at its edge. A clamped texel on a
 // different bay must not colour all the shallow water beyond that window.
 const localMedium='if ( shoreP.dirOn > 0.5 ) { expo = shoreDirAt( xz ).z; }';
 if(!shore.module.code.includes(localMedium))throw Error('Native surf medium direction changed');
 shore.module.code=shore.module.code.replace(localMedium,`let uv=(xz-shoreP.dirMin)/shoreP.dirSize;
   if(shoreP.dirOn>.5 && all(uv>vec2f(.005)) && all(uv<vec2f(.995))){expo=shoreDirAt(xz).z;}`);
 const {x:cx,z:cz}=data.coast.coast;
 const shoreSim=new TravellingShoreSim(engine,{terrainGPU,shore,shelf:data.cove.continuous,center:new Vector2(cx,cz),size:480,res:768});surface.shoreSim=shoreSim;
 const surfFoam=new SurfFoam({shoreSim});surface.foamShading=args=>surfFoam.shading(args);
 const surfSeam='smoothstep( 7.0, 3.0, a.depth ) * shoreSimInside( shoreSimUvOf( xz ) )';
 if(!surfFoam.module.code.includes(surfSeam))throw Error('Native surf appearance seam changed');
 surfFoam.module.code=surfFoam.module.code.replace(surfSeam,surfSeam+' * museumSurfDetailAt(xz)');
 const caustics=new Caustics(engine,fft);caustics.detail=seaDetail;
 const underwaterLighting=installUnderwaterLighting({fft,caustics,clouds,terrain:terrainGPU,shore,surface,shoreSim});
 underwaterLighting.helpers.code=underwaterLighting.helpers.code.replace('shoreSimSample( xz ).x * 0.8','shoreSimSample( xz ).x * museumSurfDetailAt(xz) * 0.8');
 // The installed objects have not been compiled. Give the native functions
 // distinct names, then our hooks can delegate the sea branch without a second
 // copy of their resource graph (module de-duplication uses object identity).
 for(const [mod,name]of [[underwaterLighting.direct,'hookDirectModulation'],[underwaterLighting.ambient,'hookAmbientModulation'],[underwaterLighting.shadowPos,'hookShadowPosition']])mod.code=mod.code.replaceAll(name,'ocean'+name);
 // The creek lighting hooks blend the two already-lit receivers at the
 // estuary. Keep the native marine caustic and ambient paths in sea water.
 underwaterLighting.direct.deps.push(coastalWaterOptics);
 for(const module of [underwaterLighting.direct,underwaterLighting.ambient]){
  const extinction='frame.waterAbsorption + frame.waterScattering';
  if(!module.code.includes(extinction))throw Error('Native ocean light extinction changed');
  module.code=module.code.replace(extinction,'museumAbsorption(0.0) + museumScattering(0.0)');
 }
 // The light map stores resolved splashes at 25 cm near the visitor and 2 m
 // farther away. A distant smoothed water surface cannot cast the stored
 // centimetre-scale foam shadow. Otherwise black chevrons march along the
 // seabed even with the ocean drawn smooth or hidden in inspection mode.
 const lightSample='let lw = uwMapLookup( P.xz, true );';
 if(!underwaterLighting.direct.code.includes(lightSample))throw Error('Native subtidal light seam changed');
 underwaterLighting.direct.deps.push(mainTidalShading);
 underwaterLighting.direct.code=underwaterLighting.direct.code.replace(lightSample,`var lw=uwMapLookup(P.xz,true);
 let cell=distance(frame.cameraPos,P)/80.0;
 let unresolved=museumMainTidalWeight(P.xz)*smoothstep(.75,2.75,cell);
 lw.height=mix(lw.height,lw.mean,unresolved);lw.slope*=1.0-unresolved;lw.foam*=1.0-unresolved;`);
 const oceanModule=surface.module; oceanModule.deps.push(data.field.module,mainTidalShading,waterRainRippleModule);
 // A plunging crest is sub-metre geometry. At aerial CDLOD spacings its
 // vertex normals/foam alias into white diamonds. Retain the native close
 // waves; converge their unresolved component continuously to its mean.
 const shoreReview=new UniformBlock('MuseumShoreDetail',{legacy:['f32',0]});
 oceanModule.deps.push(new ShaderModule({name:'museum-shore-detail',uniforms:shoreReview,uniformName:'museumShoreDetail',code:''}));
 const shoreSeam='let sw = shoreEvaluate( worldXZ, depth, ground );';
 if(!oceanModule.code.includes(shoreSeam))throw Error('Native shore detail seam changed');
 oceanModule.code=oceanModule.code.replace(shoreSeam,`${shoreSeam}
  let resolved=mix(1.0-smoothstep(.75,2.75,spacing),1.0,museumShoreDetail.legacy);
  // The breaking lip is shorter than the incident swell. A metre-scale
  // grid can lose the former while still carrying the latter over the bar.
  let wavelength=shoreP.period*sqrt(9.81*clamp(depth,.3,25.0));
  let resolvedSwell=1.0-smoothstep(.13,.40,spacing/wavelength);
  let phase=sw.u*6.2831853;
  let swell=shoreP.amplitude*sw.env*smoothstep(.0,1.8,depth)*resolvedSwell;
  let broadHeight=cos(phase)*swell;
  let broadSlope=sw.dir*(6.2831853/wavelength*swell*sin(phase));
  let broadN=normalize(vec3f(-broadSlope.x,1.0,-broadSlope.y));`)
  // Where an aerial ocean cell spans several metres the centimetre-deep
  // run-up on the tidal spit must recede with the plunging face. Leaving the
  // sheet alone makes the folded water triangles glint across the dry sand.
  .replace('swashLevel = sw.swashLevel;',`let outlet=museumMainTidalWeight(worldXZ);
  swashLevel=mix(sw.swashLevel,min(sw.swashLevel,frame.seaLevel),outlet*(1.0-resolved));`)
  .replace('extra += sw.disp;','extra += mix(vec3f(0.0,broadHeight,0.0),sw.disp,resolved);')
  .replace('shoreN = clamp( sw.nShore, vec3f( -1.0 ), vec3f( 1.0 ) );','shoreN = normalize(mix(broadN,clamp(sw.nShore,vec3f(-1.0),vec3f(1.0)),resolved));')
  .replace('shoreFoam = sw.foam;','shoreFoam = mix(.035*sw.env,sw.foam,resolved);')
  .replace('surfMask = vec2f( sw.face, sw.roller );','surfMask = vec2f(sw.face,sw.roller)*resolved;');
 surface.shoreReview=shoreReview;
 const seam='var o: WaterSurfaceVertex;';if(!oceanModule.code.includes(seam))throw Error('Native sea vertex seam changed');
 // The inland atlas bounds the tidal blend out to 2.2 m from a bank.
 // Return its height with the weight so normals can reuse the centre tap.
 oceanModule.code=`fn museumWaveHandoff(p:vec2f)->vec2f{
#if MUSEUM_OCEAN_HYDROLOGY
  if(!museumMayHaveInlandWater(p)){return vec2f(0.0);}
  let field=creekFieldAt(p);return vec2f(museumEstuaryBlendForField(field),field.x);
#else
  return vec2f(museumEstuaryBlend(p),creekMeanAt(p));
#endif
 }
`+oceanModule.code;
 oceanModule.code=oceanModule.code.replace(seam,`let handoff=museumWaveHandoff(worldXZ);let estuaryK=handoff.x;
 y=mix(y,handoff.y,estuaryK);total.x*=1.0-estuaryK;total.z*=1.0-estuaryK;total.y=y-frame.seaLevel;
 var estuaryShoreN=vec3f(0.0,1.0,0.0);
 if(estuaryK>.001){let eg=creekGradientAtHeight(worldXZ,handoff.y);estuaryShoreN=normalize(vec3f(-eg.x,1.0,-eg.y));}
 shoreN=normalize(mix(shoreN,estuaryShoreN,estuaryK));
 var o: WaterSurfaceVertex;`);
 oceanModule.code=oceanModule.code.replace('o.normal = normal;',`
 let handoff=museumWaveHandoff(lagXZ);let estuaryFade=handoff.x;
 var rainSlopes=slopes;
 var rainNormal=normal;
 if(estuaryFade>0.001){
  let estuaryGrad=creekGradientAtHeight(lagXZ,handoff.y);
  rainSlopes=mix(slopes,estuaryGrad,estuaryFade);
  rainNormal=normalize(mix(normal,normalize(vec3f(-estuaryGrad.x,1.0,-estuaryGrad.y)),estuaryFade));
 }
 if(worldEnv.climate.w>0.002&&footprint<0.18&&depth<9.0){
  let rainCalm=smoothstep(9.0,1.0,depth)*smoothstep(0.03,0.14,depth)*(1.0-sat(foam*1.45));
  if(rainCalm>0.01){
   let rainCoastSlope=worldEnvRainRipples(lagXZ,footprint,frame.time,worldEnv.climate.w*rainCalm);
   rainSlopes+=rainCoastSlope;
   rainNormal=normalize(rainNormal+vec3f(-rainCoastSlope.x,0.0,-rainCoastSlope.y));
  }
 }
 o.normal=rainNormal;`).replace('o.foam = foam;\n\to.coverage', 'o.foam=foam*(1.0-estuaryFade);\n\to.coverage').replace('o.slopes = slopes;', 'o.slopes=rainSlopes;').replace('o.rough = rough;', 'o.rough=mix(rough,.35,estuaryFade);').replace('o.aeration = sat( aeration );','o.aeration=sat(aeration)*(1.0-estuaryFade);');
 const query=new CreekSeaQuery(engine,surface,data.field,data.terrain);
 const material=new MuseumWaterMaterial({surface,sky,sceneCopy:sceneRenderer.opaqueCopy,sceneDepthHalf:sceneRenderer.opaqueDepthHalf.texture,refraction});material.isMuseumOcean=true;material.inlandField=data.field;
 material.clouds=clouds;material.cameraWaterHeightNode=query.cameraState().x;
 const ocean=new Mesh(oceanLOD.geometry,material);ocean.name='Museum western sea · native Tidewater waves';ocean.frustumCulled=false;ocean.receiveShadow=true;ocean.staticVelocity=true;ocean.layers.set(LAYERS.WATER);scene.add(ocean);
 const spray=new Spray(engine,{query,terrain:terrainGPU,sceneCopy:sceneRenderer.opaqueCopy,clouds});
 // A visitor can stand where the inlet touches active breakers. The native
 // clear droplets keep full opacity right up to the lens and become hundreds
 // of giant blobs there. Keep the breaker plume at a readable distance while
 // preserving its foam deposits and the distant wind-carried mist.
 const nearDrop='select( smoothstep( 0.6, 3.0, dist ), 1.0, water )';
 if(!spray.material.vertex.includes(nearDrop))throw Error('Pinned native spray near-camera seam changed');
 spray.material.vertex=spray.material.vertex.replace(nearDrop,'select( smoothstep( 0.6, 3.0, dist ), smoothstep( 4.0, 9.0, dist ), water )');
 spray.material.needsUpdate=true;scene.add(spray.mesh);
 // Native buildStations scans its original south-facing bay. Rotate/translate
 // that *input coordinate frame* onto our west-facing coast, then return each
 // station and its outward normal to museum coordinates before the first frame.
 // Height scaling only makes the native allocation scan accept the now much
 // flatter western beach; its zero crossing is unchanged. Before dispatch,
 // TravellingBreakers replaces these stations with actual world coast points.
 const localTerrain={heightAt:(x,z)=>(data.terrain.heightAt(cx-z,cz+x)-G.seaLevel.value)*4};
 const breakers=new TravellingBreakers(engine,{surface,shore,terrainData:localTerrain,actualTerrain:data.terrain,shelf:data.cove.continuous,sky,spray,clouds});
 scene.add(breakers.mesh);
 return {fft,foamTexture,oceanLOD,oceanSurface:surface,seaDetail,shore,shoreSim,surfFoam,caustics,underwaterLighting,query,ocean,oceanMaterial:material,spray,breakers};
}
