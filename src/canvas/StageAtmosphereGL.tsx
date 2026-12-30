import { useEffect, useRef } from 'react'

export interface WorldTimelineState {
  progress: number
  seg: number
  transT: number
  mouseX: number
  mouseY: number
  activeStage: number
}

interface StageAtmosphereGLProps {
  timelineRef: React.MutableRefObject<WorldTimelineState>
}

const VS = /* glsl */ `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`

/**
 * Pure WebGL GLSL Cinematic Cinema Backdrops (ZERO random floating dot particles!):
 * - Stage 1 (Portfolio Video): Ultra-luxury Lusion/Apple liquid iridescent silk-chrome ribbons,
 *   volumetric studio spotlight shafts, warm molten gold-to-electric-sapphire prismatic caustics
 * - Stage 3 (Mula Anime Video): Kept UNCHANGED per user request — iconic emerald fluted-glass +
 *   nocturnal midnight-indigo aurora curtains
 */
const BG_FS = /* glsl */ `
  precision highp float;
  varying vec2 v_uv;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform float u_progress;

  float hash21(vec2 p) {
    p = fract(p * vec2(234.34, 435.345));
    p += dot(p, p + 34.23);
    return fract(p.x * p.y);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash21(i), hash21(i + vec2(1.0, 0.0)), u.x),
      mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 m = mat2(0.80, -0.60, 0.60, 0.80);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = m * p * 2.03 + vec2(7.3, 4.1);
      a *= 0.5;
    }
    return v;
  }

  vec3 renderPortfolioBackdrop(vec2 uv, float aspect, float t) {
    // Deep nocturnal architectural sapphire-obsidian studio
    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);
    vec2 mp = p;

    vec3 zenith = vec3(0.028, 0.036, 0.068);
    vec3 abyss  = vec3(0.055, 0.034, 0.064);
    vec3 col = mix(abyss, zenith, smoothstep(-0.55, 0.55, p.y));

    // Whisper-delicate architectural light-grid shimmering softly in the deep margins
    vec2 gridUv = uv * vec2(28.0, 16.0);
    float gx = smoothstep(0.975, 0.998, abs(sin(gridUv.x * 3.14159)));
    float gy = smoothstep(0.975, 0.998, abs(sin(gridUv.y * 3.14159)));
    float edgeDist = smoothstep(0.32, 0.92, length(p * vec2(0.85, 1.15)));
    col += vec3(0.24, 0.36, 0.58) * max(gx, gy) * edgeDist * 0.055;

    // Multi-layered domain-warped liquid iridescent silk-chrome folds sweeping gracefully behind the screen
    float q1 = fbm(mp * 1.45 + vec2(t * 0.10, -t * 0.06));
    float q2 = fbm(mp * 2.25 + vec2(q1 * 1.6 - t * 0.08, -q1 * 1.3 + t * 0.05));
    float q3 = fbm(mp * 3.60 + vec2(q2 * 1.4, q1 * 1.2 - t * 0.12));

    // Crisp flowing luminous caustic ridges (molten gold, pearl cyan, royal violet, liquid amber)
    float ridgeA = exp(-pow(abs(sin(mp.y * 3.4 + mp.x * 1.4 + q2 * 4.4 - t * 0.38)), 1.6) * 4.6);
    float ridgeB = exp(-pow(abs(cos(mp.x * 2.6 - mp.y * 2.2 + q1 * 4.0 + t * 0.30)), 1.8) * 5.0);
    float specular = pow(clamp(ridgeA * 0.68 + ridgeB * 0.58, 0.0, 1.0), 2.0) * (0.58 + 0.42 * q3);

    vec3 moltenGold = vec3(1.00, 0.72, 0.34);
    vec3 prismCyan  = vec3(0.28, 0.88, 1.00);
    vec3 royalIris  = vec3(0.58, 0.38, 0.98);
    vec3 warmCoral  = vec3(0.98, 0.44, 0.54);

    vec3 silkColA = mix(moltenGold, warmCoral, smoothstep(-0.7, 0.7, mp.x + q1 * 0.5));
    vec3 silkColB = mix(prismCyan, royalIris, smoothstep(-0.6, 0.6, mp.y - q2 * 0.4));

    col += silkColA * ridgeA * 0.46;
    col += silkColB * ridgeB * 0.42;
    col += vec3(1.0, 0.96, 0.90) * specular * 0.38;

    // Dramatic diagonal volumetric studio light shafts fanning from behind the glowing video frame
    float ang = atan(mp.y, mp.x);
    float beamNoise = noise(vec2(ang * 5.5 + t * 0.08, length(mp) * 1.6));
    float shafts = smoothstep(0.42, 0.90, beamNoise) * exp(-length(mp) * 1.25) * 0.28;
    col += mix(moltenGold, prismCyan, 0.5 + 0.5 * sin(ang * 2.0 + t * 0.25)) * shafts;

    // Warm luminous studio rim glow framing the video stage from behind
    float screenHalo = exp(-dot(mp * vec2(0.80, 1.08), mp * vec2(0.80, 1.08)) * 1.85);
    col += mix(moltenGold, vec3(0.95, 0.80, 1.0), 0.35) * screenHalo * 0.26;

    // Clean subtle 35mm cinema grain
    col += (hash21(gl_FragCoord.xy + fract(t * 0.29) * 71.0) - 0.5) * 0.020;
    return clamp(col, 0.0, 1.0);
  }

  // Stage 3 (Mula Anime Video): Kept UNCHANGED per user request!
  vec3 renderAnimeBackdrop(vec2 uv, float aspect, float t) {
    vec3 deepTeal = vec3(0.025, 0.082, 0.092);
    vec3 midnight = vec3(0.048, 0.045, 0.118);
    vec3 col = mix(deepTeal, midnight, smoothstep(0.0, 1.0, uv.y * 0.65 + (1.0 - uv.x) * 0.35));

    vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

    float flutes = 0.5 + 0.5 * sin(uv.x * 110.0 + sin(uv.y * 3.0 + t * 0.4) * 1.4);
    float fluteMask = smoothstep(0.18, 0.92, abs(uv.x - 0.5) * 1.9);
    col += vec3(0.06, 0.42, 0.34) * flutes * fluteMask * 0.22;

    float f1 = fbm(p * 1.7 + vec2(-t * 0.09, t * 0.06));
    float f2 = fbm(p * 2.8 + vec2(f1 * 1.5, -t * 0.07));

    float auroraY = sin(p.x * 2.1 - t * 0.36 + f1 * 2.6) * 0.34;
    float aurora = exp(-pow((p.y - auroraY) * 3.4, 2.0)) * (0.5 + 0.5 * f2);

    vec3 emeraldGlow = vec3(0.14, 0.88, 0.66);
    vec3 cyanGlow = vec3(0.24, 0.72, 0.98);
    vec3 rosePrism = vec3(0.86, 0.34, 0.62);

    col += mix(emeraldGlow, cyanGlow, smoothstep(-0.6, 0.6, p.x)) * aurora * 0.34;
    col += rosePrism * exp(-length(p - vec2(0.55, -0.22)) * 2.1) * (0.24 + 0.14 * sin(t * 0.6));
    col += emeraldGlow * exp(-length(p - vec2(-0.58, 0.22)) * 2.0) * (0.26 + 0.12 * cos(t * 0.5));

    float centerGlow = exp(-dot(p * vec2(0.85, 1.1), p * vec2(0.85, 1.1)) * 2.1);
    col += vec3(0.18, 0.82, 0.72) * centerGlow * 0.18;

    col += (hash21(gl_FragCoord.xy + fract(t * 0.31) * 59.0) - 0.5) * 0.024;
    return clamp(col, 0.0, 1.0);
  }

  void main() {
    vec2 uv = v_uv;
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);

    // Branch cleanly so each video stage ONLY evaluates its own shader (2x faster GPU!)
    float animeBlend = smoothstep(1.85, 2.65, u_progress);
    vec3 finalCol;
    if (animeBlend <= 0.001) {
      finalCol = renderPortfolioBackdrop(uv, aspect, u_time);
    } else if (animeBlend >= 0.999) {
      finalCol = renderAnimeBackdrop(uv, aspect, u_time);
    } else {
      vec3 portCol = renderPortfolioBackdrop(uv, aspect, u_time);
      vec3 animCol = renderAnimeBackdrop(uv, aspect, u_time);
      finalCol = mix(portCol, animCol, animeBlend);
    }

    gl_FragColor = vec4(finalCol, 1.0);
  }
`

