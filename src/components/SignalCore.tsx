'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * A scroll-scrubbed divider between Credentials and Work: an energy core
 * built from a displacement-shader icosahedron inside a blueprint wireframe
 * shell. Unlike Reveal (which just fades a section in once), this element's
 * rotation, glow and displacement track scroll progress continuously as the
 * band crosses the viewport — it keeps animating as long as the visitor
 * keeps scrolling, then settles once it has passed.
 */
export default function SignalCore() {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = container.clientWidth || 300;
    let height = container.clientHeight || 200;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 5.2);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const isDark = () => document.documentElement.getAttribute('data-theme') === 'dark';
    const getColors = () => {
      const dark = isDark();
      return {
        core: dark ? new THREE.Color(0x1d4ed8) : new THREE.Color(0xbfdbfe),
        rim: dark ? new THREE.Color(0x60a5fa) : new THREE.Color(0x2563eb),
        shell: dark ? 0x38bdf8 : 0x0284c7,
        node: dark ? 0x34d399 : 0x059669,
      };
    };
    let colors = getColors();

    const group = new THREE.Group();
    scene.add(group);

    // -------------------------------------------------------------------------
    // Energy core: displacement-shader icosahedron with a fresnel rim.
    // -------------------------------------------------------------------------
    const coreGeo = new THREE.IcosahedronGeometry(1, 4);
    const uniforms = {
      uTime: { value: 0 },
      uDisplace: { value: 0.03 },
      uGlow: { value: 0.6 },
      uColorCore: { value: colors.core },
      uColorRim: { value: colors.rim },
    };
    const coreMat = new THREE.ShaderMaterial({
      uniforms,
      transparent: true,
      depthWrite: false,
      vertexShader: `
        uniform float uTime;
        uniform float uDisplace;
        varying vec3 vNormal;
        varying vec3 vPosition;

        void main() {
          vNormal = normalize(normalMatrix * normal);
          vec3 pos = position;
          float n = sin(pos.x * 3.2 + uTime * 0.6)
                  * sin(pos.y * 3.2 + uTime * 0.5)
                  * sin(pos.z * 3.2 + uTime * 0.4);
          pos += normal * n * uDisplace;
          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          vPosition = mvPosition.xyz;
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform vec3 uColorCore;
        uniform vec3 uColorRim;
        uniform float uGlow;
        uniform float uTime;
        varying vec3 vNormal;
        varying vec3 vPosition;

        void main() {
          vec3 viewDir = normalize(-vPosition);
          float fresnel = pow(1.0 - max(dot(viewDir, vNormal), 0.0), 2.2);
          float scan = sin(vPosition.y * 16.0 - uTime * 1.3) * 0.5 + 0.5;
          vec3 color = mix(uColorCore, uColorRim, fresnel);
          color += uColorRim * scan * 0.05;
          float alpha = clamp(fresnel * 1.2 + 0.1, 0.0, 1.0) * uGlow;
          gl_FragColor = vec4(color, alpha);
        }
      `,
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    group.add(coreMesh);

    // Blueprint wireframe shell, echoing the hero's drafting-pen language.
    const shellGeo = new THREE.IcosahedronGeometry(1.55, 1);
    const shellEdges = new THREE.EdgesGeometry(shellGeo);
    const shellMat = new THREE.LineBasicMaterial({ color: colors.shell, transparent: true, opacity: 0.5 });
    const shellMesh = new THREE.LineSegments(shellEdges, shellMat);
    group.add(shellMesh);

    // Vertex nodes on the shell.
    const nodeMat = new THREE.PointsMaterial({ color: colors.node, size: 0.045, transparent: true, opacity: 0.85 });
    const nodes = new THREE.Points(shellGeo, nodeMat);
    group.add(nodes);

    const updateThemeColors = () => {
      colors = getColors();
      uniforms.uColorCore.value.copy(colors.core);
      uniforms.uColorRim.value.copy(colors.rim);
      shellMat.color.setHex(colors.shell);
      nodeMat.color.setHex(colors.node);
    };
    const themeObserver = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.attributeName === 'data-theme') updateThemeColors();
      }
    });
    themeObserver.observe(document.documentElement, { attributes: true });

    // -------------------------------------------------------------------------
    // Scroll scrubbing: progress 0→1 as the band crosses the viewport.
    // -------------------------------------------------------------------------
    let progress = 0;
    const updateProgress = () => {
      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const total = vh + rect.height;
      progress = THREE.MathUtils.clamp((vh - rect.top) / total, 0, 1);
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);

    let isVisible = true;
    const visibilityObserver = new IntersectionObserver(
      ([entry]) => { isVisible = entry.isIntersecting; },
      { threshold: 0.01 },
    );
    visibilityObserver.observe(container);

    const handleResize = () => {
      width = container.clientWidth;
      height = container.clientHeight;
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(container);

    let animId: number;
    const clock = new THREE.Clock();
    const baseRotation = 0.4;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const delta = Math.min(clock.getDelta(), 0.1);
      const elapsed = clock.getElapsedTime();

      // Bell curve: peaks while the core sits centered in the viewport.
      const centered = 1 - Math.min(1, Math.abs(progress - 0.5) * 2);

      uniforms.uTime.value = prefersReducedMotion ? 0 : elapsed;
      uniforms.uDisplace.value = 0.02 + centered * 0.1;
      uniforms.uGlow.value = 0.45 + centered * 0.55;

      group.rotation.y = baseRotation + progress * Math.PI * 1.6;
      group.rotation.x = 0.15 + progress * 0.5;
      if (!prefersReducedMotion) {
        group.rotation.y += Math.sin(elapsed * 0.2) * 0.05;
      }
      void delta;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
      themeObserver.disconnect();
      visibilityObserver.disconnect();
      resizeObserver.disconnect();

      coreGeo.dispose();
      coreMat.dispose();
      shellGeo.dispose();
      shellEdges.dispose();
      shellMat.dispose();
      nodeMat.dispose();
      renderer.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative field overflow-hidden border-y border-[var(--rule)] py-8 md:py-10">
      <div className="field-grid" aria-hidden />
      <div ref={mountRef} aria-hidden="true" className="relative mx-auto h-40 w-full max-w-xs md:h-48" />
    </div>
  );
}
