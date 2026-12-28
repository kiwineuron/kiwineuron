(() => {
  const vertexSource = `
    attribute vec3 point;
    attribute vec3 paint;
    attribute float joint;
    uniform vec2 turn;
    uniform vec2 feet;
    uniform float peck;
    varying vec3 color;

    void main() {
      vec3 pose = point / 128.0;
      if (joint > 95.0) pose.y -= feet.y;
      else if (joint > 63.5) pose.y -= feet.x;
      else {
        float pitch = peck * (joint / 63.0);
        vec2 neck = pose.yz - vec2(79.0, 20.0);
        pose.yz = mat2(cos(pitch), -sin(pitch), sin(pitch), cos(pitch)) * neck + vec2(79.0, 20.0);
      }
      float x = pose.x * turn.x + pose.z * turn.y;
      float z = pose.z * turn.x - pose.x * turn.y;
      gl_Position = vec4(x / 130.0, 1.0 - pose.y / 105.0, -z / 140.0, 1.0);
      color = paint;
    }
  `;
  const fragmentSource = `
    precision mediump float;
    varying vec3 color;
    void main() {
      gl_FragColor = vec4(color, 1.0);
    }
  `;
  const meshes = new Map();

  function getMesh(outfit) {
    if (!meshes.has(outfit)) {
      const request = fetch(`./kiwi-wardrobe-${outfit}.bin`).then(response => {
        if (!response.ok) throw new Error('Could not load kiwi model');
        return response.arrayBuffer();
      }).then(data => {
        const header = new DataView(data);
        const vertices = header.getUint32(0, true);
        const indices = header.getUint32(4, true);
        if (!vertices || vertices > 65535 || !indices || indices % 3 !== 0 ||
            data.byteLength !== 8 + vertices * 10 + indices * 2) {
          throw new Error('Invalid kiwi model');
        }
        return {data, vertices, indices};
      }).catch(error => {
        meshes.delete(outfit);
        throw error;
      });
      meshes.set(outfit, request);
    }
    return meshes.get(outfit);
  }

  function createProgram(gl) {
    const program = gl.createProgram();
    const shaders = [[gl.VERTEX_SHADER, vertexSource], [gl.FRAGMENT_SHADER, fragmentSource]].map(([type, source]) => {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
      return shader;
    });
    gl.linkProgram(program);
    const linked = shaders.every(shader => gl.getShaderParameter(shader, gl.COMPILE_STATUS)) &&
      gl.getProgramParameter(program, gl.LINK_STATUS);
    for (const shader of shaders) gl.deleteShader(shader);
    if (!linked) {
      gl.deleteProgram(program);
      return null;
    }
    return program;
  }

  function createTurntable() {
    const canvas = document.createElement('canvas');
    canvas.className = 'kiwi-model';
    canvas.setAttribute('aria-hidden', 'true');
    const density = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(260 * density);
    canvas.height = Math.round(210 * density);
    const gl = canvas.getContext('webgl', {alpha:true, antialias:true, depth:true});
    if (!gl) return null;
    const program = createProgram(gl);
    if (!program) return null;
    const vertexBuffer = gl.createBuffer();
    const indexBuffer = gl.createBuffer();
    let current;
    let wanted;
    let meshVersion = 0;
    let indexCount = 0;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    for (const [label, size, type, normalised, offset] of [
      ['point', 3, gl.SHORT, false, 0],
      ['paint', 3, gl.UNSIGNED_BYTE, true, 6],
      ['joint', 1, gl.UNSIGNED_BYTE, false, 9]
    ]) {
      const attribute = gl.getAttribLocation(program, label);
      gl.enableVertexAttribArray(attribute);
      gl.vertexAttribPointer(attribute, size, type, normalised, 10, offset);
    }
    const turnUniform = gl.getUniformLocation(program, 'turn');
    const feetUniform = gl.getUniformLocation(program, 'feet');
    const peckUniform = gl.getUniformLocation(program, 'peck');

    async function fit(outfit) {
      const signature = JSON.stringify(outfit);
      if (current === signature && wanted === signature) return true;
      wanted = signature;
      const version = ++meshVersion;
      const raincoat = outfit.outerwear === 'raincoat' || outfit.outerwear === 'raincoat-blue';
      const base = raincoat ? 'raincoat' : !outfit.outerwear && outfit.neckwear === 'scarf' ? 'scarf' : 'bare';
      try {
        const mesh = await getMesh(base);
        if (version !== meshVersion || gl.isContextLost()) return false;
        const clothing = window.kiwiWardrobe.makeParts(outfit, base);
        const bodyData = new Uint8Array(mesh.data, 8, mesh.vertices * 10);
        const vertices = new Uint8Array(bodyData.length + clothing.parts.length);
        vertices.set(bodyData);
        vertices.set(clothing.parts,bodyData.length);
        if (outfit.outerwear === 'raincoat-blue') {
          const geometry = new DataView(vertices.buffer);
          for (let offset = 0; offset < bodyData.length; offset += 10) {
            const y = geometry.getInt16(offset+2,true)/128;
            const [r,g,b] = vertices.subarray(offset+6,offset+9);
            if (y<64 || y>174 || g-b<26 || g-b<(r-g)*.9) continue;
            vertices[offset+6] = Math.round(r*.29);
            vertices[offset+7] = Math.round(r*.58);
            vertices[offset+8] = Math.min(255,Math.round(r*.86));
          }
        }
        const triangles = new Uint16Array(mesh.indices + clothing.triangles.length);
        triangles.set(new Uint16Array(mesh.data, 8 + mesh.vertices * 10, mesh.indices));
        for (let i=0; i<clothing.triangles.length; i++) triangles[mesh.indices+i]=mesh.vertices+clothing.triangles[i];
        gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,triangles,gl.STATIC_DRAW);
        current = signature;
        indexCount = triangles.length;
        return true;
      } catch {
        return false;
      }
    }

    function draw(angle, motion = {}) {
      if (!indexCount || gl.isContextLost()) return false;
      const radians = angle * Math.PI / 4;
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(turnUniform, Math.cos(radians), Math.sin(radians));
      gl.uniform2f(feetUniform, motion.left || 0, motion.right || 0);
      gl.uniform1f(peckUniform, motion.head || 0);
      gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);
      return true;
    }

    return {canvas, fit, draw};
  }

  window.createKiwiTurntable = createTurntable;
})();
