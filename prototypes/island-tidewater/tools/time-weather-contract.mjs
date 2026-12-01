// Minimal pinned build-time contract for time/weather polish without modifying
// vendor/tidewater/:
// 1. Keep night auto-exposure balanced and moody (capped at 2.4x at night so
//    coastal wet sand & surf stay natural while calibrated ambient fill keeps
//    rainy forests readable).
// 2. Dampen RCAS sharpening on night sky pixels so stars and Milky Way remain
//    silky-clean without dark ringing halos under SMAA + TAAU + RCAS.
function replaceOnce(code, original, updated) {
  if (code.split(original).length !== 2) throw Error('Pinned time-weather contract changed: ' + original.slice(0, 60));
  return code.replace(original, updated);
}

export function timeWeatherContract() {
  return {
    name: 'museum-time-weather-contract',
    enforce: 'pre',
    transform(code, id) {
      if (id.endsWith('/vendor/tidewater/src/post/PostFX.js')) {
        code = replaceOnce(
          code,
          'let tgt = clamp( partial, ae.min, mix( ae.max, 2.0, frame.night ) );',
          'let tgt = clamp( partial, ae.min, mix( ae.max, 2.4, frame.night ) );',
        );
        code = replaceOnce(
          code,
          'let skyK = select( 1.0, 0.3, dS < 1e-7 );',
          'let skyK = select( 1.0, mix( 0.3, 0.04, frame.night ), dS < 1e-7 );',
        );
        return { code, map: null };
      }
      return null;
    },
  };
}
