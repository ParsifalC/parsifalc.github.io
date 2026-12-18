import * as THREE from '../vendor/three.module.js';
import { createFloorReflection } from './reflection.js';

const FLOOR = { minX: -8.8, maxX: 8.8, minZ: -59, maxZ: 25 };
const POSITIONS = [
  [-6.5, 4], [6.5, 4],
  [-6.5, -8], [6.5, -8],
  [-6.5, -20], [6.5, -20],
  [-6.5, -32], [6.5, -32],
  [-6.5, -44], [6.5, -44],
];
const clamp = THREE.MathUtils.clamp;
const smooth = t => t * t * (3 - 2 * t);

export function createWorld({ canvas, brand, projects, quality = 'high', reducedMotion = false, onReady, onUpdate, onStatus, onSelect, onError }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setClearColor(0x080e0b);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x080e0b);
  scene.fog = new THREE.FogExp2(0x0d242a, .0175);
  const camera = new THREE.PerspectiveCamera(54, 1, .1, 180);
  camera.rotation.order = 'YXZ';
  camera.position.set(0, 3.25, 23);
  const state = { exploring: false, paused: false, reducedMotion, quality, disposed: false, yaw: 0, pitch: -.015, targetYaw: 0, targetPitch: -.015, traveling: null, hover: null };
  const keys = new Set();
  const velocity = new THREE.Vector3();
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let previousTime = performance.now(), time = 0;
  const animated = [];
  const targets = [];
  const exhibits = [];
  const cleanups = [];
  const disposableTextures = [];
  let entrance = 1;
  let frameId, nextRender = 0, lastFrameReport = 0, frames = 0, lost = false;

  function listen(target, type, fn, options) { target.addEventListener(type, fn, options); cleanups.push(() => target.removeEventListener(type, fn, options)); }
  function random(seed) { let x = seed; return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; }; }
  function texture(draw, width = 512, height = width) { const c = document.createElement('canvas'); c.width = width; c.height = height; draw(c.getContext('2d'), width, height); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; disposableTextures.push(t); return t; }
  // Bake grain and longer streaks once so the concrete is visible even in the shadows.
  const concrete = texture((ctx, w, h) => {
    const rand = random(53);
    const img = ctx.createImageData(w, h);
    for (let i = 0; i < img.data.length; i += 4) {
      const value = 88 + rand() * 86;
      img.data[i] = value * .96;
      img.data[i + 1] = img.data[i + 2] = value;
      img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    for (let i = 0; i < 3000; i++) {
      ctx.fillStyle = i % 2 ? '#0e191e29' : '#dfe9ee1c';
      ctx.fillRect(rand() * w, rand() * h, 1 + rand() * 4, 1 + rand() * 68);
    }
  });
  concrete.wrapS = concrete.wrapT = THREE.RepeatWrapping;
  concrete.repeat.set(1, 3);
  const glowTexture = texture((ctx, w, h) => {
    const gradient = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    gradient.addColorStop(0, '#fff');
    gradient.addColorStop(.18, '#ffffff9e');
    gradient.addColorStop(.48, '#ffffff33');
    gradient.addColorStop(1, '#ffffff00');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
  }, 128);
  const mats = {
    stone: new THREE.MeshStandardMaterial({ color: 0x626b70, map: concrete, roughness: .86, metalness: .05 }),
    dark: new THREE.MeshStandardMaterial({ color: 0x13191c, roughness: .65, metalness: .35 }),
    plinth: new THREE.MeshStandardMaterial({ color: 0x283437, roughness: .38, metalness: .55 }),
    green: new THREE.MeshBasicMaterial({ color: 0xa8ffc8, toneMapped: false }),
    dimGreen: new THREE.MeshBasicMaterial({ color: 0x345849 }),
    glass: new THREE.MeshBasicMaterial({ color: 0x6cabaa, transparent: true, opacity: .017, depthWrite: false, side: THREE.DoubleSide }),
    wire: new THREE.LineBasicMaterial({ color: 0xa5f9e3, transparent: true, opacity: .29 }),
    white: new THREE.MeshBasicMaterial({ color: 0xd2fcff, toneMapped: false }),
    hit: new THREE.MeshBasicMaterial({ visible: false })
  };
  const cubeGeometry = new THREE.BoxGeometry(1,1,1);
  const planeGeometry = new THREE.PlaneGeometry();
  function boxBatch(parent, material, transforms) {
    const batch = new THREE.InstancedMesh(cubeGeometry, material, transforms.length);
    transforms.forEach((transform, index) => batch.setMatrixAt(index, transform));
    parent.add(batch);
    cleanups.push(() => batch.dispose());
  }
  // Group only the opaque architecture by material, preserving the draw
  // order of transparent lights and the separate picking meshes.
  const fixedBoxes = new Map();
  function fixedBox(w, h, d, x, y, z, material = mats.stone) {
    if (!fixedBoxes.has(material)) fixedBoxes.set(material, []);
    fixedBoxes.get(material).push(new THREE.Matrix4().makeScale(w, h, d).setPosition(x, y, z));
  }
  function box(w,h,d,x,y,z,material=mats.stone,parent=scene){const mesh=new THREE.Mesh(cubeGeometry,material);mesh.scale.set(w,h,d);mesh.position.set(x,y,z);parent.add(mesh);return mesh;}
  const lineMaterials = new Map();
  function line(points, color, opacity, parent = scene) {
    const key = color + '/' + opacity;
    if (!lineMaterials.has(key)) {
      lineMaterials.set(key, new THREE.LineBasicMaterial({ color, transparent: true, opacity }));
    }
    const geometry = new THREE.BufferGeometry().setFromPoints(points.map(p => new THREE.Vector3(...p)));
    parent.add(new THREE.Line(geometry, lineMaterials.get(key)));
  }
  function glow(x, y, z, width, height, opacity, color = 0x66ffa9, parent = scene, map = glowTexture) {
    const material = new THREE.MeshBasicMaterial({
      map, color, opacity, transparent: true, depthWrite: false, forceSinglePass: true,
      blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false, toneMapped: false
    });
    const mesh = new THREE.Mesh(planeGeometry, material);
    mesh.scale.set(width, height, 1);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }
  function label(text, subtitle) {
    return texture((ctx, width, height) => {
      ctx.textAlign = 'center';
      ctx.fillStyle = '#d6fbd1';
      ctx.font = subtitle ? '500 46px monospace' : '500 70px monospace';
      ctx.fillText(text, width / 2, height * (subtitle ? .46 : .6), width * .96);
      if (subtitle) {
        ctx.fillStyle = '#92ab98';
        ctx.font = '22px monospace';
        ctx.fillText(subtitle, width / 2, height * .76);
      }
    }, 1024, 256);
  }
  function sign(text, subtitle, x, y, z, width, id) {
    const material = new THREE.MeshBasicMaterial({
      map: label(text, subtitle), transparent: true, depthWrite: false, toneMapped: false
    });
    const mesh = new THREE.Mesh(planeGeometry, material);
    mesh.scale.set(width, width / 4, 1);
    mesh.position.set(x, y, z);
    mesh.renderOrder = 6;
    mesh.userData.id = id;
    scene.add(mesh);
    targets.push(mesh);
    return mesh;
  }

  scene.add(new THREE.HemisphereLight(0xb8e4fc, 0x142018, 1.35));
  const ceilingLight = new THREE.DirectionalLight(0xbbe9ff, 1.9);
  ceilingLight.position.set(-5, 17, 12);
  scene.add(ceilingLight);
  const fillLight = new THREE.DirectionalLight(0xc0dcfa, .14);
  fillLight.position.set(8, 6, -42);
  scene.add(fillLight);
  // The painted light pools also carry the floor on devices using low quality.
  const floorTexture = texture((ctx, width, height) => {
    const rand = random(67);
    ctx.fillStyle = '#252f31';
    ctx.fillRect(0, 0, width, height);
    ctx.scale(width / 34, height / 111);
    ctx.translate(17, 78.5);
    ctx.globalCompositeOperation = 'lighter';
    function pool(x, z, w, d, color) {
      ctx.save();
      ctx.translate(x, z);
      ctx.scale(w, d);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, color);
      g.addColorStop(1, 'transparent');
      ctx.fillStyle = g;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    pool(0, -61, 7, 28, '#62bc9a');
    pool(0, -38, 2.2, 68, '#44997a');
    for (let z = 16; z >= -68; z -= 12) {
      pool(0, z, 5, 7, '#33383a');
      for (const side of [-1, 1]) {
        pool(side * 10.5, z + 1, 3.4, 4, '#8d9e90');
        pool(side * 10.5, z + 2, .8, 7, '#697364');
      }
    }
    for (const [x, z] of POSITIONS) {
      pool(x, z + 1.65, 3.4, 4, '#489354');
      pool(x, z + 3, 1.7, 5.4, '#2e613e');
    }
    for (const side of [-1, 1]) {
      pool(side * 2.45, -20, .55, 88, '#447955');
    }
    const img = ctx.getImageData(0, 0, width, height);
    for (let y = 0; y < height; y++) {
      const ripple = rand() * .12;
      for (let x = 0; x < width; x++) {
        const i = (y * width + x) * 4;
        const intensity = .76 + ripple + rand() * .31;
        for (let c = i; c < i + 3; c++) img.data[c] *= intensity;
      }
    }
    ctx.putImageData(img, 0, 0);
  }, 1024, 2048);
  floorTexture.anisotropy = 4;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(34, 111), new THREE.MeshStandardMaterial({
    map: floorTexture, roughness: .9, metalness: .32, color: 0x7f999e
  }));
  floor.position.set(0, 0, -23);
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const reflection = createFloorReflection(renderer, scene, camera, floor);
  cleanups.push(reflection.dispose);
  for(let z=-76;z<=30;z+=3){line([[-17,.015,z],[17,.015,z]],0x070f10,.4);}
  for(let x=-15;x<=15;x+=3){line([[x,.015,-76],[x,.015,30]],0x070f10,.4);}
  fixedBox(1, 17, 111, -16.5, 8, -23);
  fixedBox(1, 17, 111, 16.5, 8, -23);
  fixedBox(34, 17, 1, 0, 8, -75);
  fixedBox(34, .5, 111, 0, 16.5, -23, mats.dark);
  for(let z=16;z>=-68;z-=12){
    for(const side of [-1,1]){
      fixedBox(1.5, 15, 1.9, side * 10.7, 7.5, z);
      fixedBox(2, .28, 2.4, side * 10.7, .15, z, mats.dark);
      fixedBox(1.58, .08, 1.98, side * 10.7, .35, z, mats.dimGreen);
      fixedBox(.055, 1.3, .09, side * 9.91, .9, z + .96, mats.green);
      glow(side * 10.3, .55, z + 1.04, 2.1, 6.8, .28, 0xd9f8de);
      fixedBox(2.4, 13, 2.6, side * 15, 6.5, z + 1, mats.dark);
    }
    fixedBox(22, 1, 1.7, 0, 14.6, z, mats.stone);
    fixedBox(4.8, .04, .27, 0, 14.02, z + .55, mats.white);
    glow(0, 14, z + .9, 12, 2.1, .36, 0xa7e9ff);
    glow(0, 13.6, z + 1, 12, 13, .04, 0xa8deff);
  }
  for(const side of [-1,1]){
    fixedBox(.028, .016, 88, side * 2.45, .016, -20, mats.green);
    fixedBox(.018, .02, 88, side * 2.64, .026, -20, mats.dimGreen);
    for (let z = 15; z > -60; z -= 6) fixedBox(.12, .018, .5, side * 2.8, .02, z, mats.dimGreen);
  }
  for(let z=10;z>=-50;z-=12){line([[-8,.03,z],[-2.5,.03,z]],0x88bd88,.4);line([[2.5,.03,z],[8,.03,z]],0x88bd88,.4);}

  // One glyph atlas, reused by the slow-moving architectural curtains.
  const atlas=texture((ctx,w,h)=>{const r=random(125);ctx.clearRect(0,0,w,h);ctx.textAlign='center';ctx.font='18px monospace';const chars='01アイウエオカキクケコサシスセソ{}<>:./';for(let x=0;x<w;x+=24){for(let y=0;y<h;y+=26){ctx.fillStyle='rgba(162,225,144,'+(.2+r()*.8)+')';ctx.fillText(chars[Math.floor(r()*chars.length)],x+12,y+20);}}},384,1024);
  atlas.wrapS=atlas.wrapT=THREE.RepeatWrapping;
  const codeMaterial = new THREE.ShaderMaterial({
    uniforms: { uMap: { value: atlas }, uTime: { value: 0 } },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform float uTime;
      varying vec2 vUv;
      void main() {
        float column = floor(vUv.x * 16.0);
        float speed = 0.016 + fract(sin(column * 43.1) * 412.3) * 0.024;
        float y = vUv.y + uTime * speed;
        vec4 glyph = texture2D(uMap, vec2(vUv.x, y));
        float trail = pow(fract(y + sin(column) * 6.0), 3.0);
        float edge = smoothstep(0.0, 0.26, vUv.y) * (1.0 - smoothstep(0.86, 1.0, vUv.y));
        gl_FragColor = vec4(vec3(0.33, 1.0, 0.71), glyph.a * (0.045 + 0.54 * trail) * edge);
      }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending
  });
  const curtain = new THREE.PlaneGeometry(4.2, 11);
  for (let z = 2; z >= -58; z -= 12) {
    for (const side of [-1, 1]) {
      const mesh = new THREE.Mesh(curtain, codeMaterial);
      mesh.position.set(side * 7.2, 9.1, z);
      mesh.rotation.y = -side * .22;
      scene.add(mesh);
    }
  }
  const backCode = new THREE.Mesh(new THREE.PlaneGeometry(22, 14), codeMaterial);
  const backUv = backCode.geometry.attributes.uv;
  // Repeat across the wide end wall at the same glyph proportions as the sides.
  for (let i = 0; i < backUv.count; i++) backUv.setX(i, backUv.getX(i) * 4);
  backCode.position.set(0, 8, -72);
  scene.add(backCode);

  const mint = 0x58ffae;
  const glint = 0xccfff0;
  const shaft = texture((ctx, width, height) => {
    const rand = random(545);
    for (let x = 0; x < width; x++) {
      const u = x / width;
      const falloff = Math.pow(Math.sin(Math.PI * u), 2.8);
      const rays = .72 + .16 * Math.sin(u * 72) + .1 * Math.sin(u * 143) + .16 * rand();
      ctx.fillStyle = 'rgba(190,229,250,' + falloff * rays + ')';
      ctx.fillRect(x, 0, 1, height);
    }
    ctx.globalCompositeOperation = 'destination-in';
    const fade = ctx.createLinearGradient(0, 0, 0, height);
    fade.addColorStop(0, '#ffffff00');
    fade.addColorStop(.12, '#ffffff');
    fade.addColorStop(.52, '#ffffff73');
    fade.addColorStop(1, '#ffffff00');
    ctx.fillStyle = fade;
    ctx.fillRect(0, 0, width, height);
  });
  const haze = texture((ctx, width, height) => {
    const rand = random(288);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 155; i++) {
      const x = rand() * 2 - 1;
      ctx.save();
      ctx.translate(width * (.5 + .39 * x), height * (.5 + .25 * (rand() - .5)));
      ctx.scale(width * (.03 + .18 * rand()), height * (.05 + .3 * rand()));
      const cloud = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      cloud.addColorStop(0, 'rgba(74,255,176,' + .032 * rand() * (1 - Math.abs(x)) + ')');
      cloud.addColorStop(1, '#4affb000');
      ctx.fillStyle = cloud;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
  }, 1024, 512);

  // A single sweep follows the entrance lens transition along the guide rails.
  function sweep(z) {
    if (!state.exploring || entrance === 0 || state.reducedMotion) return 0;
    const front = THREE.MathUtils.lerp(23, -79, 1 - entrance);
    return smooth(Math.max(0, 1 - Math.abs(z - front) / 14));
  }
  for (const side of [-1, 1]) {
    for (let z = 4; z >= -56; z -= 12) {
      const beam = glow(side * 5.7, 8.1, z - .4, 5.8, 16, .115, 0xffffff, scene, shaft);
      beam.rotation.z = -side * .32;
      glow(side * 7.6, 14, z - .3, 6, 6, .13, 0xbdeeff);
      glow(side * 7.6, 14, z - .3, 3, .32, .65, glint);
      glow(side * 10, .8, z + 1, 2.6, 8, .15, 0x63dacf);
      fixedBox(.024, .025, 3.8, side * 2.46, .035, z + 2.8, mats.white);
      const rail = glow(side * 2.46, .04, z + 2.8, .35, 7.5, .38, 0x7fffcf);
      rail.rotation.x = -Math.PI / 2;
      animated.push(() => {
        beam.material.opacity = .115 + .13 * sweep(z);
        rail.material.opacity = .38 + .62 * sweep(z + 2.8);
      });
    }
  }

  // Form the moon monogram out of rain streaks and droplets at the end of the hall.
  const gateZ = -65.5;
  const rainCenter = 6.74;
  const rainCurtain = new THREE.Group();
  rainCurtain.position.z = gateZ;
  rainCurtain.scale.setScalar(1.12);
  scene.add(rainCurtain);

  function rainLamp(x, y, z, w, h, opacity, color = 0x96ffdb, map = glowTexture) {
    const mesh = glow(x, y, z, w, h, opacity, color, rainCurtain, map);
    mesh.renderOrder = 3;
    return mesh;
  }

  const rainDice = random(559);
  const maskCanvas = document.createElement('canvas');
  maskCanvas.width = maskCanvas.height = 768;
  const maskCtx = maskCanvas.getContext('2d');
  maskCtx.drawImage(brand, 0, 0, 768, 768);
  const maskData = maskCtx.getImageData(0, 0, 768, 768).data;
  function maskContains(x, y) {
    const px = Math.floor((x / 12.4 + .5) * 768);
    const py = Math.floor((.5 - y / 12.4) * 768);
    return px > 0 && px < 767 && py > 0 && py < 767 && maskData[(px + py * 768) * 4 + 3] > 130;
  }

  const rainVertices = [];
  const rainColors = [];
  const rainIndices = [];
  const sparkPositions = [];
  const rainColor = new THREE.Color();
  const rainMint = new THREE.Color(0x5cfeb7);
  const rainIce = new THREE.Color(0xc3f8ef);
  function pushStreak(x, y, z, halfWidth, length, color, intensity, fade) {
    const base = rainVertices.length / 3;
    rainVertices.push(
      x - halfWidth, y, z,
      x + halfWidth, y, z,
      x + halfWidth, y + length, z,
      x - halfWidth, y + length, z
    );
    rainColor.set(color).multiplyScalar(intensity);
    const r = rainColor.r, g = rainColor.g, b = rainColor.b;
    rainColors.push(r, g, b, r, g, b, r * fade, g * fade, b * fade, r * fade, g * fade, b * fade);
    rainIndices.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }

  for (let col = 0; col < 245; col++) {
    const x = col * .0512 - 6.28;
    const z = (rainDice() - .5) * .48;
    const intensity = .44 + Math.pow(rainDice(), 2) * .98;
    const hue = rainMint.clone().lerp(rainIce, rainDice());
    let top = 0, bottom = 0;
    for (let y = -5.1; y <= 5.1; y += .069) {
      const r = rainDice(), f = rainDice();
      if (!maskContains(x, y) || !maskContains(x - .048, y - .067) || !maskContains(x + .048, y + .093)) continue;
      if (!bottom) bottom = y;
      top = y;
      if (f < .285) continue;
      const rim = !maskContains(x, y - .14) || !maskContains(x, y + .14) || !maskContains(x + .1, y) || !maskContains(x - .1, y);
      const lat = .55 + .18 * Math.sin(x * 2.1) + .18 * Math.sin(y);
      pushStreak(
        x + (rainDice() - .5) * .027,
        y + rainCenter,
        z + .09 * rainDice(),
        .01 + rainDice() * .009,
        .046 + .095 * r,
        hue,
        (.08 + r * .85) * intensity * lat * (rim ? 2.35 : .88),
        f * .96
      );
      if (r > .91) pushStreak(x, y + rainCenter, z, .006, .17 + rainDice() * .34, hue, .14 * intensity, 0);
      if (f > .972) sparkPositions.push(x, y + rainCenter, z + .03);
    }
    if (!bottom) continue;
    const extra = Math.pow(rainDice(), 2) * 2.65;
    pushStreak(x, top + .12 + rainCenter, z, .007, extra, hue, intensity * .2, 0);
    pushStreak(x, bottom + rainCenter, z, .009, -extra * .86, hue, intensity * .21, 0);
    pushStreak(x, rainCenter - 6.5, z, .005, 13, hue, intensity * .046, .2);
    if (rainDice() > .58) sparkPositions.push(x, bottom + rainCenter - extra * .85, z + .04);
    if (rainDice() > .72) sparkPositions.push(x, top + rainCenter + extra - .1, z + .04);
  }
  for (let i = 0; i < 1250; i++) {
    const x = (rainDice() - .5) * 13.2;
    const y = .45 + rainDice() * 12.7;
    const z = rainDice() * 3.3 - 1.8;
    pushStreak(x, y, z, .008, .1 + rainDice() * .62, 0xaaffde, rainDice() ** 5 * .32, 0);
  }

  const rainGeometry = new THREE.BufferGeometry();
  rainGeometry.setAttribute('position', new THREE.Float32BufferAttribute(rainVertices, 3));
  rainGeometry.setAttribute('color', new THREE.Float32BufferAttribute(rainColors, 3));
  rainGeometry.setIndex(rainIndices);
  const rainMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff, vertexColors: true, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, side: THREE.DoubleSide, toneMapped: false, fog: false
  });
  rainMaterial.onBeforeCompile = shader => {
    shader.uniforms.uTime = codeMaterial.uniforms.uTime;
    shader.vertexShader = 'uniform float uTime;\nvarying float vRainPulse;\n' + shader.vertexShader.replace('#include <begin_vertex>', [
      '#include <begin_vertex>',
      'float colPhase = fract(sin(floor(position.x * 18.0) * 91.7) * 43758.5453);',
      'float speed = 1.65 + colPhase * 1.45;',
      'float wave = sin(position.y * 0.95 + uTime * speed + colPhase * 6.28318);',
      'float wave0 = sin(position.y * 0.95 + colPhase * 6.28318);',
      'vRainPulse = 1.0 + 0.16 * (wave - wave0);'
    ].join('\n'));
    shader.fragmentShader = 'varying float vRainPulse;\n' + shader.fragmentShader.replace('#include <color_fragment>', [
      '#include <color_fragment>',
      'diffuseColor.rgb *= vRainPulse;'
    ].join('\n'));
  };
  rainCurtain.add(new THREE.Mesh(rainGeometry, rainMaterial));

  const sparksGeometry = new THREE.BufferGeometry();
  sparksGeometry.setAttribute('position', new THREE.Float32BufferAttribute(sparkPositions, 3));
  const sparkCore = new THREE.Points(sparksGeometry, new THREE.PointsMaterial({
    size: .11, map: glowTexture, opacity: .97, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, color: 0xdbfff3, toneMapped: false, fog: false
  }));
  const sparkHalo = new THREE.Points(sparksGeometry, new THREE.PointsMaterial({
    size: .29, map: glowTexture, opacity: .4, transparent: true, depthWrite: false,
    blending: THREE.AdditiveBlending, color: 0x60ffd5, toneMapped: false, fog: false
  }));
  rainCurtain.add(sparkCore, sparkHalo);

  const rainHalo = rainLamp(0, rainCenter, -1, 20, 22, .14, 0x68ffbd);
  rainLamp(0, 7, -1, 13, 19, .085, 0xc8fff0, shaft);
  rainLamp(0, 12.79, 0, 13, 1.22, .46, 0xc7fadf);
  rainLamp(0, 13.06, 0, 10, .073, .9, 0xc6ffee);
  const rainMist = rainLamp(0, 1.2, 2, 25, 5, .6, 0xffffff, haze);
  const rainPool = rainLamp(0, .17, 1.5, 18, 1.32, .77, 0x42ffb3);
  rainLamp(0, .2, 1.65, 17, .18, .8, 0xb0ffed);
  rainLamp(0, .64, .22, 17, 6, .22, 0x75ffd2);
  for (let i = 0; i < 44; i++) {
    const x = (rainDice() - .5) * 12.3;
    rainLamp(x, .17, rainDice() * 1.4, .14 + 1.2 * rainDice(), .15, .46, 0x8bffcb);
    if (i < 22) rainLamp(x, .5, .1, .18 + rainDice() * .54, 1.4 + 3 * rainDice(), .065 + rainDice() * .125, 0x85ffdb);
  }

  const disc = new THREE.Mesh(new THREE.CircleGeometry(4.7, 48), mats.hit);
  disc.position.y = rainCenter;
  disc.userData.id = 'about';
  rainCurtain.add(disc);
  const stroke = box(11.6, 2.2, .4, 0, rainCenter, 0, mats.hit, rainCurtain);
  stroke.userData.id = 'about';
  targets.push(disc, stroke);

  glow(0, 1.15, -18, 27, 4, .52, 0xffffff, scene, haze);
  glow(0, 1.15, -45, 27, 4, .46, 0xffffff, scene, haze);
  glow(0, .24, 0, 23, 2, .17, 0xffffff, scene, haze);
  function frameLogo(t) {
    const breath = Math.sin(t * .82);
    const pulse = sweep(gateZ);
    rainMist.position.x = 1.2 * Math.sin(t * .14);
    rainHalo.material.opacity = .14 + .02 * breath + .09 * pulse;
    rainPool.material.opacity = .77 + .05 * breath + .12 * pulse;
    sparkCore.material.opacity = .97 - .04 * (1 - Math.cos(t * 1.5));
    sparkHalo.material.opacity = .4 + .04 * Math.sin(t * 1.1);
  }
  const strip = new THREE.MeshBasicMaterial({color: mint, transparent: true, opacity: .56, fog: false, toneMapped: false});
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const x = side * (9.2 + i);
      glow(x, 5, gateZ + .5, 1.8, 15, .1, mint);
      box(.04, 12 - i * 2, .05, x, 6 - i, gateZ + .36, strip);
    }
  }
  sign('ABOUT', 'THE PERSON BEHIND THE CODE', -7, 3.5, -63, 5.2, 'about');
  sign('ARCHIVE', 'VISIT PAST EXHIBITIONS', 7, 3.5, -63, 5.2, 'archive');

  function addArt(type,group){
    const art=new THREE.Group();art.position.y=2.85;group.add(art);
    const bright=new THREE.MeshBasicMaterial({color:0xdaffeb,transparent:true,opacity:.96,toneMapped:false});
    const wireMat=new THREE.MeshBasicMaterial({color:0x89ffbc,wireframe:true,transparent:true,opacity:.64,toneMapped:false});
    if(type==='orchestration'){
      const ico=new THREE.Mesh(new THREE.IcosahedronGeometry(.87,1),wireMat);art.add(ico);
      const core=new THREE.Mesh(new THREE.IcosahedronGeometry(.28,1),bright);art.add(core);
      for(let i=0;i<3;i++){const ring=new THREE.Mesh(new THREE.TorusGeometry(1.12,.008,4,90),bright);ring.rotation.set(i*.8,Math.PI/3+i,0);art.add(ring);}
      const points=[];for(let i=0;i<12;i++){const a=i/12*Math.PI*2;const p=[Math.cos(a)*1.1,Math.sin(a*3)*.4,Math.sin(a)*1.1];const n=new THREE.Mesh(new THREE.SphereGeometry(.045,6,6),bright);n.position.set(...p);art.add(n);points.push(p);line([[0,0,0],p],0x78a980,.24,art);}animated.push(t=>{art.rotation.y=t*.12;ico.rotation.z=t*.07;core.scale.setScalar(1+Math.sin(t*1.4)*.12);});
    } else if(type==='routing'){
      for(let i=0;i<5;i++){const x=(i-2)*.43;const bar=box(.12,.4+(i%3)*.5,.12,x,-.1,0,bright,art);const n=new THREE.Mesh(new THREE.OctahedronGeometry(.11),bright);n.position.set(x,.6,0);art.add(n);line([[x,.6,0],[x,.9,-.6],[0,.9,-.6]],0x8bc98b,.65,art);animated.push(t=>{bar.scale.y=(.7+Math.sin(t*1.5+i)*.3)*(i%3+1)*.5;});}
      const ring=new THREE.Mesh(new THREE.TorusGeometry(1.15,.01,4,80),bright);ring.rotation.x=Math.PI/2;ring.position.y=-.7;art.add(ring);
    } else if(type==='voice'){
      for(let i=0;i<23;i++){const x=(i-11)*.093;const h=.15+Math.pow(Math.cos((i-11)/12*Math.PI/2),2)*1.5;const b=box(.035,h,.05,x,0,0,bright,art);animated.push(t=>{b.scale.y=h*(.55+Math.sin(t*2.2+i*.56)*.35);});}const ring=new THREE.Mesh(new THREE.TorusGeometry(1.18,.008,4,90),wireMat);art.add(ring);
    } else if(type==='learning'){
      for(let i=0;i<5;i++){const page=box(1.55,.035,1.1,0,-.6+i*.25,0,new THREE.MeshStandardMaterial({color:i===4?0x81a97a:0x456548,roughness:.4,metalness:.2}),art);page.rotation.y=i*.12-.2;for(let j=0;j<3;j++){const l=box(.7-j*.12,.012,.015,-.2,.024,-.22+j*.16,mats.green,page);l.scale.set(.7-j*.12,.18,.02);}}
      const spark=new THREE.Mesh(new THREE.OctahedronGeometry(.18),bright);spark.position.y=.9;art.add(spark);animated.push(t=>{spark.rotation.y=t*.8;spark.position.y=.9+Math.sin(t)*.1;art.rotation.y=Math.sin(t*.25)*.12;});
    } else if(type==='fleet'){
      const slots = [];
      for (let i = 0; i < 3; i++) {
        const x = (i - 1) * .66;
        box(.47, 1.5, .55, x, -.05, 0, mats.dark, art);
        for (let j = 0; j < 7; j++) {
          slots.push(new THREE.Matrix4().makeScale(.35, .02, .02).setPosition(x, -.62 + j * .19, .29));
          const led = box(.045, .025, .015, x + .14, -.6 + j * .19, .302, bright, art);
          animated.push(t => { led.visible = Math.sin(t * .7 + i * 2 + j) > .05; });
        }
        line([[x, -.8, .4], [x, -.8, .8], [0, -.8, .8]], 0x92cf92, .7, art);
      }
      boxBatch(art, mats.dimGreen, slots);
    } else if(type==='companion'){
      const dock=new THREE.Mesh(new THREE.TorusGeometry(.78,.014,6,80),bright);dock.rotation.x=Math.PI/2;dock.position.y=-.76;art.add(dock);
      const neck=box(.14,.38,.12,0,-.56,-.08,mats.plinth,art);
      const head=new THREE.Group();head.position.set(0,.02,0);art.add(head);
      const screenGeom=new THREE.BoxGeometry(1.76,.98,.08);
      head.add(new THREE.Mesh(screenGeom,mats.dark));
      head.add(new THREE.LineSegments(new THREE.EdgesGeometry(screenGeom),bright));
      const eyes=[];
      for(const side of [-1,1]){
        const eye=new THREE.Group();eye.position.set(side*.38,.02,.05);head.add(eye);
        eye.add(new THREE.Mesh(new THREE.TorusGeometry(.17,.014,6,48),bright));
        const pupil=new THREE.Mesh(new THREE.CircleGeometry(.075,24),bright);pupil.position.z=.01;eye.add(pupil);
        eyes.push({eye,pupil});
      }
      const halo=new THREE.Mesh(new THREE.TorusGeometry(.55,.008,4,64,Math.PI),wireMat);halo.position.set(0,.66,0);head.add(halo);
      animated.push(t=>{
        head.rotation.y=Math.sin(t*.42)*.26;
        head.rotation.x=-.1+Math.sin(t*.28)*.04;
        neck.rotation.y=head.rotation.y*.5;
        const glance=Math.sin(t*.7)*.055;
        const blinkCycle=t%4.6;
        const blink=blinkCycle>4.42?Math.max(.12,Math.abs(Math.cos((blinkCycle-4.42)/.18*Math.PI))):1;
        for(const {eye,pupil} of eyes){eye.scale.y=blink;pupil.position.x=glance;}
      });
    } else if(type==='switcher'){
      const core=new THREE.Mesh(new THREE.OctahedronGeometry(.26),bright);art.add(core);
      const innerRing=new THREE.Mesh(new THREE.TorusGeometry(.54,.01,4,72),bright);innerRing.rotation.x=Math.PI/2;art.add(innerRing);
      const outerRing=new THREE.Mesh(new THREE.TorusGeometry(1.06,.012,4,84),wireMat);outerRing.rotation.set(Math.PI/2,.2,0);art.add(outerRing);
      const orbit=new THREE.Group();art.add(orbit);
      const vaultGeom=new THREE.BoxGeometry(.42,.56,.12);
      const vaultEdge=new THREE.EdgesGeometry(vaultGeom);
      const vaults=[];
      for(let i=0;i<3;i++){
        const a=i/3*Math.PI*2;
        const v=new THREE.Group();v.position.set(Math.cos(a)*.86,0,Math.sin(a)*.86);
        v.add(new THREE.Mesh(vaultGeom,mats.dark),new THREE.LineSegments(vaultEdge,bright));
        const key=new THREE.Mesh(new THREE.OctahedronGeometry(.07),bright);key.position.z=.09;v.add(key);
        orbit.add(v);vaults.push(v);
        line([[0,0,0],[v.position.x,0,v.position.z]],0x8bc98b,.45,orbit);
      }
      animated.push(t=>{
        orbit.rotation.y=t*.22;
        core.rotation.y=-t*.65;
        innerRing.rotation.z=t*.35;
        outerRing.rotation.z=-t*.18;
        vaults.forEach((v,i)=>{v.position.y=Math.sin(t*1.2+i*2.1)*.12;v.rotation.y=-orbit.rotation.y;});
      });
    } else if(type==='harmony'){
      const bodyGeom=new THREE.BoxGeometry(1.04,1.76,.08);
      art.add(new THREE.Mesh(bodyGeom,mats.dark));
      art.add(new THREE.LineSegments(new THREE.EdgesGeometry(bodyGeom),bright));
      const nodes=[
        [0,.5,.12,.76,.24],
        [-.2,.12,.18,.34,.32],
        [.2,.12,.18,.34,.32],
        [0,-.34,.14,.76,.3],
        [0,-.66,.12,.56,.16],
      ];
      const frames=nodes.map(([nx,ny,nz,nw,nh])=>{
        const g=new THREE.EdgesGeometry(new THREE.BoxGeometry(nw,nh,.02));
        const m=new THREE.LineSegments(g,bright);m.position.set(nx,ny,nz);art.add(m);
        line([[nx,ny,0],[nx,ny,nz]],0x89ffbc,.35,art);
        return m;
      });
      const scan=box(.98,.025,.24,0,0,.1,bright,art);
      const baseRing=new THREE.Mesh(new THREE.TorusGeometry(.96,.01,4,80),wireMat);baseRing.rotation.x=Math.PI/2;baseRing.position.y=-.92;art.add(baseRing);
      animated.push(t=>{
        art.rotation.y=Math.sin(t*.32)*.24;
        scan.position.y=Math.sin(t*1.1)*.72;
        frames.forEach((f,i)=>{f.position.z=nodes[i][2]+Math.sin(t*1.5+i)*.03;});
      });
    } else if(type==='renew'){
      const outer=new THREE.Mesh(new THREE.TorusGeometry(1.06,.014,6,88),bright);outer.rotation.x=Math.PI/2-.28;art.add(outer);
      const inner=new THREE.Mesh(new THREE.TorusGeometry(.68,.01,4,72),wireMat);inner.rotation.set(Math.PI/2+.36,.24,0);art.add(inner);
      const core=new THREE.Mesh(new THREE.OctahedronGeometry(.24),bright);art.add(core);
      const orbit=new THREE.Group();orbit.rotation.x=-.28;art.add(orbit);
      const nodes=[];
      for(let i=0;i<6;i++){
        const a=i/6*Math.PI*2;
        const n=new THREE.Mesh(new THREE.IcosahedronGeometry(.085,0),bright);
        n.position.set(Math.cos(a)*1.06,0,Math.sin(a)*1.06);
        orbit.add(n);nodes.push(n);
        line([[0,0,0],[n.position.x,0,n.position.z]],0x8acb8b,.3,orbit);
      }
      const gate=new THREE.Mesh(new THREE.TorusGeometry(.34,.012,4,48,Math.PI*1.35),bright);
      gate.position.set(0,.68,0);gate.rotation.z=.4;art.add(gate);
      animated.push(t=>{
        orbit.rotation.y=t*.34;
        inner.rotation.z=-t*.24;
        core.rotation.y=-t*.7;
        core.scale.setScalar(1+Math.sin(t*1.6)*.1);
        gate.rotation.y=t*.45;
        nodes.forEach((n,i)=>{n.position.y=Math.sin(t*1.8+i)*.08;});
      });
    } else {
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.9,.014,6,80),bright);ring.rotation.x=Math.PI/2;art.add(ring);for(let i=0;i<6;i++){const a=i/6*Math.PI*2;const n=new THREE.Mesh(new THREE.IcosahedronGeometry(.18,0),bright);n.position.set(Math.cos(a)*.9,0,Math.sin(a)*.9);art.add(n);line([[0,.45,0],[n.position.x,0,n.position.z]],0x8acb8b,.4,art);}const core=new THREE.Mesh(new THREE.OctahedronGeometry(.25),wireMat);core.position.y=.45;art.add(core);animated.push(t=>{art.rotation.y=t*.14;core.rotation.y=-t*.6;});
    }
    const plate = new THREE.Mesh(new THREE.RingGeometry(.8, 1.3, 64), new THREE.MeshBasicMaterial({
      color: 0x87cd7d, transparent: true, opacity: .12, side: THREE.DoubleSide, forceSinglePass: true
    }));
    plate.rotation.x = -Math.PI / 2;
    plate.position.y = 1.06;
    group.add(plate);
    glow(0, 1.11, 0, 3.6, 3.6, .52, 0x76ffb7, group).rotation.x = -Math.PI / 2;
    glow(0, 1.2, 0, 3.8, 2.6, .26, 0x75ffd3, group);
  }

  const glassGeometry = new THREE.BoxGeometry(2.8, 2.8, 2.6);
  const edgeGeometry = new THREE.EdgesGeometry(glassGeometry);
  const corners = [];
  for (const side of [-1, 1]) {
    for (const y of [1.15, 3.86]) {
      const x = side * 1.4;
      corners.push(x, y, 1.31, x - side * .24, y, 1.31);
      corners.push(x, y, 1.31, x, y + (y < 2 ? .22 : -.22), 1.31);
    }
  }
  const cornerGeometry = new THREE.BufferGeometry();
  cornerGeometry.setAttribute('position', new THREE.Float32BufferAttribute(corners, 3));
  const cornerLight = new THREE.LineBasicMaterial({ color: 0xd2fcff, toneMapped: false });
  projects.forEach((project, index) => {
    const [x, z] = POSITIONS[index];
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    scene.add(group);
    fixedBox(3.3, .22, 3.1, x, .11, z, mats.dark);
    fixedBox(2.9, .84, 2.7, x, .64, z, mats.plinth);
    fixedBox(3, .025, 2.8, x, 1.075, z, mats.dimGreen);
    fixedBox(2.9, .035, .025, x, .18, z + 1.57, mats.green);
    const glass = new THREE.Mesh(glassGeometry, mats.glass);
    const edges = new THREE.LineSegments(edgeGeometry, mats.wire);
    glass.position.y = edges.position.y = 2.5;
    group.add(glass, edges, new THREE.LineSegments(cornerGeometry, cornerLight));
    addArt(project.visual, group);
    const screenTexture = label(project.number + ' / ' + project.title.toUpperCase());
    const plaque = new THREE.Mesh(new THREE.PlaneGeometry(2.5, .625), new THREE.MeshBasicMaterial({map: screenTexture, transparent: true}));
    plaque.position.set(0, .64, 1.357);
    group.add(plaque);
    const hit = box(3.4, 4.1, 3.3, x, 2.05, z, mats.hit);
    hit.userData.id = project.id;
    targets.push(hit);
    exhibits.push({id: project.id, position: group.position, anchor: new THREE.Vector3(x, 4.65, z)});

    const spot = new THREE.PointLight(0xa8ffce, 2.4, 8, 2);
    spot.position.set(0, 4.8, 0);
    group.add(spot);
    const beam = glow(0, 3.04, -.52, 3.1, 5.5, .15, 0xffffff, group, shaft);
    beam.rotation.z = Math.PI;
    const base = glow(0, .19, 1.6, 5.1, .86, .47, mint, group);
    glow(0, 2.7, -1.3, 5, 5.5, .16, mint, group);
    glow(0, 2.77, .1, 3.9, 3.9, .13, 0x69ffce, group);
    glow(0, 2.82, .1, 1.42, 1.42, project.visual === 'orchestration' ? .58 : .25, 0x91ffcb, group);
    glow(0, 1.12, .65, 4.3, .09, .8, glint, group);
    glow(0, 1.1, 0, 3, 1.06, .26, 0x7dfec1, group);
    for (const side of [-1, 1]) glow(side * 1.4, 1.14, 1.32, .68, .68, .76, 0x99ffdb, group);
    animated.push(() => {
      const pulse = sweep(z);
      spot.intensity = 2.4 + 4 * pulse;
      beam.material.opacity = .15 + .25 * pulse;
      base.material.opacity = .47 + .46 * pulse;
    });
  });

  for (const [material, transforms] of fixedBoxes) boxBatch(scene, material, transforms);
  fixedBoxes.clear();

  // Two batches for the finer rain in the light and the larger out-of-focus motes.
  const rand = random(773);
  function particles(count, size, opacity) {
    const vertices = [];
    for (let i = 0; i < count; i++) {
      const z = -65 + rand() * 79;
      vertices.push((rand() - .5) * 25, rand() * 14, z);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
    const points = new THREE.Points(geometry, new THREE.PointsMaterial({
      map: glowTexture, size, opacity, color: glint, transparent: true, depthWrite: false,
      blending: THREE.AdditiveBlending, fog: false, toneMapped: false
    }));
    points.renderOrder = 6;
    scene.add(points);
    return points;
  }
  const droplets = particles(2000, .115, .68);
  const dust = particles(220, .32, .45);
  droplets.material.onBeforeCompile = shader => {
    shader.uniforms.uTime = codeMaterial.uniforms.uTime;
    shader.vertexShader = 'uniform float uTime;\n' + shader.vertexShader.replace('#include <begin_vertex>', `
      #include <begin_vertex>
      float speed = .32 + fract(position.x * 13.7 + position.z * .31) * .72;
      transformed.y = mod(position.y - uTime * speed, 14.0);
    `);
  };
  animated.push(t => {
    dust.position.x = Math.sin(t * .14) * .2;
    dust.position.y = Math.sin(t * .3) * .22;
  });

  // Shift the vanishing point away from the title. Projecting via the camera
  // keeps hit testing and exhibit anchors aligned during the entrance transition.
  let width, height;
  function frameView() {
    const w = width, h = height;
    const portrait = w <= h;
    const normalFov = clamp(42 * h / w, portrait || w <= 760 ? 66 : 54, 92);
    const focalWidth = portrait ? 1.2 : .56;
    const fittedFov = THREE.MathUtils.radToDeg(2 * Math.atan(h / (2 * focalWidth * w)));
    const entranceFov = portrait ? clamp(fittedFov, 76, 88) : clamp(fittedFov, 50, 78);
    const offsetX = portrait ? 0 : -.18 * w;
    const offsetY = portrait ? clamp(150, .19 * h, .24 * h) : 0;
    const shift = smooth(entrance);
    camera.fov = THREE.MathUtils.lerp(normalFov, entranceFov, shift);
    camera.setViewOffset(w, h, offsetX * shift, offsetY * shift, w, h);
  }
  const view = new THREE.Matrix4();
  const lastView = new THREE.Matrix4();
  const projected = new THREE.Vector3();
  let wasTraveling = false;
  let lastReflection = 0;
  function draw(force = false) {
    camera.updateMatrixWorld();
    view.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const moved = view.elements.some((value, i) => Math.abs(value - lastView.elements[i]) > 1e-7);
    const travelChanged = wasTraveling !== !!state.traveling;
    if (!force && !moved && !travelChanged && state.reducedMotion) return;
    frameLogo(state.reducedMotion ? 0 : time);
    // Keep the reflection aligned while moving. A fixed view can reuse a frame.
    if (force || moved || state.quality === 'high' || time - lastReflection >= 1 / 30) {
      reflection.render();
      lastReflection = time;
    }
    renderer.render(scene, camera);
    lastView.copy(view);
    frames++;
    // Labels follow the camera exactly. The readout and map update at their
    // own cadence and always show the final position on arrival.
    if (force || moved || travelChanged) projectState();
    if (force || travelChanged || state.reducedMotion || time - lastFrameReport >= .07) {
      onStatus?.(getState());
      lastFrameReport = time;
    }
    wasTraveling = !!state.traveling;
  }
  function resize() {
    width = canvas.clientWidth || innerWidth;
    height = canvas.clientHeight || innerHeight;
    frameView();
    const max = state.quality === 'high' ? 1.75 : state.quality === 'low' ? 1 : 1.35;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, max));
    renderer.setSize(width, height, false);
    reflection.resize(state.quality);
    droplets.geometry.setDrawRange(0, state.quality === 'low' ? 500 : Infinity);
    dust.visible = state.quality !== 'low';
    draw(true);
  }
  function isBlocked(x,z){return exhibits.some(e=>Math.abs(x-e.position.x)<2.1&&Math.abs(z-e.position.z)<2.05);}
  function setPosition(x,z){x=clamp(x,FLOOR.minX,FLOOR.maxX);z=clamp(z,FLOOR.minZ,FLOOR.maxZ);if(!isBlocked(x,camera.position.z))camera.position.x=x;if(!isBlocked(camera.position.x,z))camera.position.z=z;}
  function travel(position,lookAt,duration=1.6){
    keys.clear();velocity.set(0,0,0);state.exploring=true;
    const dx=lookAt.x-position.x,dy=lookAt.y-position.y,dz=lookAt.z-position.z;
    let yaw=Math.atan2(-dx,-dz);while(yaw-state.yaw>Math.PI)yaw-=Math.PI*2;while(yaw-state.yaw<-Math.PI)yaw+=Math.PI*2;
    const pitch=Math.atan2(dy,Math.hypot(dx,dz));
    state.traveling={from:camera.position.clone(),to:position,fromYaw:state.yaw,toYaw:yaw,fromPitch:state.pitch,toPitch:pitch,start:time,duration};
  }
  function goTo(id){const e=exhibits.find(e=>e.id===id);if(!e)return;travel(new THREE.Vector3(Math.sign(e.position.x)*2.25,3.1,e.position.z+5.4),new THREE.Vector3(e.position.x,2.65,e.position.z),1.65);}
  function home(){state.exploring=false;keys.clear();velocity.set(0,0,0);state.traveling={from:camera.position.clone(),to:new THREE.Vector3(0,3.25,23),fromYaw:state.yaw,toYaw:0,fromPitch:state.pitch,toPitch:-.015,start:time,duration:1.2};}
  function start() {
    if (state.exploring) return;
    // Leave room for the first pair of cabinets on narrow screens.
    const startZ = width < height ? 22 : 17;
    travel(new THREE.Vector3(0, 3.1, startZ), new THREE.Vector3(0, 3, -13), 1.5);
  }
  function getState() {
    return { x: camera.position.x, z: camera.position.z, yaw: state.yaw, exploring: state.exploring, frames };
  }
  function projectState() {
    if (!onUpdate) return;
    let nearest = null, best = 12;
    const labels = [];
    if (state.exploring) {
      for (const { id, anchor } of exhibits) {
        const p = projected.copy(anchor).project(camera);
        const distance = camera.position.distanceTo(anchor);
        if (distance < best && Math.abs(p.x) < .75 && p.z < 1) {
          nearest = id;
          best = distance;
        }
        labels.push({
          id, distance, x: (p.x * .5 + .5) * width, y: (.5 - p.y * .5) * height,
          visible: p.z < 1 && p.z > -1 && Math.abs(p.x) < .94 && Math.abs(p.y) < .84 && distance < 43
        });
      }
    }
    onUpdate({ ...getState(), nearest, exhibits: labels, traveling: !!state.traveling });
  }
  function hitAt(event) {
    const r = canvas.getBoundingClientRect();
    pointer.set((event.clientX - r.left) / r.width * 2 - 1, -(event.clientY - r.top) / r.height * 2 + 1);
    raycaster.setFromCamera(pointer, camera);
    return raycaster.intersectObjects(targets, false).find(hit => hit.object.material.opacity > .15);
  }
  let drag=null;
  listen(canvas,'pointerdown',e=>{if(e.button!==0||state.paused)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0};canvas.setPointerCapture(e.pointerId);});
  listen(canvas,'pointermove',e=>{if(state.paused)return;if(drag&&drag.id===e.pointerId){const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.moved+=Math.abs(dx)+Math.abs(dy);drag.x=e.clientX;drag.y=e.clientY;if(state.exploring){state.traveling=null;state.targetYaw-=dx*.003;state.targetPitch=clamp(state.targetPitch-dy*.0025,-.48,.62);}}else{const hit=hitAt(e);canvas.style.cursor=hit?'pointer':'';}});
  listen(canvas,'pointerup',e=>{if(!drag||drag.id!==e.pointerId)return;const wasClick=drag.moved<7;drag=null;if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);if(state.paused||!wasClick)return;const hit=hitAt(e);if(hit){onSelect?.(hit.object.userData.id);return;}if(!state.exploring)return;const point=new THREE.Vector3();const intersection=raycaster.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),0),point);if(intersection&&Number.isFinite(point.x)&&point.z<FLOOR.maxZ&&point.z>FLOOR.minZ&&Math.abs(point.x)<8.5&&!isBlocked(point.x,point.z)&&point.distanceTo(camera.position)<25){const target=new THREE.Vector3(point.x,3.1,point.z);travel(target,new THREE.Vector3(target.x-Math.sin(state.yaw)*8,3.1+Math.sin(state.pitch)*8,target.z-Math.cos(state.yaw)*8),1);}});
  listen(canvas,'pointercancel',()=>{drag=null;keys.clear();});
  listen(window,'keydown',e=>{if(state.paused||!state.exploring||document.activeElement!==canvas||e.ctrlKey||e.metaKey||e.altKey)return;if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const map={KeyW:'forward',ArrowUp:'forward',KeyS:'backward',ArrowDown:'backward',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};if(map[e.code]){e.preventDefault();keys.add(map[e.code]);state.traveling=null;}});
  listen(window,'keyup',e=>{const map={KeyW:'forward',ArrowUp:'forward',KeyS:'backward',ArrowDown:'backward',KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right'};if(map[e.code])keys.delete(map[e.code]);});
  listen(window,'blur',()=>{keys.clear();drag=null;velocity.set(0,0,0);});
  listen(document, 'visibilitychange', () => {
    previousTime = performance.now();
    if (document.hidden) {
      keys.clear();
      velocity.set(0, 0, 0);
    }
  });
  listen(window,'resize',resize);
  listen(canvas,'webglcontextlost',e=>{e.preventDefault();lost=true;onError?.(new Error('WebGL context lost'));});
  listen(canvas,'webglcontextrestored',()=>{lost=false;resize();});

  function animate(now){
    if(state.disposed)return;frameId=requestAnimationFrame(animate);
    const elapsed = Math.max(0, (now - previousTime) / 1000);
    previousTime = now;
    if (document.hidden || lost || state.paused) return;
    time += elapsed;
    const dt = Math.min(elapsed, .06);
    if (state.traveling) {
      const move = state.traveling;
      const t = state.reducedMotion ? 1 : clamp((time - move.start) / move.duration, 0, 1);
      const s = smooth(t);
      camera.position.lerpVectors(move.from, move.to, s);
      state.yaw = THREE.MathUtils.lerp(move.fromYaw, move.toYaw, s);
      state.pitch = THREE.MathUtils.lerp(move.fromPitch, move.toPitch, s);
      state.targetYaw = state.yaw;
      state.targetPitch = state.pitch;
      if (t === 1) state.traveling = null;
    }
    else if(state.exploring){
      const f=(keys.has('forward')?1:0)-(keys.has('backward')?1:0),r=(keys.has('right')?1:0)-(keys.has('left')?1:0);const norm=Math.hypot(f,r)||1;
      const tx=(-Math.sin(state.yaw)*f+Math.cos(state.yaw)*r)/norm*5,tz=(-Math.cos(state.yaw)*f-Math.sin(state.yaw)*r)/norm*5;
      velocity.x=THREE.MathUtils.damp(velocity.x,tx,12,dt);velocity.z=THREE.MathUtils.damp(velocity.z,tz,12,dt);setPosition(camera.position.x+velocity.x*dt,camera.position.z+velocity.z*dt);
      state.yaw=THREE.MathUtils.damp(state.yaw,state.targetYaw,14,dt);state.pitch=THREE.MathUtils.damp(state.pitch,state.targetPitch,14,dt);
    }
    const target = state.exploring ? 0 : 1;
    if (entrance !== target) {
      const step = state.reducedMotion ? 1 : elapsed / 1.15;
      entrance = THREE.MathUtils.clamp(target, entrance - step, entrance + step);
      frameView();
    }
    camera.rotation.set(state.pitch,state.yaw,0,'YXZ');
    const interval = 1000 / (state.quality === 'low' ? 30 : 60);
    if (now < nextRender - 1) return;
    // Carry fractional time across refreshes on 90/144 Hz displays.
    nextRender = (now - nextRender >= interval ? now : nextRender) + interval;
    if (!state.reducedMotion) {
      codeMaterial.uniforms.uTime.value = time;
      animated.forEach(fn => fn(time));
    }
    draw();
  }
  camera.rotation.set(state.pitch, state.yaw, 0, 'YXZ');
  resize();frameId=requestAnimationFrame(animate);onReady?.();
  return {
    start, goTo, home,
    setPaused(value) {
      state.paused = value;
      previousTime = performance.now();
      keys.clear();
      velocity.set(0, 0, 0);
    },
    setReducedMotion(value) {
      state.reducedMotion = value;
      if (value) {
        codeMaterial.uniforms.uTime.value = 0;
        animated.forEach(fn => fn(0));
        draw(true);
      }
    },
    setQuality(value) {
      if (state.quality === value) return;
      state.quality = value;
      resize();
    },
    move(direction, pressed) {
      if (pressed) {
        state.traveling = null;
        keys.add(direction);
      } else keys.delete(direction);
    },
    getState,
    dispose() {
      state.disposed = true;
      cancelAnimationFrame(frameId);
      cleanups.forEach(fn => fn());
      const geometries = new Set(), materials = new Set();
      scene.traverse(object => {
        if (object.geometry) geometries.add(object.geometry);
        if (object.material) {
          const list = Array.isArray(object.material) ? object.material : [object.material];
          list.forEach(material => materials.add(material));
        }
      });
      geometries.forEach(geometry => geometry.dispose());
      materials.forEach(material => material.dispose());
      disposableTextures.forEach(map => map.dispose());
      renderer.dispose();
    }
  };
}
