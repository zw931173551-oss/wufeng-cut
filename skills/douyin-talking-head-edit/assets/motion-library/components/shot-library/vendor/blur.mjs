// src/motion-blur-compositor.ts
import { Internals } from "remotion";
var webGpuShader = `
@group(0) @binding(0) var source: texture_2d<f32>;
@group(0) @binding(1) var<uniform> weight: f32;

@vertex fn vertex(@builtin(vertex_index) index: u32) -> @builtin(position) vec4f {
	let positions = array<vec2f, 3>(vec2f(-1, -1), vec2f(3, -1), vec2f(-1, 3));
	return vec4f(positions[index], 0, 1);
}

@fragment fn accumulate(@builtin(position) position: vec4f) -> @location(0) vec4f {
	return textureLoad(source, vec2i(position.xy), 0) * weight;
}

@fragment fn resolve(@builtin(position) position: vec4f) -> @location(0) vec4f {
	return textureLoad(source, vec2i(position.xy), 0);
}
`;
var webGlVertexShader = `#version 300 es
void main() {
	vec2 positions[3] = vec2[3](vec2(-1, -1), vec2(3, -1), vec2(-1, 3));
	gl_Position = vec4(positions[gl_VertexID], 0, 1);
}
`;
var webGlFragmentShader = `#version 300 es
precision highp float;
uniform sampler2D source;
uniform float weight;
out vec4 color;
void main() {
	color = texelFetch(source, ivec2(gl_FragCoord.xy), 0) * weight;
}
`;
var sharedWebGl = null;
var deviceLossListeners = new WeakMap;
var lostDevices = new WeakSet;
var webGpuPipelines = new WeakMap;
var getMotionBlurGpuDevice = async () => {
  const device = await Internals.getGpuDevice();
  if (!device || lostDevices.has(device))
    return null;
  if (!deviceLossListeners.has(device)) {
    const listeners = new Set;
    deviceLossListeners.set(device, listeners);
    device.lost.then(() => {
      lostDevices.add(device);
      for (const callback of listeners)
        callback();
      listeners.clear();
    });
  }
  return device;
};
var createWebGlCompositor = (width, height, requestPaint) => {
  if (sharedWebGl === null || sharedWebGl.gl.isContextLost()) {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      premultipliedAlpha: true,
      preserveDrawingBuffer: true,
      antialias: false,
      depth: false,
      stencil: false
    });
    if (!gl) {
      throw Internals.createWebGL2ContextError("motion blur accumulation");
    }
    try {
      if (!gl.getExtension("EXT_color_buffer_float")) {
        throw new Error("Motion blur requires WebGL floating-point render targets");
      }
      const program = gl.createProgram();
      if (!program) {
        throw new Error("Failed to create the motion blur WebGL program");
      }
      for (const [type, code] of [
        [gl.VERTEX_SHADER, webGlVertexShader],
        [gl.FRAGMENT_SHADER, webGlFragmentShader]
      ]) {
        const shader = gl.createShader(type);
        if (!shader) {
          throw new Error("Failed to create a motion blur WebGL shader");
        }
        gl.shaderSource(shader, code);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          const message = gl.getShaderInfoLog(shader);
          gl.deleteShader(shader);
          throw new Error(`Failed to compile motion blur shader: ${message}`);
        }
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(`Failed to link motion blur shaders: ${gl.getProgramInfoLog(program)}`);
      }
      const sourceTexture = gl.createTexture();
      const accumulationTexture = gl.createTexture();
      const framebuffer = gl.createFramebuffer();
      const weight = gl.getUniformLocation(program, "weight");
      if (!sourceTexture || !accumulationTexture || !framebuffer || !weight) {
        throw new Error("Failed to allocate motion blur WebGL resources");
      }
      for (const texture of [sourceTexture, accumulationTexture]) {
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      }
      gl.useProgram(program);
      gl.uniform1i(gl.getUniformLocation(program, "source"), 0);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.disable(gl.DITHER);
      sharedWebGl = {
        canvas,
        gl,
        program,
        sourceTexture,
        accumulationTexture,
        framebuffer,
        weight,
        requestPaint: new Set,
        users: 0,
        width: 0,
        height: 0
      };
      const createdState = sharedWebGl;
      canvas.addEventListener("webglcontextlost", (event) => {
        event.preventDefault();
        for (const repaint of createdState.requestPaint)
          repaint();
      });
    } catch (error) {
      setTimeout(() => gl.getExtension("WEBGL_lose_context")?.loseContext(), 0);
      throw error;
    }
  }
  const state = sharedWebGl;
  state.users++;
  state.requestPaint.add(requestPaint);
  let disposed = false;
  return {
    backend: "webgl2",
    isLost: () => state.gl.isContextLost(),
    addSample: (source, index, weight) => {
      const { gl, canvas, sourceTexture, accumulationTexture, framebuffer } = state;
      if (index === 0) {
        if (state.width !== width || state.height !== height) {
          canvas.width = width;
          canvas.height = height;
          gl.bindTexture(gl.TEXTURE_2D, sourceTexture);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
          gl.bindTexture(gl.TEXTURE_2D, accumulationTexture);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, width, height, 0, gl.RGBA, gl.HALF_FLOAT, null);
          gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, accumulationTexture, 0);
          if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
            throw new Error("Motion blur WebGL framebuffer is incomplete");
          }
          state.width = width;
          state.height = height;
        }
        gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
        gl.viewport(0, 0, width, height);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE);
        gl.uniform1f(state.weight, weight);
      }
      gl.bindTexture(gl.TEXTURE_2D, sourceTexture);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    finish: () => {
      const { gl } = state;
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.disable(gl.BLEND);
      gl.uniform1f(state.weight, 1);
      gl.bindTexture(gl.TEXTURE_2D, state.accumulationTexture);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return state.canvas;
    },
    dispose: () => {
      if (disposed)
        return;
      disposed = true;
      state.requestPaint.delete(requestPaint);
      state.users--;
      if (state.users !== 0)
        return;
      const { gl, canvas } = state;
      if (sharedWebGl === state)
        sharedWebGl = null;
      canvas.width = 0;
      canvas.height = 0;
      setTimeout(() => gl.getExtension("WEBGL_lose_context")?.loseContext(), 0);
    }
  };
};
var createMotionBlurCompositor = ({
  width,
  height,
  device,
  requestPaint
}) => {
  if (!device || lostDevices.has(device) || width > device.limits.maxTextureDimension2D || height > device.limits.maxTextureDimension2D) {
    return createWebGlCompositor(width, height, requestPaint);
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("webgpu");
  if (!context)
    return createWebGlCompositor(width, height, requestPaint);
  const sourceTexture = device.createTexture({
    size: [width, height],
    format: "rgba8unorm",
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT
  });
  const accumulationTexture = device.createTexture({
    size: [width, height],
    format: "rgba16float",
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.RENDER_ATTACHMENT
  });
  const weight = device.createBuffer({
    size: 16,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
  });
  const format = navigator.gpu.getPreferredCanvasFormat();
  context.configure({
    device,
    format,
    alphaMode: "premultiplied"
  });
  let pipelines = webGpuPipelines.get(device);
  if (!pipelines) {
    const module = device.createShaderModule({ code: webGpuShader });
    const accumulation = device.createRenderPipeline({
      layout: "auto",
      vertex: { module, entryPoint: "vertex" },
      fragment: {
        module,
        entryPoint: "accumulate",
        targets: [
          {
            format: "rgba16float",
            blend: {
              color: { srcFactor: "one", dstFactor: "one", operation: "add" },
              alpha: { srcFactor: "one", dstFactor: "one", operation: "add" }
            }
          }
        ]
      }
    });
    const output = device.createRenderPipeline({
      layout: "auto",
      vertex: { module, entryPoint: "vertex" },
      fragment: { module, entryPoint: "resolve", targets: [{ format }] }
    });
    pipelines = { accumulation, output };
    webGpuPipelines.set(device, pipelines);
  }
  const { accumulation: accumulationPipeline, output: outputPipeline } = pipelines;
  const sourceGroup = device.createBindGroup({
    layout: accumulationPipeline.getBindGroupLayout(0),
    entries: [
      { binding: 0, resource: sourceTexture.createView() },
      { binding: 1, resource: { buffer: weight } }
    ]
  });
  const outputGroup = device.createBindGroup({
    layout: outputPipeline.getBindGroupLayout(0),
    entries: [{ binding: 0, resource: accumulationTexture.createView() }]
  });
  let lost = false;
  let disposed = false;
  const listeners = deviceLossListeners.get(device);
  const onDeviceLost = () => {
    lost = true;
    requestPaint();
  };
  listeners.add(onDeviceLost);
  return {
    backend: "webgpu",
    isLost: () => lost,
    addSample: (source, index, sampleWeight) => {
      if (index === 0) {
        device.queue.writeBuffer(weight, 0, new Float32Array([sampleWeight]));
      }
      device.queue.copyExternalImageToTexture({ source }, { texture: sourceTexture, premultipliedAlpha: true }, [width, height]);
      const encoder = device.createCommandEncoder();
      const pass = encoder.beginRenderPass({
        colorAttachments: [
          {
            view: accumulationTexture.createView(),
            clearValue: { r: 0, g: 0, b: 0, a: 0 },
            loadOp: index === 0 ? "clear" : "load",
            storeOp: "store"
          }
        ]
      });
      pass.setPipeline(accumulationPipeline);
      pass.setBindGroup(0, sourceGroup);
      pass.draw(3);
      pass.end();
      device.queue.submit([encoder.finish()]);
    },
    finish: () => {
      const encoder = device.createCommandEncoder();
      const pass = encoder.beginRenderPass({
        colorAttachments: [
          {
            view: context.getCurrentTexture().createView(),
            clearValue: { r: 0, g: 0, b: 0, a: 0 },
            loadOp: "clear",
            storeOp: "store"
          }
        ]
      });
      pass.setPipeline(outputPipeline);
      pass.setBindGroup(0, outputGroup);
      pass.draw(3);
      pass.end();
      device.queue.submit([encoder.finish()]);
      return canvas;
    },
    dispose: () => {
      if (disposed)
        return;
      disposed = true;
      listeners.delete(onDeviceLost);
      sourceTexture.destroy();
      accumulationTexture.destroy();
      weight.destroy();
      context.unconfigure();
      canvas.width = 0;
      canvas.height = 0;
    }
  };
};

// src/CameraMotionBlur.tsx
import { AbsoluteFill, Freeze, useCurrentFrame } from "remotion";

// src/motion-blur-context.tsx
import { useContext, useLayoutEffect, useMemo, useState } from "react";
import { Internals as Internals2 } from "remotion";
import { jsx } from "react/jsx-runtime";
var useMotionBlurRegistry = (componentName) => {
  const parent = useContext(Internals2.MotionBlurContext);
  const [registry] = useState(() => ({
    canvases: new Map,
    nestedScopes: new Map
  }));
  const [nested, setNested] = useState(null);
  useLayoutEffect(() => {
    if (parent === null)
      return;
    const scopes = parent.registry.nestedScopes.get(componentName) ?? [];
    parent.registry.nestedScopes.set(componentName, scopes);
    let scope = scopes.find((candidate) => !candidate.registrations.has(parent.sampleIndex));
    if (!scope) {
      scope = {
        registrations: new Set,
        registry: { canvases: new Map, nestedScopes: new Map }
      };
      scopes.push(scope);
    }
    scope.registrations.add(parent.sampleIndex);
    setNested({ parent, registry: scope.registry });
    const current = scope;
    return () => {
      current.registrations.delete(parent.sampleIndex);
      if (current.registrations.size === 0) {
        scopes.splice(scopes.indexOf(current), 1);
        if (scopes.length === 0) {
          parent.registry.nestedScopes.delete(componentName);
        }
      }
    };
  }, [componentName, parent]);
  return parent === null ? registry : nested?.parent === parent ? nested.registry : null;
};
var MotionBlurSampleProvider = ({ children, sampleIndex, registry }) => {
  const parent = useContext(Internals2.MotionBlurContext);
  const parentIndex = parent?.sampleIndex ?? "";
  const parentIsPrimary = parent?.isPrimarySample ?? true;
  const value = useMemo(() => ({
    sampleIndex: `${parentIndex}/${sampleIndex}`,
    isPrimarySample: parentIsPrimary && sampleIndex === 0,
    registry
  }), [parentIndex, parentIsPrimary, sampleIndex, registry]);
  return /* @__PURE__ */ jsx(Internals2.DisableSequenceRegistrationProvider, {
    disabled: !value.isPrimarySample,
    children: /* @__PURE__ */ jsx(Internals2.MotionBlurContext.Provider, {
      value,
      children
    })
  });
};

// src/CameraMotionBlur.tsx
import { jsx as jsx2, jsxs } from "react/jsx-runtime";
var getNumberOfSamples = ({
  shutterFraction,
  samples,
  currentFrame
}) => {
  const maxOffset = shutterFraction * samples;
  if (maxOffset === 0) {
    return 1;
  }
  const maxTimeReverse = currentFrame - maxOffset;
  const factor = Math.min(1, Math.max(0, maxTimeReverse / maxOffset + 1));
  return Math.max(1, Math.round(Math.min(factor * samples, samples)));
};
var CameraMotionBlur = ({
  children,
  shutterAngle = 180,
  samples = 10
}) => {
  const currentFrame = useCurrentFrame();
  const registry = useMotionBlurRegistry("CameraMotionBlur");
  if (typeof samples !== "number" || Number.isNaN(samples) || !Number.isFinite(samples)) {
    throw new TypeError(`"samples" must be a number, but got ${JSON.stringify(samples)}`);
  }
  if (samples % 1 !== 0) {
    throw new TypeError(`"samples" must be an integer, but got ${JSON.stringify(samples)}`);
  }
  if (samples < 0) {
    throw new TypeError(`"samples" must be non-negative, but got ${JSON.stringify(samples)}`);
  }
  if (typeof shutterAngle !== "number" || Number.isNaN(shutterAngle) || !Number.isFinite(shutterAngle)) {
    throw new TypeError(`"shutterAngle" must be a number, but got ${JSON.stringify(shutterAngle)}`);
  }
  if (shutterAngle < 0 || shutterAngle > 360) {
    throw new TypeError(`"shutterAngle" must be between 0 and 360, but got ${JSON.stringify(shutterAngle)}`);
  }
  const shutterFraction = shutterAngle / 360;
  const actualSamples = getNumberOfSamples({
    currentFrame,
    samples,
    shutterFraction
  });
  if (registry === null)
    return null;
  return /* @__PURE__ */ jsxs(AbsoluteFill, {
    style: { isolation: "isolate" },
    children: [
      /* @__PURE__ */ jsx2(AbsoluteFill, {
        style: { opacity: actualSamples > 1 ? 0 : 1 },
        children: /* @__PURE__ */ jsx2(MotionBlurSampleProvider, {
          sampleIndex: 0,
          registry,
          children
        })
      }),
      new Array(actualSamples > 1 ? actualSamples : 0).fill(true).map((_, i) => {
        const sampleFrameOffset = shutterFraction * ((i + 1) / actualSamples);
        return /* @__PURE__ */ jsx2(AbsoluteFill, {
          style: {
            mixBlendMode: "plus-lighter",
            filter: `opacity(${1 / actualSamples})`
          },
          children: /* @__PURE__ */ jsx2(Freeze, {
            frame: currentFrame - sampleFrameOffset + 1,
            children: /* @__PURE__ */ jsx2(MotionBlurSampleProvider, {
              sampleIndex: i + 1,
              registry,
              children
            })
          })
        }, `frame-${i.toString()}`);
      })
    ]
  });
};
// src/HtmlInCanvasMotionBlur.tsx
import { useCallback, useContext as useContext2, useRef } from "react";
import {
  Freeze as Freeze2,
  HtmlInCanvas,
  Interactive,
  Internals as Internals3,
  useCurrentFrame as useCurrentFrame2,
  useRemotionEnvironment,
  useVideoConfig
} from "remotion";
import { jsx as jsx3 } from "react/jsx-runtime";
var htmlInCanvasMotionBlurSchema = {
  ...Interactive.baseSchema,
  ...Interactive.transformSchema,
  shutterAngle: {
    type: "number",
    min: 0,
    max: 360,
    step: 1,
    default: 180,
    description: "Shutter angle",
    hiddenFromList: false
  },
  samples: {
    type: "number",
    min: 1,
    max: 64,
    step: 1,
    integer: true,
    default: 8,
    description: "Samples",
    hiddenFromList: false,
    keyframable: false
  },
  disabled: {
    type: "boolean",
    default: false,
    description: "Disabled"
  },
  disabledInPreview: {
    type: "boolean",
    default: false,
    description: "Disabled in preview",
    keyframable: false
  }
};
var MotionBlurSample = ({
  children,
  width,
  height,
  index,
  count,
  shutterInFrames,
  firstFrame,
  lastFrame,
  registry
}) => {
  const frame = useCurrentFrame2();
  const isRepresentativeSample = index === 0;
  const sampleFrame = isRepresentativeSample ? frame : Math.max(firstFrame, Math.min(lastFrame, frame + ((index - 0.5) / count - 0.5) * shutterInFrames));
  return /* @__PURE__ */ jsx3("div", {
    "aria-hidden": !isRepresentativeSample,
    ...index === 0 ? {} : { drawable: "" },
    style: {
      position: "absolute",
      inset: 0,
      width,
      height,
      isolation: "isolate",
      visibility: "visible",
      pointerEvents: isRepresentativeSample ? "auto" : "none"
    },
    children: /* @__PURE__ */ jsx3(Freeze2, {
      frame: sampleFrame,
      active: !isRepresentativeSample,
      children: /* @__PURE__ */ jsx3(MotionBlurSampleProvider, {
        sampleIndex: index,
        registry,
        children
      })
    })
  });
};
var HtmlInCanvasMotionBlurInner = ({
  children,
  width,
  height,
  shutterAngle = 180,
  samples = 8,
  disabled = false,
  disabledInPreview = false,
  from,
  durationInFrames,
  trimBefore,
  playbackRate,
  loop,
  freeze,
  hidden,
  name,
  premountFor,
  postmountFor,
  showInTimeline,
  style,
  styleWhilePremounted,
  styleWhilePostmounted,
  controls
}) => {
  const { durationInFrames: compositionDurationInFrames } = useVideoConfig();
  const parentTrimBefore = useContext2(Internals3.SequenceContext)?.trimBefore ?? 0;
  const { isRendering } = useRemotionEnvironment();
  const videoEnabled = Internals3.useVideoEnabled();
  const preferredBackend = useContext2(Internals3.PreferredEffectBackendContext);
  const registry = useMotionBlurRegistry("HtmlInCanvasMotionBlur");
  const gpuDeviceRef = useRef(null);
  const compositorRef = useRef(null);
  if (!Number.isInteger(samples) || samples < 1 || samples > 64) {
    throw new TypeError(`"samples" must be an integer between 1 and 64, but got ${String(samples)}`);
  }
  if (typeof shutterAngle !== "number" || !Number.isFinite(shutterAngle) || shutterAngle < 0 || shutterAngle > 360) {
    throw new TypeError(`"shutterAngle" must be between 0 and 360, but got ${String(shutterAngle)}`);
  }
  const actualSamples = disabled || disabledInPreview && !isRendering || shutterAngle === 0 || !videoEnabled ? 1 : samples;
  const renderedSampleCount = actualSamples === 1 ? 1 : actualSamples + 1;
  const shutterInFrames = shutterAngle / 360 * (playbackRate ?? 1);
  const firstFrame = trimBefore ?? 0;
  const visibleDuration = Math.max(0, Math.min(Internals3.resolveSequenceDuration({
    durationInFrames,
    playbackRate,
    loop
  }), compositionDurationInFrames + parentTrimBefore - (from ?? 0)));
  const lastFrame = firstFrame + Math.max(0, visibleDuration - 1) * (playbackRate ?? 1);
  const onInit = useCallback(async () => {
    gpuDeviceRef.current = await getMotionBlurGpuDevice();
    return () => {
      gpuDeviceRef.current = null;
      compositorRef.current?.compositor.dispose();
      compositorRef.current = null;
    };
  }, []);
  const onPaint = useCallback(({ canvas, element, elementImage }) => {
    const context = canvas.getContext("2d");
    if (!context) {
      throw new Error("Failed to acquire 2D context for motion blur");
    }
    const layoutCanvas = element.parentElement;
    if (!(layoutCanvas instanceof HTMLCanvasElement)) {
      throw new Error("Failed to find the HTML-in-canvas layout canvas");
    }
    const captureElements = Array.from(layoutCanvas.children);
    if (captureElements.length !== renderedSampleCount || captureElements[0] !== element) {
      throw new Error("Motion blur samples are not ready to paint");
    }
    if (actualSamples === 1) {
      compositorRef.current?.compositor.dispose();
      compositorRef.current = null;
      context.reset();
      context.drawElementImage(elementImage, 0, 0);
      return;
    }
    const preferWebGl = (preferredBackend ?? window.remotion_preferredEffectBackend) === "webgl2" || Boolean(window.remotion_disableWebGpuEffects);
    if (compositorRef.current?.compositor.isLost()) {
      if (compositorRef.current.compositor.backend === "webgpu") {
        gpuDeviceRef.current = null;
      }
      compositorRef.current.compositor.dispose();
      compositorRef.current = null;
    }
    if (compositorRef.current === null || compositorRef.current.width !== canvas.width || compositorRef.current.height !== canvas.height || compositorRef.current.preferWebGl !== preferWebGl) {
      compositorRef.current?.compositor.dispose();
      compositorRef.current = null;
      const createdCompositor = createMotionBlurCompositor({
        width: canvas.width,
        height: canvas.height,
        device: preferWebGl ? null : gpuDeviceRef.current,
        requestPaint: () => layoutCanvas.requestPaint?.()
      });
      compositorRef.current = {
        compositor: createdCompositor,
        width: canvas.width,
        height: canvas.height,
        preferWebGl
      };
    }
    const { compositor } = compositorRef.current;
    const sampleWeight = 1 / actualSamples;
    for (const [index, sampleElement] of captureElements.slice(1).entries()) {
      const image = layoutCanvas.captureElementImage(sampleElement);
      try {
        context.reset();
        context.drawElementImage(image, 0, 0);
        compositor.addSample(canvas, index, sampleWeight);
      } finally {
        image.close();
      }
    }
    context.reset();
    context.drawImage(compositor.finish(), 0, 0);
  }, [actualSamples, preferredBackend, renderedSampleCount]);
  const passThrough = Internals3.useHtmlInCanvasUnsupportedMessage() !== null;
  if (registry === null)
    return null;
  const sampleElements = Array.from({ length: passThrough ? 0 : renderedSampleCount }, (_, index) => {
    return /* @__PURE__ */ jsx3(MotionBlurSample, {
      width,
      height,
      index,
      count: actualSamples,
      shutterInFrames,
      firstFrame,
      lastFrame,
      registry,
      children
    }, index);
  });
  return /* @__PURE__ */ jsx3(HtmlInCanvas, {
    width,
    height,
    from,
    durationInFrames,
    trimBefore,
    playbackRate,
    loop,
    freeze,
    hidden,
    name: name ?? "<HtmlInCanvasMotionBlur>",
    premountFor,
    postmountFor,
    showInTimeline,
    style,
    styleWhilePremounted,
    styleWhilePostmounted,
    ...{ controls },
    onPaint,
    onInit,
    _remotionInternalCanvasSiblings: sampleElements.slice(1),
    _remotionInternalFallbackLabel: "Motion blur is not visible",
    children: passThrough ? children : sampleElements[0]
  });
};
var HtmlInCanvasMotionBlur = Interactive.withSchema({
  Component: HtmlInCanvasMotionBlurInner,
  componentName: "<HtmlInCanvasMotionBlur>",
  componentIdentity: "dev.remotion.motionBlur.HtmlInCanvasMotionBlur",
  schema: htmlInCanvasMotionBlurSchema,
  supportsEffects: false
});
HtmlInCanvasMotionBlur.displayName = "HtmlInCanvasMotionBlur";
// src/Trail.tsx
import { AbsoluteFill as AbsoluteFill2, Freeze as Freeze3, useCurrentFrame as useCurrentFrame3 } from "remotion";
import { jsx as jsx4, jsxs as jsxs2 } from "react/jsx-runtime";
var Trail = ({
  children,
  layers,
  lagInFrames,
  trailOpacity
}) => {
  const frame = useCurrentFrame3();
  const registry = useMotionBlurRegistry("Trail");
  if (typeof layers !== "number" || Number.isNaN(layers) || !Number.isFinite(layers)) {
    throw new TypeError(`"layers" must be a number, but got ${JSON.stringify(layers)}`);
  }
  if (layers % 1 !== 0) {
    throw new TypeError(`"layers" must be an integer, but got ${JSON.stringify(layers)}`);
  }
  if (layers < 0) {
    throw new TypeError(`"layers" must be non-negative, but got ${JSON.stringify(layers)}`);
  }
  if (typeof trailOpacity !== "number" || Number.isNaN(trailOpacity) || !Number.isFinite(trailOpacity)) {
    throw new TypeError(`"trailOpacity" must be a number, but got ${JSON.stringify(trailOpacity)}`);
  }
  if (typeof lagInFrames !== "number" || Number.isNaN(lagInFrames) || !Number.isFinite(lagInFrames)) {
    throw new TypeError(`"lagInFrames" must be a number, but got ${JSON.stringify(lagInFrames)}`);
  }
  if (registry === null)
    return null;
  return /* @__PURE__ */ jsxs2(AbsoluteFill2, {
    children: [
      new Array(layers).fill(true).map((_, i) => {
        return /* @__PURE__ */ jsx4(AbsoluteFill2, {
          style: {
            opacity: trailOpacity - (layers - i) / layers * trailOpacity
          },
          children: /* @__PURE__ */ jsx4(Freeze3, {
            frame: frame - lagInFrames * (layers - i),
            children: /* @__PURE__ */ jsx4(MotionBlurSampleProvider, {
              sampleIndex: i + 1,
              registry,
              children
            })
          })
        }, `frame-${i.toString()}`);
      }),
      /* @__PURE__ */ jsx4(MotionBlurSampleProvider, {
        sampleIndex: 0,
        registry,
        children
      })
    ]
  });
};

// src/index.ts
var MotionBlurInternals = {
  createMotionBlurCompositor,
  getMotionBlurGpuDevice
};
export {
  CameraMotionBlur,
  HtmlInCanvasMotionBlur,
  MotionBlurInternals,
  Trail
};
