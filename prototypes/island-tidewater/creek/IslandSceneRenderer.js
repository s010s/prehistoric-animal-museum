import {SceneRenderer} from '../vendor/tidewater/src/core/SceneRenderer.js';

export class IslandSceneRenderer extends SceneRenderer {
  constructor(meshRenderer, scene, camera) {
    super(meshRenderer, scene, camera);
    const mask = this.hullMaskRT;
    const resizeMask = mask.setSize.bind(mask);
    // A boat-free island keeps the native zero-initialized 1×1 textures.
    // They remain valid bindings if a water material requests them.
    mask.setSize = (width, height) => this.hullMasks.length ? resizeMask(width, height) : resizeMask(1, 1);
  }

  addHullMask(geometry, object) {
    const mesh = super.addHullMask(geometry, object);
    // Registration can happen after the last viewport resize.
    this.hullMaskRT.setSize(this.width, this.height);
    return mesh;
  }
}
