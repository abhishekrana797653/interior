import React, { useEffect, useRef } from 'react';
import { WALKTHROUGH_SCENES } from '../data/residenceData';

const TRANSITION_VECTORS = [
  { flowX: 0.0, flowY: 0.0, zoomA: 0.28, zoomB: 0.14 },
  { flowX: 0.055, flowY: 0.0, zoomA: 0.2, zoomB: 0.12 },
  { flowX: 0.045, flowY: -0.015, zoomA: 0.22, zoomB: 0.14 },
  { flowX: 0.06, flowY: -0.03, zoomA: 0.24, zoomB: 0.14 },
  { flowX: -0.055, flowY: 0.0, zoomA: 0.18, zoomB: 0.12 },
  { flowX: 0.065, flowY: 0.0, zoomA: 0.22, zoomB: 0.14 },
  { flowX: 0.0, flowY: 0.0, zoomA: 0.18, zoomB: -0.08 },
];

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    v_uv.y = 1.0 - v_uv.y;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision highp float;
  varying vec2 v_uv;

  uniform sampler2D u_texA;
  uniform sampler2D u_texB;
  uniform float u_mix;
  uniform vec2 u_resolution;
  uniform float u_texAspect;

  uniform vec3 u_camA;
  uniform vec3 u_camB;
  uniform vec2 u_mouse;
  uniform vec4 u_flow;

  vec2 coverUv(vec2 uv, float canvasAspect, float texAspect) {
    vec2 res = uv - 0.5;
    if (canvasAspect > texAspect) {
      res.y *= texAspect / canvasAspect;
    } else {
      res.x *= canvasAspect / texAspect;
    }
    return res + 0.5;
  }

  vec2 transformUv(vec2 uv, vec3 cam, vec2 mouseOffset) {
    vec2 centered = uv - 0.5;
    centered /= max(cam.z, 1.0);
    centered += cam.xy + mouseOffset;
    return clamp(centered + 0.5, vec2(0.002), vec2(0.998));
  }

  vec4 sampleDirectionalBlur(sampler2D tex, vec2 uv, vec2 dir, float amount) {
    if (amount < 0.001) {
      return texture2D(tex, uv);
    }
    vec4 sum = vec4(0.0);
    sum += texture2D(tex, clamp(uv - dir * amount * 1.5, 0.002, 0.998)) * 0.15;
    sum += texture2D(tex, clamp(uv - dir * amount * 0.75, 0.002, 0.998)) * 0.22;
    sum += texture2D(tex, clamp(uv, 0.002, 0.998)) * 0.26;
    sum += texture2D(tex, clamp(uv + dir * amount * 0.75, 0.002, 0.998)) * 0.22;
    sum += texture2D(tex, clamp(uv + dir * amount * 1.5, 0.002, 0.998)) * 0.15;
    return sum;
  }

  void main() {
    float canvasAspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 baseUv = coverUv(v_uv, canvasAspect, u_texAspect);

    float t = smoothstep(0.0, 1.0, u_mix);
    float easeIn = t * t;
    float easeOut = 1.0 - (1.0 - t) * (1.0 - t);
    float bell = sin(t * 3.14159265);

    vec3 camA = u_camA;
    camA.z += easeIn * u_flow.z;
    camA.x += easeIn * u_flow.x;
    camA.y += easeIn * u_flow.y;

    vec3 camB = u_camB;
    camB.z += (1.0 - easeOut) * u_flow.w;
    camB.x -= (1.0 - easeOut) * u_flow.x * 0.65;
    camB.y -= (1.0 - easeOut) * u_flow.y * 0.65;

    vec2 uvA = transformUv(baseUv, camA, u_mouse * 0.009);
    vec2 uvB = transformUv(baseUv, camB, u_mouse * 0.009);

    vec2 radialA = (v_uv - 0.5) * 0.028 + u_flow.xy * 0.45;
    vec2 radialB = (v_uv - 0.5) * 0.02 + u_flow.xy * 0.35;

    vec4 colA = sampleDirectionalBlur(u_texA, uvA, radialA, bell * 0.65);
    vec4 colB = sampleDirectionalBlur(u_texB, uvB, radialB, bell * 0.45);

    vec4 blended = mix(colA, colB, t);
    float doorwayExposure = 1.0 - bell * 0.08;
    blended.rgb *= doorwayExposure;

    gl_FragColor = vec4(blended.rgb, 1.0);
  }
