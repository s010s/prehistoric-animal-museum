// Native Tidewater optics with a bounded shallow-water reflection leg. The
// native deep-water scattering remains the fallback outside the screen/range.
import {coastalWaterOptics} from './CoastalWaterOptics.js';
import {WaterMaterial} from '../vendor/tidewater/src/ocean/WaterMaterial.js';
import {ShaderModule,UniformBlock} from '../vendor/tidewater/src/engine/gpu/Shader.js';

const shallowReflection=new ShaderModule({name:'museumShallowReflection',code:`
fn museumUnderTerrain(P:vec3f,R:vec3f,sigT:vec3f,fallback:vec3f)->vec4f{
 var previous=.04;
 for(var i=0;i<15;i++){
  let t=.2*pow(1.5,f32(i));let Q=P+R*t;
  if(Q.y<terrainHeightAt(Q.xz)){
   var lo=previous;var hi=t;
   for(var k=0;k<4;k++){let mid=(lo+hi)*.5;let M=P+R*mid;if(M.y<terrainHeightAt(M.xz)){hi=mid;}else{lo=mid;}}
   let H=P+R*hi;let N=terrainNormalAt(H.xz);
   let detail=textureSampleLevel(terrainDetailTex,smpLinearRepeat,H.xz/3.5,1.0);
   let broad=textureSampleLevel(terrainDetailTex,smpLinearRepeat,H.xz/27.0,1.0);
   // Match the lit coastal sand below the waterline. The old near-black
   // receiver made shallow upward reflections look like a deep hole.
   let sand=mix(vec3f(.34,.29,.21),vec3f(.57,.50,.38),broad.z*.55+detail.y*.45);
   let gravel=mix(vec3f(.105,.108,.090),vec3f(.23,.22,.17),detail.z);
   // Classify the reflected receiver through the continuous hydrology field.
   // A height test on the water origin cut a straight colour seam where the
   // descending creek crossed an absolute altitude of one metre.
#if MUSEUM_OCEAN_HYDROLOGY
   var fluvial=0.0;if(museumMayHaveInlandWater(H.xz)){fluvial=museumInlandLightWeight(H.xz);}
#else
   let fluvial=museumInlandLightWeight(H.xz);
#endif
   let c=mix(sand,gravel,max(smoothstep(.1,.55,1.0-N.y),.6*fluvial));
   let sun=frame.sunColor*max(dot(N,frame.sunDir),0.0)*terrainSunShadowAt(H);
   let depth=max(P.y-H.y,0.0);let lit=c*(frame.skyIrradiance+sun)*exp(-sigT*depth*1.2)*.72;
   let T=exp(-sigT*hi);let weight=1.0-smoothstep(32.0,58.0,hi);
   return vec4f(lit*T+fallback*(1.0-T),weight);
  }
  previous=t;
 }
 return vec4f(fallback,0.0);
}
fn museumUnderReflection(P:vec3f,R:vec3f,sigT:vec3f,fallback:vec3f)->vec4f{
 // A terrain hit is independent of what happened to be inside the viewport.
 // Screen-space bed hits created rectangular seams when looking up. Keep the
 // native deep-water radiance only beyond this bounded heightfield reflection.
 return museumUnderTerrain(P,R,sigT,fallback);
}

`});

