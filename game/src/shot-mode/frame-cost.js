// What one frame costs the graphics card, and which branch of the scene costs most: add &load=1 to any picture.

/** Parts read "name: thousands of triangles / meshes", both counted twice for whatever casts a shadow. */
export function frameCost(renderer, scene) {
  const { render, memory } = renderer.info;
  const parts = scene.children
    .map((branch, i) => ({ name: branch.name || `${branch.type} ${i}`, ...costOf(branch) }))
    .sort((a, b) => b.triangles - a.triangles)
    .slice(0, 12)
    .map((part) => `${part.name}: ${Math.round(part.triangles / 1000)}k / ${part.meshes}`);
  return { calls: render.calls, triangles: render.triangles, geometries: memory.geometries, textures: memory.textures, parts };
}

function costOf(branch) {
  let triangles = 0;
  let meshes = 0;
  branch.traverseVisible((part) => {
    if (!part.isMesh) return;
    const { index, attributes, isInstancedBufferGeometry, instanceCount } = part.geometry;
    const each = (index ? index.count : attributes.position.count) / 3;
    const copies = part.isInstancedMesh ? part.count : isInstancedBufferGeometry && Number.isFinite(instanceCount) ? instanceCount : 1;
    const passes = part.castShadow ? 2 : 1;
    triangles += each * copies * passes;
    meshes += passes;
  });
  return { triangles, meshes };
}