`;

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function getSceneState(progress) {
  const clamped = Math.max(0, Math.min(1, progress));
  const count = WALKTHROUGH_SCENES.length;

  let activeIdx = count - 1;
  for (let i = 0; i < count; i++) {
    const [start, end] = WALKTHROUGH_SCENES[i].range;
    if (clamped >= start && clamped <= end) {
      activeIdx = i;
      break;
    }
  }

  const sceneA = WALKTHROUGH_SCENES[activeIdx];
  const [startA, endA] = sceneA.range;
  const spanA = Math.max(0.0001, endA - startA);
  const localT = Math.max(0, Math.min(1, (clamped - startA) / spanA));

  const transitionStart = 0.7;
  let nextIdx = activeIdx;
  let mixAmount = 0;

  if (activeIdx < count - 1 && localT > transitionStart) {
    nextIdx = activeIdx + 1;
    mixAmount = (localT - transitionStart) / (1 - transitionStart);
  }

  const sceneB = WALKTHROUGH_SCENES[nextIdx];

  const camA = {
    x: lerp(sceneA.camera.xFrom, sceneA.camera.xTo, localT),
    y: lerp(sceneA.camera.yFrom, sceneA.camera.yTo, localT),
    z: lerp(sceneA.camera.scaleFrom, sceneA.camera.scaleTo, localT),
  };

  const camB = {
    x: sceneB.camera.xFrom,
    y: sceneB.camera.yFrom,
    z: sceneB.camera.scaleFrom,
  };

  const flow = TRANSITION_VECTORS[activeIdx] || {
    flowX: 0,
    flowY: 0,
    zoomA: 0.15,
    zoomB: 0.1,
  };

  return { activeIdx, nextIdx, mixAmount, camA, camB, flow };
}

export default function WalkthroughCanvas({ progressRef }) {
  const canvasRef = useRef(null);
  const layerImgRefs = useRef([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let rafId = null;
    let isDisposed = false;
    const mouse = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const onPointerMove = (e) => {
      const nx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      const ny = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2;
      mouse.targetX = -nx;
      mouse.targetY = -ny;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let gl = null;
    try {
      gl = canvas.getContext('webgl', {
        alpha: false,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch {
      gl = null;
    }

    const images = new Array(WALKTHROUGH_SCENES.length).fill(null);
    const textures = new Array(WALKTHROUGH_SCENES.length).fill(null);
    let glState = null;

    const compileShader = (type, src) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, src);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        return null;
      }
      return shader;
    };

    if (gl) {
      const vs = compileShader(gl.VERTEX_SHADER, VERTEX_SHADER);
      const fs = compileShader(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
      if (vs && fs) {
        const program = gl.createProgram();
        gl.attachShader(program, vs);
        gl.attachShader(program, fs);
        gl.linkProgram(program);

        if (gl.getProgramParameter(program, gl.LINK_STATUS)) {
          gl.useProgram(program);
          const buffer = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
          gl.bufferData(
            gl.ARRAY_BUFFER,
            new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
            gl.STATIC_DRAW
          );
          const posLoc = gl.getAttribLocation(program, 'a_position');
          gl.enableVertexAttribArray(posLoc);
          gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

          glState = {
            program,
            uTexA: gl.getUniformLocation(program, 'u_texA'),
            uTexB: gl.getUniformLocation(program, 'u_texB'),
            uMix: gl.getUniformLocation(program, 'u_mix'),
            uResolution: gl.getUniformLocation(program, 'u_resolution'),
            uTexAspect: gl.getUniformLocation(program, 'u_texAspect'),
            uCamA: gl.getUniformLocation(program, 'u_camA'),
            uCamB: gl.getUniformLocation(program, 'u_camB'),
            uMouse: gl.getUniformLocation(program, 'u_mouse'),
            uFlow: gl.getUniformLocation(program, 'u_flow'),
          };
        }
      }
    }

    const createTextureFromImage = (img) => {
      if (!gl) return null;
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      return tex;
    };

    WALKTHROUGH_SCENES.forEach((scene, index) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (isDisposed) return;
        images[index] = img;
        if (gl && glState) {
          textures[index] = createTextureFromImage(img);
        }
      };
      img.src = scene.image;
    });

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.floor(canvas.clientWidth * dpr);
      const h = Math.floor(canvas.clientHeight * dpr);
      if (w > 0 && h > 0 && (canvas.width !== w || canvas.height !== h)) {
        canvas.width = w;
        canvas.height = h;
      }
    };

    const updateFallbackLayers = (state) => {
      const t = state.mixAmount * state.mixAmount * (3 - 2 * state.mixAmount);
      const bell = Math.sin(t * Math.PI);

      layerImgRefs.current.forEach((el, idx) => {
        if (!el) return;
        if (idx === state.activeIdx) {
          const z = state.camA.z + t * t * state.flow.zoomA;
          const px = -(state.camA.x + mouse.x * 0.008) * 100;
          const py = -(state.camA.y + mouse.y * 0.008) * 100;
          el.style.opacity = '1';
          el.style.zIndex = '1';
          el.style.transform = `translate3d(${px.toFixed(2)}%, ${py.toFixed(2)}%, 0) scale(${z.toFixed(4)})`;
          el.style.filter = bell > 0.05 ? `blur(${(bell * 2.5).toFixed(2)}px)` : 'none';
        } else if (idx === state.nextIdx && state.mixAmount > 0.001) {
          const z = state.camB.z + (1 - (1 - t) * (1 - t)) * state.flow.zoomB;
          const px = -(state.camB.x + mouse.x * 0.008) * 100;
          const py = -(state.camB.y + mouse.y * 0.008) * 100;
          el.style.opacity = `${t.toFixed(3)}`;
          el.style.zIndex = '2';
          el.style.transform = `translate3d(${px.toFixed(2)}%, ${py.toFixed(2)}%, 0) scale(${z.toFixed(4)})`;
          el.style.filter = bell > 0.05 ? `blur(${(bell * 1.8).toFixed(2)}px)` : 'none';
        } else {
          el.style.opacity = '0';
          el.style.zIndex = '0';
        }
      });
    };

    const render = () => {
      if (isDisposed) return;
      resize();

      mouse.x += (mouse.targetX - mouse.x) * 0.06;
      mouse.y += (mouse.targetY - mouse.y) * 0.06;

      const state = getSceneState(progressRef.current);
      updateFallbackLayers(state);

      if (gl && glState && canvas.width > 0 && canvas.height > 0) {
        const texA = textures[state.activeIdx] || textures.find(Boolean);
        const texB = textures[state.nextIdx] || texA;
        const imgA = images[state.activeIdx] || images.find(Boolean);

        if (texA && texB && imgA) {
          canvas.style.opacity = '1';
          gl.viewport(0, 0, canvas.width, canvas.height);
          gl.useProgram(glState.program);

          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, texA);
          gl.uniform1i(glState.uTexA, 0);

          gl.activeTexture(gl.TEXTURE1);
          gl.bindTexture(gl.TEXTURE_2D, texB);
          gl.uniform1i(glState.uTexB, 1);

          const texAspect = imgA.width / Math.max(imgA.height, 1);
          gl.uniform1f(glState.uMix, state.mixAmount);
          gl.uniform2f(glState.uResolution, canvas.width, canvas.height);
          gl.uniform1f(glState.uTexAspect, texAspect);
          gl.uniform3f(glState.uCamA, state.camA.x, state.camA.y, state.camA.z);
          gl.uniform3f(glState.uCamB, state.camB.x, state.camB.y, state.camB.z);
          gl.uniform2f(glState.uMouse, mouse.x, mouse.y);
          gl.uniform4f(
            glState.uFlow,
            state.flow.flowX,
            state.flow.flowY,
            state.flow.zoomA,
            state.flow.zoomB
          );

          gl.drawArrays(gl.TRIANGLES, 0, 6);
        } else {
          canvas.style.opacity = '0';
        }
      } else {
        canvas.style.opacity = '0';
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      isDisposed = true;
      window.removeEventListener('pointermove', onPointerMove);
      if (rafId) cancelAnimationFrame(rafId);
      if (gl) {
        textures.forEach((tex) => {
          if (tex) gl.deleteTexture(tex);
        });
      }
    };
  }, [progressRef]);

  return (
    <div className="walkthrough-layers" aria-hidden="true">
      {WALKTHROUGH_SCENES.map((scene, idx) => (
        <img
          key={scene.id}
          ref={(el) => {
            layerImgRefs.current[idx] = el;
          }}
          src={scene.image}
          alt=""
          className="walkthrough-layer-img"
          style={{ opacity: idx === 0 ? 1 : 0 }}
          loading="eager"
          decoding="async"
        />
      ))}
      <canvas
        ref={canvasRef}
        className="walkthrough-canvas"
        style={{ opacity: 0, zIndex: 3 }}
      />
    </div>
  );
}
