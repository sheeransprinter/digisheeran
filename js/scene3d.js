import * as THREE from 'three';

/**
 * DIGISHEERAN — Real-Time WebGL 3D Neural Growth Core
 * Scroll-driven camera rig, orbiting telemetry rings, and mouse-reactive particle field.
 */
export function init3DScene() {
  const canvas = document.getElementById('webgl-stage');
  if (!canvas) return null;

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.innerWidth < 768;

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x050507, 0.045);

  const camera = new THREE.PerspectiveCamera(
    45,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 0, isMobile ? 9.5 : 7.5);

  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: !isMobile,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, isMobile ? 1.5 : 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  // ── Lighting ──
  const ambientLight = new THREE.AmbientLight(0x161824, 1.8);
  scene.add(ambientLight);

  const cyanLight = new THREE.PointLight(0x00f0ff, 14, 24);
  cyanLight.position.set(4, 3, 4);
  scene.add(cyanLight);

  const violetLight = new THREE.PointLight(0x7b61ff, 12, 24);
  violetLight.position.set(-4, -3, 3);
  scene.add(violetLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 1.4);
  rimLight.position.set(0, 5, -5);
  scene.add(rimLight);

  // ── Central Neural Growth Core Group ──
  const coreGroup = new THREE.Group();
  scene.add(coreGroup);

  // Outer faceted obsidian-glass icosahedron
  const outerGeo = new THREE.IcosahedronGeometry(1.55, 1);
  const outerMat = new THREE.MeshPhysicalMaterial({
    color: 0x0b0e17,
    metalness: 0.78,
    roughness: 0.18,
    clearcoat: 1.0,
    clearcoatRoughness: 0.12,
    flatShading: true,
  });
  const outerMesh = new THREE.Mesh(outerGeo, outerMat);
  coreGroup.add(outerMesh);

  // Holographic wireframe shell
  const wireGeo = new THREE.IcosahedronGeometry(1.62, 1);
  const wireMat = new THREE.MeshBasicMaterial({
    color: 0x00f0ff,
    wireframe: true,
    transparent: true,
    opacity: 0.28,
  });
  const wireMesh = new THREE.Mesh(wireGeo, wireMat);
  coreGroup.add(wireMesh);

  // Inner glowing energy core
  const innerGeo = new THREE.OctahedronGeometry(0.78, 0);
  const innerMat = new THREE.MeshStandardMaterial({
    color: 0x00f0ff,
    emissive: 0x00f0ff,
    emissiveIntensity: 1.6,
    roughness: 0.2,
    metalness: 0.3,
  });
  const innerMesh = new THREE.Mesh(innerGeo, innerMat);
  coreGroup.add(innerMesh);

  // Orbiting Data Rings
  const rings = [];
  const ringConfigs = [
    { radius: 2.35, tube: 0.014, color: 0x00f0ff, opacity: 0.55, rot: [Math.PI * 0.35, 0.2, 0] },
    { radius: 2.75, tube: 0.01, color: 0x7b61ff, opacity: 0.45, rot: [-Math.PI * 0.28, 0.6, 0.3] },
    { radius: 3.15, tube: 0.008, color: 0xffffff, opacity: 0.22, rot: [Math.PI * 0.15, -0.4, 0.7] },
  ];

  ringConfigs.forEach((cfg) => {
    const rGeo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 16, 120);
    const rMat = new THREE.MeshBasicMaterial({
      color: cfg.color,
      transparent: true,
      opacity: cfg.opacity,
    });
    const ring = new THREE.Mesh(rGeo, rMat);
    ring.rotation.set(...cfg.rot);
    coreGroup.add(ring);
    rings.push(ring);
  });

  // ── Particle Field ──
  const particleCount = isMobile ? 350 : 850;
  const positions = new Float32Array(particleCount * 3);
  const colors = new Float32Array(particleCount * 3);
  const cyanColor = new THREE.Color(0x00f0ff);
  const violetColor = new THREE.Color(0x7b61ff);

  for (let i = 0; i < particleCount; i++) {
    const i3 = i * 3;
    const radius = 3.5 + Math.random() * 14;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);

    positions[i3] = radius * Math.sin(phi) * Math.cos(theta);
    positions[i3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
    positions[i3 + 2] = radius * Math.cos(phi) - 2;

    const mixColor = Math.random() > 0.45 ? cyanColor : violetColor;
    colors[i3] = mixColor.r;
    colors[i3 + 1] = mixColor.g;
    colors[i3 + 2] = mixColor.b;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

  const particleMat = new THREE.PointsMaterial({
    size: isMobile ? 0.045 : 0.038,
    vertexColors: true,
    transparent: true,
    opacity: 0.65,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // ── Mouse & Scroll State ──
  const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };
  let scrollProgress = 0;

  window.addEventListener('mousemove', (e) => {
    mouse.targetX = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.targetY = -(e.clientY / window.innerHeight) * 2 + 1;
  }, { passive: true });

  window.addEventListener('scroll', () => {
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollProgress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
  }, { passive: true });

  // ── Resize Handler ──
  window.addEventListener('resize', () => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, w < 768 ? 1.5 : 2));
  });

  // ── Animation Loop ──
  const clock = new THREE.Clock();
  let rafId = null;

  function animate() {
    rafId = requestAnimationFrame(animate);
    const elapsed = clock.getElapsedTime();

    // Smooth mouse damping
    mouse.x += (mouse.targetX - mouse.x) * 0.05;
    mouse.y += (mouse.targetY - mouse.y) * 0.05;

    if (!prefersReducedMotion) {
      // Base idle rotation
      outerMesh.rotation.y = elapsed * 0.18 + scrollProgress * Math.PI * 3.2;
      outerMesh.rotation.x = elapsed * 0.11 + scrollProgress * Math.PI * 1.4;

      wireMesh.rotation.copy(outerMesh.rotation);
      innerMesh.rotation.y = -elapsed * 0.35;
      innerMesh.rotation.z = elapsed * 0.22;

      rings[0].rotation.z = elapsed * 0.25 + scrollProgress * 2.5;
      rings[1].rotation.x = -elapsed * 0.2 + scrollProgress * 1.8;
      rings[2].rotation.y = elapsed * 0.15 - scrollProgress * 2.0;

      particles.rotation.y = elapsed * 0.03 + mouse.x * 0.08;
      particles.rotation.x = mouse.y * 0.05;

      // Scroll-driven choreography across the 11 sections
      let targetX = 0;
      let targetY = 0;
      let targetZ = isMobile ? 9.5 : 7.5;
      let targetScale = 1;
      let wireOpacity = 0.28;

      if (scrollProgress < 0.18) {
        // Hero: Camera pushes in smoothly
        const t = scrollProgress / 0.18;
        targetZ = (isMobile ? 9.5 : 7.5) - t * 2.1;
        targetX = t * (isMobile ? 0 : -1.3);
        targetScale = 1 + t * 0.15;
      } else if (scrollProgress < 0.35) {
        // About & Manifesto: Offset left, holographic wireframe intensifies
        const t = (scrollProgress - 0.18) / 0.17;
        targetX = isMobile ? 0 : -1.3 + t * 3.1;
        targetZ = (isMobile ? 9.0 : 6.4) + t * 1.2;
        wireOpacity = 0.28 + t * 0.32;
      } else if (scrollProgress < 0.65) {
        // Services, Expertise & Process: Recedes gracefully into depth
        const t = (scrollProgress - 0.35) / 0.3;
        targetX = isMobile ? 0 : 1.8 - t * 1.8;
        targetZ = 7.6 + t * 2.8;
        targetScale = 1.0 - t * 0.25;
        wireOpacity = 0.45 - t * 0.25;
      } else if (scrollProgress < 0.88) {
        // Why Us, Portfolio, Results, Testimonials: Ambient orbital backdrop
        targetX = 0;
        targetZ = 10.6;
        targetScale = 0.72;
        wireOpacity = 0.18;
      } else {
        // Contact & Footer: Returns gently behind the console
        const t = (scrollProgress - 0.88) / 0.12;
        targetX = 0;
        targetY = -0.3;
        targetZ = 10.6 - t * 2.4;
        targetScale = 0.72 + t * 0.22;
        wireOpacity = 0.18 + t * 0.22;
      }

      coreGroup.position.x += (targetX + mouse.x * 0.28 - coreGroup.position.x) * 0.05;
      coreGroup.position.y += (targetY + mouse.y * 0.22 - coreGroup.position.y) * 0.05;
      camera.position.z += (targetZ - camera.position.z) * 0.05;

      const nextScale = coreGroup.scale.x + (targetScale - coreGroup.scale.x) * 0.05;
      coreGroup.scale.setScalar(nextScale);
      wireMat.opacity += (wireOpacity - wireMat.opacity) * 0.05;

      // Dynamic light orbit
      cyanLight.position.x = Math.cos(elapsed * 0.5) * 4.5;
      cyanLight.position.y = Math.sin(elapsed * 0.4) * 3.5;
    }

    renderer.render(scene, camera);
  }

  animate();

  return {
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
      renderer.dispose();
    },
  };
}
