// CDLOD publishes its entire drawable vec4 prefix on each update. The pinned
// renderer checks conv.array, but convertArray returns the Float32Array itself.
const anchor = 'const version = src.version ?? 0;\n\t\t// unchanged since the last upload';
const replacement = `const version = src.version ?? 0;
		if ( b && ( geometry.attributes.nodeData === attr || b.lodPrefix !== undefined ) ) {
			const active = drawInstances * 4;
			const nodeStream = geometry.isInstancedBufferGeometry && ! geometry.indirect &&
				geometry.attributes.nodeData === attr && attr.isInstancedBufferAttribute &&
				attr.meshPerAttribute === 1 && attr.itemSize === 4 && src.array instanceof Float32Array &&
				Number.isSafeInteger( active ) && active >= 0 && active <= src.array.length;
			if ( nodeStream && b.array === src.array && b.size >= src.array.byteLength ) {
				if ( b.version === version && ( b.lodPrefix === undefined || active <= b.lodPrefix ) ) return b.buffer;
				const ranges = src.updateRanges;
				if ( b.version >= 0 && ranges?.length === 1 && ranges[ 0 ].start === 0 && ranges[ 0 ].count === active ) {
					if ( active ) GPU.queue.writeBuffer( b.buffer, 0, src.array.buffer, src.array.byteOffset, active * 4 );
					b.version = version;
					b.lodPrefix = active;
					return b.buffer;
				}
			}
			// A new slab, a different consumer, or growth with no published
			// prefix must initialize every byte before the native fast path.
			if ( b.lodPrefix !== undefined || ( nodeStream && ( b.array !== src.array || b.size < src.array.byteLength ) ) ) {
				b.version = - 1;
				delete b.lodPrefix;
			}
		}
		// unchanged since the last upload`;

export function lodUploadContract() {
  return {
    name: 'museum-lod-upload',
    enforce: 'pre',
    transform(code, id) {
      if (!id.endsWith('/vendor/tidewater/src/engine/render/MeshRenderer.js')) return null;
      for (const [original, updated] of [
        ['_attributeBuffer( geometry, attr ) {', '_attributeBuffer( geometry, attr, drawInstances ) {'],
        ['this._attributeBuffer( geo, vl.buffers[ i ].attr )', 'this._attributeBuffer( geo, vl.buffers[ i ].attr, o.isInstancedMesh ? o.count : geo.instanceCount )'],
        [anchor, replacement],
      ]) {
        if (code.split(original).length !== 2) throw Error('Pinned LOD upload contract changed');
        code = code.replace(original, updated);
      }
      return {code, map: null};
    },
  };
}

