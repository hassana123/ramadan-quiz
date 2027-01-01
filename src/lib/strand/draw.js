import { fragmentShader, vertexShader } from "./shaders";

// What a piece is. The shader has the same numbers.
export const KIND = { stone: 0, gold: 1, shadow: 2, tassel: 3, cord: 4 };

const NUMBERS = ["pixel", "roll", "seed", "lit", "far", "glow", "bend"];

function compile(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
  return shader;
}

// Draws pieces on a canvas, in the order they are given. Throws when the device can't do 3D.
// A piece: { kind, x, y, across: [x, y], up: [x, y], cord, ...NUMBERS }, in screen pixels.
export function createPainter(canvas) {
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: true });
  if (!gl) throw new Error("No WebGL");

  const program = gl.createProgram();
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, vertexShader));
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, fragmentShader));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("The shaders don't fit");

  const square = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, square);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const corner = gl.getAttribLocation(program, "corner");
  const at = Object.fromEntries(
    ["centre", "across", "up", "kind", "cord", ...NUMBERS].map((name) => [
      name,
      gl.getUniformLocation(program, name),
    ]),
  );

  return {
    draw(pieces, width, height) {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      const [wide, high] = [Math.round(width * ratio), Math.round(height * ratio)];
      if (canvas.width !== wide || canvas.height !== high) {
        canvas.width = wide;
        canvas.height = high;
      }
      gl.viewport(0, 0, wide, high);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindBuffer(gl.ARRAY_BUFFER, square);
      gl.enableVertexAttribArray(corner);
      gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0);

      const toScreen = ([x, y]) => [(x * 2) / width, (-y * 2) / height];
      pieces.forEach((piece) => {
        const size = Math.max(Math.hypot(...piece.up), 0.5);
        gl.uniform1i(at.kind, piece.kind);
        gl.uniform2f(at.centre, (piece.x * 2) / width - 1, 1 - (piece.y * 2) / height);
        gl.uniform2f(at.across, ...toScreen(piece.across));
        gl.uniform2f(at.up, ...toScreen(piece.up));
        gl.uniform3f(at.cord, ...(piece.cord ?? [1, 0, 0]));
        NUMBERS.forEach((name) => gl.uniform1f(at[name], piece[name] ?? 0));
        gl.uniform1f(at.pixel, Math.min(1 / (size * ratio), 0.5));
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      });
    },
    remove() {
      gl.deleteBuffer(square);
      gl.deleteProgram(program);
    },
  };
}
