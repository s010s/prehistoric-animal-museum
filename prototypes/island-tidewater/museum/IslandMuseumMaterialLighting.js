import { surfaceModule, lightingModule } from '../vendor/tidewater/src/engine/render/wgsl/lighting.js';
import { localLightsModule } from '../vendor/tidewater/src/materials/LocalLights.js';
import { worldEnvModule } from '../creek/WorldEnvironment.js';

// Tidewater keeps one scalar for dielectric reflectance. glTF authors can
// specify a tinted normal-incidence reflectance and a separate Fresnel weight.
const dielectric = 'vec3f( 0.04 ) * s.specularIntensity';
const baseFresnel = 'let specF0 = mix( ' + dielectric + ', s.albedo, s.metalness );';
const museumFresnel = `#if MUSEUM_GLTF_MATERIAL
	let specF0 = mix(min(s.museumDielectricF0, vec3f(1.0)) * s.specularIntensity, s.albedo, s.metalness);
#else
	${baseFresnel}
#endif`;
const museumSurfacePrep = `	let rough = clamp( s.roughness, 0.03, 1.0 );
	let diffuseColor = s.albedo * ( 1.0 - s.metalness );
	let specF0 = mix( vec3f( 0.04 ) * s.specularIntensity, s.albedo, s.metalness );
	let specF90 = mix( s.specularIntensity, 1.0, s.metalness );`;
const museumSurfacePrepWet = `	var surfAlbedo = s.albedo;
	var rough = clamp( s.roughness, 0.03, 1.0 );
	var surfSpecInt = s.specularIntensity;
#if !IS_WATER && !STUDIO_LIGHTING && !MUSEUM_TERRAIN_RECEIVER && !CREEK_REFRACTION
	if ( worldEnv.weather.y > 0.002 && frame.cameraUnderwater < 0.5 && P.y > frame.seaLevel + 0.02 ) {
		let upFace = smoothstep( -0.10, 0.72, N.y );
		let wetAmt = clamp( worldEnv.weather.y * worldEnv.climate.x, 0.0, 1.0 ) * ( 0.30 + 0.70 * upFace );
		surfAlbedo *= mix( 1.0, 0.78, wetAmt * ( 1.0 - s.metalness ) );
		rough = mix( rough, min( rough, 0.36 ), wetAmt * 0.68 );
		surfSpecInt = max( surfSpecInt, mix( surfSpecInt, 0.46, wetAmt ) * mix( 1.0, 0.74, frame.night ) );
	}
#endif
	let diffuseColor = surfAlbedo * ( 1.0 - s.metalness );
#if MUSEUM_GLTF_MATERIAL
	let specF0 = mix(min(s.museumDielectricF0, vec3f(1.0)) * surfSpecInt, surfAlbedo, s.metalness);
#else
	let specF0 = mix( vec3f( 0.04 ) * surfSpecInt, surfAlbedo, s.metalness );
#endif
	let specF90 = mix( surfSpecInt, 1.0, s.metalness );`;

function insert(source, needle, replacement) {
  if (source.split(needle).length !== 2) throw Error('Pinned fauna lighting contract changed: ' + needle);
  return source.replace(needle, replacement);
}

// The modules are shared by passes. Only shaders compiled with the fauna
// define use these fields or perform the extra lower-hemisphere calculation.
surfaceModule.code = insert(surfaceModule.code, 'struct Surface {', `struct Surface {
#if MUSEUM_GLTF_MATERIAL
	museumDielectricF0: vec3f,
#endif`);
lightingModule.deps.push(worldEnvModule);
lightingModule.code = insert(lightingModule.code, museumSurfacePrep, museumSurfacePrepWet);
localLightsModule.code = insert(localLightsModule.code, baseFresnel, museumFresnel);
const bounce = 'acc.indirectDiffuse += diffuseMS * envIrr * INV_PI + hookBounce( P, N ) * diffuseColor;';
const nightAmbientFill = `
#if !STUDIO_LIGHTING && !CREEK_REFRACTION
	// Note: s.ao and hookAmbientModulation(P, N) are applied once immediately below
	// to all of acc.indirectDiffuse. Exclude CREEK_REFRACTION and fade out cleanly
	// near sea level so submerged seabeds never glow neon cyan through shallow night sea.
	// Scotopic Purkinje rod-vision compression lifts dark woodland soil, trunks, and
	// fauna clearly into readable nocturnal silhouettes for both clear and rainy nights
	// while naturally compressing pale open beach sand & bright wings so overcast/rainy
	// nights never glow khaki-yellow or wash out night contrast.
	if ( frame.night > 0.001 ) {
		let aboveSea = smoothstep( -0.15, 0.45, P.y - frame.seaLevel );
		if ( aboveSea > 0.001 ) {
			let hemiNight = 0.56 + 0.44 * sat( N.y * 0.5 + 0.5 );
			let nightGain = mix( 17.5, 19.5, worldEnv.weather.w );
			let albLum = max( luminance( diffuseColor ), 1e-4 );
			let compLum = pow( albLum, 0.36 ) * 0.28;
			let coolAlb = mix( vec3f( albLum ), diffuseColor, 0.72 );
			let nightAlbedo = coolAlb * min( compLum / albLum, 4.5 );
			let nightSkyFill = frame.skyIrradiance * ( nightGain * frame.night * hemiNight * aboveSea * INV_PI ) * nightAlbedo;
			acc.indirectDiffuse += nightSkyFill;
		}
	}
#endif`;
lightingModule.code = insert(lightingModule.code, bounce, `#if MUSEUM_LAND_RECEIVER
	// The native beach probe treats all upland as dark jungle. A land animal
	// also sees the surrounding grass, straw and soil. Subtract the sky probe's
	// lower hemisphere so bright beaches retain their existing ground bounce.
	let lowerView = sat(0.5 - 0.5 * N.y);
	let groundDay = frame.skyIrradiance + frame.sunColor * sat(frame.sunDir.y) * hookDirectModulation(P, vec3f(0.0, 1.0, 0.0));
	let earth = groundDay * INV_PI * vec3f(0.20, 0.18, 0.125);
	let openGround = max(earth - hookEnvDiffuse(vec3f(0.0, -1.0, 0.0)), vec3f(0.0)) * lowerView * 0.72;
	acc.indirectDiffuse += diffuseMS * envIrr * INV_PI + max(hookBounce(P, N), openGround) * diffuseColor;
#else
	${bounce}
#endif${nightAmbientFill}`);