export class MuseumWaterMaterial extends WaterMaterial{
 constructor(options){super(options);this.depthReview=new UniformBlock('MuseumWaterReview',{pixelDepth:['f32',1],pathLegacy:['f32',0],skyReuse:['f32',1]});this.depthReviewModule=new ShaderModule({name:'museumWaterReview',uniforms:this.depthReview,uniformName:'museumWaterReview'});}
 _build(){super._build();this.modules.push(shallowReflection,this.depthReviewModule,coastalWaterOptics);if(this.inlandField)this.modules.push(this.inlandField.module);
  if(this.isMuseumOcean){this.setDefine('MUSEUM_OCEAN_HYDROLOGY',1);const helper=this.modules.find(m=>m.name==='waterHelpers');if(!helper||!helper.code.includes('frame.seaLevel'))throw Error('Pinned sea SSR seam changed');const local=new ShaderModule({name:'museumSeaWaterHelpers',deps:helper.deps,bindings:helper.bindings,code:helper.code.replaceAll('frame.seaLevel','y0').replace('k < 3','k < 7')});this.modules=this.modules.map(m=>m===helper?local:m);}
 }
 _shadeWGSL(options){
  let code=super._shadeWGSL(options);
  const change=(a,b)=>{if(!code.includes(a))throw Error('Pinned museum water seam changed: '+a.slice(0,50));code=code.replace(a,b);};
  // The native sea hides its mesh under dry land at the vertex. Our lake and
  // river grids also cross banks: reject the buried sheet on BOTH faces. The
  // above-water thickness blend alone left its underside visible to divers.
  change('let footprint = max( length( fwidth( lagXZ ) ), 1e-4 );',`let footprint=max(length(fwidth(lagXZ)),1e-4);
 let museumGroundH=terrainHeightAt(pos.xz);
 if(pos.y<museumGroundH-.015){discard;}`);
  change('let groundH = terrainHeightAt( pos.xz );','let groundH=museumGroundH;');
  if(this.isMuseumOcean){
   // On the shallow tidal spit a pixel can see many metres along a wet
   // film. Use the actual sand receiver for its thickness: the half-size
   // screen depth otherwise stretches foreground texels into glass spikes.
   change('if ( edgeAA < 1.0 ) {',`let groundFilm=museumFilmWeight;
   let filmCoverage=mix(edgeAA,smoothstep(.002,.10,max(thickness,0.0)),groundFilm);
   if(filmCoverage<1.0){`);
   change('outCol = mix( sandC, shaded, edgeAA );','outCol=mix(sandC,shaded,filmCoverage);');
   // Every material use of history (including suspended sand) must share the
   // presentation handover. Filtering only foam leaves a rectangular tint.
   change('let simState = shoreSimSample( pos.xz );','let simState=shoreSimSample(pos.xz)*museumSurfDetailAt(pos.xz);');
   // Pixel depth, not a depth interpolated across huge adaptive sea triangles.
   change('let vDepth = in.vs.vSeaDepth;','let vDepth=mix(in.vs.vSeaDepth,mix(waterSurfaceSeaDepth(lagXZ),max(pos.y-terrainHeightAt(pos.xz),0.0),museumTransition),museumWaterReview.pixelDepth);');
   change('let vHeight = in.vs.vWaveH;','let vHeight=in.vs.vWaveH*(1.0-museumTransition);');
   change('let crestT = shoreCrestPath( lagXZ, vDepth, Tv );','let crestT=mix(shoreCrestPath(lagXZ,vDepth,Tv),1e4,museumTransition);');
   change('let pos = in.P;',`let pos=in.P;
#if MUSEUM_OCEAN_HYDROLOGY
 var museumTransition=0.0;var museumFresh=0.0;
 if(museumMayHaveInlandWater(pos.xz)){
  let field=creekFieldAt(pos.xz);if(field.y<.05&&field.x>museumEstuaryHandoff(pos.xz)){discard;}
  museumTransition=museumEstuaryBlendForField(field);museumFresh=museumInlandWeightForField(field);
 }
#else
 let museumTransition=museumEstuaryBlend(pos.xz);let museumFresh=museumInlandLightWeight(pos.xz);
 if(museumEstuaryOwns(pos.xz)){discard;}
#endif
`);
  }
  change('var thickness = pos.y - groundH;',this.isMuseumOcean?`var thickness=pos.y-groundH;
 let receiver=worldFromDepth(screenUV,_waterSceneDepthAt(screenUV));
 if(receiver.y<pos.y+.04){thickness=min(thickness,max(pos.y-receiver.y,0.0));}`:`var thickness=pos.y-groundH;
 let receiver=worldFromDepth(screenUV,_waterSceneDepthAt(screenUV));
 let recDist=length(receiver-pos);
 let recWaterY=creekMeanAt(receiver.xz);
 if(receiver.y<recWaterY+.04){thickness=min(thickness,max(max(recWaterY-receiver.y,0.0),smoothstep(.6,2.0,recDist)));}`);
  change('max( fwidth( thickness ) * 1.5, 0.004 )','max(fwidth(thickness)*1.5,0.025)');
  if(this.isMuseumOcean){
   change('if(receiver.y<pos.y+.04){thickness=min(thickness,max(pos.y-receiver.y,0.0));}',`
   let thinSheet=1.0-smoothstep(.085,.22,max(thickness,0.0));
   let ordinary=smoothstep(320.0,425.0,distance(pos.xz,vec2f(-875.0,125.0)));
   let museumFilmWeight=max(museumMainTidalWeight(pos.xz),thinSheet*ordinary)*
        smoothstep(-.35,.02,museumGroundH-frame.seaLevel)*(1.0-museumTransition);
   if(receiver.y<pos.y+.04){
    thickness=mix(min(thickness,max(pos.y-receiver.y,0.0)),thickness,museumFilmWeight);
   }`);
  }
  if(!this.isMuseumOcean){
   // This also shades the freshwater mesh at its tidal hand-over.
   change('let pos = in.P;', 'let pos = in.P; let museumFresh=museumInlandLightWeight(pos.xz);');
  }
  // Screen-depth quantisation must be filtered on both representations.
  // Otherwise the same column changes optical length at the raster handover.
  change('let qDist = length( qView - posV );',`let qDistRaw=length(qView-posV);
 let pixelPath=max(.025,footprint*2.0)/tDown;
 let objectWeight=smoothstep(pixelPath,pixelPath*2.0,Lter-qDistRaw);
 let qDist=mix(Lter,qDistRaw,mix(objectWeight,1.0,museumWaterReview.pathLegacy));`);
  if(this.isMuseumOcean){
   change('let sigA = frame.waterAbsorption + surfMed.absorb * sandK;','let sigA=frame.waterAbsorption+surfMed.absorb*sandK*(1.0-museumTransition);');
   change('let sigS = frame.waterScattering + surfMed.scatter * sandK + aer * 1.6;','let sigS=frame.waterScattering+(surfMed.scatter*sandK+aer*1.6)*(1.0-museumTransition);');
   change('let mss = ( 0.003 + frame.windSpeed * 0.00512 ) * waterSurface.slopeScale;','let mss=(.003+frame.windSpeed*.00512)*mix(waterSurface.slopeScale,.35,museumTransition);');
  }
  change('var dbgRefr = vec3f( 0.0 );','var dbgRefr=vec3f(0.0);var museumF=0.0;var museumReflect=vec4f(0.0);');
  // At total internal reflection the entire transmitted term is exactly zero.
  // Preserve the native sky path everywhere it can contribute, including the
  // critical-angle transition; the local switch permits identical-build A/B.
  change('let skyT = min( skyRadianceWithClouds( Td, true ), vec3f( 60.0 ) );',`var skyT=vec3f(0.0);
 if(F<1.0||museumWaterReview.skyReuse<.5){skyT=min(skyRadianceWithClouds(Td,true),vec3f(60.0));}`);
  change('let Tt = refract( - V, N,', 'museumF=F;\n let Tt = refract( - V, N,');
  change('outCol = mix( transmittedU * ( 1.0 - F ) + deepCol * F, foamUnder, sat( foam ) * 0.7 );',`museumReflect=museumUnderReflection(pos+Rr*.03,Rr,sigT,deepCol);
  let reflected=mix(deepCol,museumReflect.rgb,museumReflect.a);
  outCol=mix(transmittedU*(1.0-F)+reflected*F,foamUnder,sat(foam)*.7);`);
  // Prevent shallow night ocean & wave crests from glowing neon cyan under
  // night auto-exposure: keep nighttime water volume deep ink-blue while
  // lunar specular & sky reflections carry the silver moonlight band.
  change('let inAmb = frame.skyIrradiance * ( sigS * 0.25 + albedoMS * sigT ) * ( 1.0 - exp( - kAmb * pathLen ) ) / kAmb;',
   'let inAmb = frame.skyIrradiance * mix(1.0, 0.24, frame.night) * ( sigS * 0.25 + albedoMS * sigT ) * ( 1.0 - exp( - kAmb * pathLen ) ) / kAmb;');
  change('let sss = sunLight * sssCol * back * crest * mat.sss * smoothstep( 0.0, 0.25, L.y );',
   'let sss = sunLight * sssCol * back * crest * mat.sss * smoothstep( 0.0, 0.25, L.y ) * ( 1.0 - frame.night * 0.88 );');
  change('r.color = vec4f( res, 1.0 );',`if(dbg==14){res=vec3f(seenFromBelow);}
 if(dbg==15){res=vec3f(museumF);}
 if(dbg==16){res=museumReflect.rgb;}
 if(dbg==17){res=vec3f(museumReflect.a);}
 r.color=vec4f(res,1.0);`);
  return code.replaceAll('frame.waterAbsorption','museumAbsorption(museumFresh)')
    .replaceAll('frame.waterScattering','museumScattering(museumFresh)');
 }
}
