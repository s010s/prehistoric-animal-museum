// The island uses four full-resolution fields. Apply the bounded shore
// extension only to its opt-in imports and leave the pinned solver intact.
export function shoreArrivalContract() {
  return {
    name: 'museum-shore-arrival-rings',
    enforce: 'pre',
    transform(source, id) {
      if (!id.endsWith('/world/ShoreField.js?island-shore')) return;
      const start = source.indexOf('const extend = ( F, passes, inc ) => {');
      const end = source.indexOf('// smooth to remove first-order FMM kinks', start);
      if (start < 0 || end < 0 || !source.slice(start,end).includes('extend( Tfilled, 24, h / 1.5 );') ||
          !source.slice(start,end).includes('extend( Tshore, 40, 0 );')) {
        throw Error('Island shoreline extension no longer matches the pinned shore solver');
      }
      return "import {extendShoreArrivals} from '../../../../creek/ShoreArrivalRings.js';\n" +
        source.slice(0,start) +
        'const {shore:Tshore,beach:Tfilled}=extendShoreArrivals(T,res,40,24,h/1.5);\n\t' +
        source.slice(end);
    }
  };
}
