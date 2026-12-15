import * as THREE from '../vendor/three.module.js';

// Render through the same off-axis lens as the main view. Only the scene is
// mirrored, so the projection still matches during the entrance and on mobile.
export function createFloorReflection(renderer, scene, camera, floor) {
  const target = new THREE.WebGLRenderTarget(1, 1, {
    minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true
  });
  const viewport = new THREE.Vector2();
  const blur = { value: 0 };
  const base = floor.material;
  const wet = base.clone();
  wet.onBeforeCompile = shader => {
    shader.uniforms.reflectionMap = { value: target.texture };
    shader.uniforms.viewportSize = { value: viewport };
    shader.uniforms.reflectionBlur = blur;
    shader.fragmentShader = `
      uniform sampler2D reflectionMap;
      uniform vec2 viewportSize;
      uniform float reflectionBlur;
    ` + shader.fragmentShader.replace('#include <dithering_fragment>', `
      vec2 screen = gl_FragCoord.xy / viewportSize;
      vec2 cell = floor(vMapUv * vec2(420.0, 3200.0));
      float ripple = fract(sin(dot(cell, vec2(21.819, 37.725))) * 43758.543);
      float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715))));
      float lod = reflectionBlur + .55 * grain;
      float dy = (grain - .5) * .011 + (ripple - .5) * .018;
      vec2 warped = screen + vec2(.003 * (ripple - .5), dy);
      vec2 streak = vec2(0.0, dy * 2.0);
      vec3 light = textureLod(reflectionMap, warped, lod).rgb;
      light += textureLod(reflectionMap, warped + streak, lod + 1.0).rgb * .69;
      light += textureLod(reflectionMap, warped - streak, lod + 2.0).rgb * .82;
      gl_FragColor.rgb += sqrt(light) * (.212 + .042 * grain + .055 * ripple);
      #include <dithering_fragment>
    `);
  };

  function resize(quality) {
    if (quality === 'low') {
      floor.material = base;
      target.setSize(1, 1);
      return;
    }
    floor.material = wet;
    renderer.getDrawingBufferSize(viewport);
    const fine = quality === 'high';
    const limit = fine ? 1280 : 800;
    const scale = Math.min(fine ? .75 : .5, limit / Math.max(viewport.x, viewport.y));
    target.setSize(Math.max(1, Math.round(viewport.x * scale)), Math.max(1, Math.round(viewport.y * scale)));
    blur.value = Math.max(0, 2.2 + Math.log2(scale));
  }

  function render() {
    if (floor.material === base) return;
    floor.visible = false;
    scene.scale.y = -1;
    try {
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
    } finally {
      renderer.setRenderTarget(null);
      scene.scale.y = 1;
      floor.visible = true;
    }
  }

  function dispose() {
    floor.material = base;
    wet.dispose();
    target.dispose();
  }

  return { resize, render, dispose };
}
