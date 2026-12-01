// A museum specimen can finish its ground, head and swimming pose on the CPU
// before uploading the complete current and previous palettes. All native
// SkinnedModel callers still upload as part of update() by default.
export function skinPaletteContract() {
  return {
    name: 'museum-final-skin-palette',
    enforce: 'pre',
    transform(code, id) {
      if (!id.endsWith('/vendor/tidewater/src/engine/render/Skinning.js')) return null;
      for (const [original, updated] of [
        ['update( dt ) {', 'update( dt, upload = true ) {'],
        ['this._pose();\n\n\t}\n\n\t// evaluate the blended pose', 'this._pose( upload );\n\n\t}\n\n\t// evaluate the blended pose'],
        ['_pose() {', '_pose( upload = true ) {'],
        ['this.jointBuffer.write( D );\n\n\t}\n\n\t// world-space position', 'if ( upload ) this.jointBuffer.write( D );\n\n\t}\n\n\t// world-space position'],
      ]) {
        if (code.split(original).length !== 2) throw Error('Pinned skin palette upload contract changed');
        code = code.replace(original, updated);
      }
      return {code, map:null};
    },
  };
}