function compile(gl: WebGLRenderingContext, type: number, src: string): WebGLShader | null {
  const s = gl.createShader(type)
  if (!s) return null
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.error('Stage shader error:', gl.getShaderInfoLog(s))
    gl.deleteShader(s)
    return null
  }
  return s
}

export function StageAtmosphereGL({ timelineRef }: StageAtmosphereGLProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      powerPreference: 'high-performance'
    })
    if (!gl) return

    const vs = compile(gl, gl.VERTEX_SHADER, VS)
    const fs = compile(gl, gl.FRAGMENT_SHADER, BG_FS)
    if (!vs || !fs) return

    const prog = gl.createProgram()
    if (!prog) return
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    )
    const loc = gl.getAttribLocation(prog, 'a_position')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const uRes = gl.getUniformLocation(prog, 'u_resolution')
    const uTime = gl.getUniformLocation(prog, 'u_time')
    const uProgress = gl.getUniformLocation(prog, 'u_progress')

    const resize = () => {
      // Smooth silk & aurora shaders upscale cleanly from ~0.62x resolution (capped at 1080px wide),
      // cutting GPU fragment fillrate by ~3.5x so video playback + cursor stay locked 120fps!
      const scale = Math.min(0.62, 1080 / Math.max(window.innerWidth, 1))
      canvas.width = Math.max(320, Math.floor(window.innerWidth * scale))
      canvas.height = Math.max(180, Math.floor(window.innerHeight * scale))
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    resize()
    window.addEventListener('resize', resize)

    let raf = 0
    const start = performance.now()
    const draw = (now: number) => {
      const tl = timelineRef.current
      const onVideoStage =
        (tl.progress > 0.52 && tl.progress < 2.02) || (tl.progress > 2.52 && tl.progress < 4.02)
      if (onVideoStage) {
        gl.uniform2f(uRes, canvas.width, canvas.height)
        gl.uniform1f(uTime, (now - start) / 1000)
        gl.uniform1f(uProgress, tl.progress)
        gl.drawArrays(gl.TRIANGLES, 0, 6)
      }
      raf = requestAnimationFrame(draw)
    }
    raf = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      gl.deleteBuffer(buf)
      gl.deleteProgram(prog)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [timelineRef])

  return <canvas ref={canvasRef} className="stage-bg-gl" aria-hidden="true" />
}
