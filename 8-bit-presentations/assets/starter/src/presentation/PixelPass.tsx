import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Mesh, OrthographicCamera, PlaneGeometry, Scene, ShaderMaterial, Vector2, WebGLRenderTarget } from 'three';

export function PixelPass() {
  const pass = useMemo(() => {
    const target = new WebGLRenderTarget(1, 1);
    const material = new ShaderMaterial({
      uniforms: { source: { value: target.texture } },
      vertexShader: 'varying vec2 uvPixel; void main() { uvPixel = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
      fragmentShader: `
        uniform sampler2D source;
        varying vec2 uvPixel;
        float bayer2(vec2 p) {
          return p.y < 1.0 ? (p.x < 1.0 ? 0.0 : 2.0) : (p.x < 1.0 ? 3.0 : 1.0);
        }
        void main() {
          vec3 color = texture2D(source, uvPixel).rgb;
          color = pow(max(color, vec3(0.0)), vec3(1.0 / 2.2));
          float bayer = (4.0 * bayer2(mod(gl_FragCoord.xy, 2.0)) + bayer2(floor(mod(gl_FragCoord.xy, 4.0) / 2.0)) + 0.5) / 16.0;
          color = floor(color * 40.0 + bayer * 0.65) / 40.0;
          gl_FragColor = vec4(color, 1.0);
        }
      `,
      depthTest: false,
      depthWrite: false,
      toneMapped: false,
    });
    const geometry = new PlaneGeometry(2, 2);
    const scene = new Scene();
    scene.add(new Mesh(geometry, material));
    return { target, material, geometry, scene, camera: new OrthographicCamera(-1, 1, 1, -1, 0, 1), size: new Vector2() };
  }, []);

  useEffect(() => () => {
    pass.target.dispose();
    pass.material.dispose();
    pass.geometry.dispose();
  }, [pass]);

  useFrame(({ gl, scene, camera }) => {
    gl.getDrawingBufferSize(pass.size);
    if (pass.target.width !== pass.size.x || pass.target.height !== pass.size.y) pass.target.setSize(pass.size.x, pass.size.y);
    gl.setRenderTarget(pass.target);
    gl.render(scene, camera);
    // Scene statistics, before the screen pass resets renderer.info.
    const debug = (window as DebugWindow).__presentation;
    if (debug) debug.render = { calls: gl.info.render.calls, triangles: gl.info.render.triangles, width: pass.size.x, height: pass.size.y };
    gl.setRenderTarget(null);
    gl.render(pass.scene, pass.camera);
  }, 1);
  return null;
}

export type DebugWindow = Window & {
  __presentation?: {
    snapshot: () => { sections: string[]; parts: string[]; meshes: number; camera: number[]; subjectRotation: number[]; geometries: number; textures: number };
    render?: { calls: number; triangles: number; width: number; height: number };
  };
};
