(() => {
  const vertexSource = `
    attribute vec3 point;
    attribute vec3 paint;
    attribute vec3 surface;
    attribute float joint;
    attribute float material;
    attribute float sectionDepth;
    uniform vec2 turn;
    uniform vec2 feet;
    uniform float peck;
    varying vec3 color;
    varying vec3 rest;
    varying vec3 lightNormal;
    varying vec3 textureNormal;
    varying float materialId;
    varying float bodyDepth;

    void main() {
      rest = point / 128.0;
      vec3 pose = rest;
      vec3 normal = surface;
      if (joint > 95.0) pose.y -= feet.y;
      else if (joint > 63.5) pose.y -= feet.x;
      else {
        float pitch = peck * (joint / 63.0);
        mat2 pitchMatrix = mat2(cos(pitch), -sin(pitch), sin(pitch), cos(pitch));
        pose.yz = pitchMatrix * (pose.yz - vec2(79.0, 20.0)) + vec2(79.0, 20.0);
        normal.yz = pitchMatrix * normal.yz;
      }
      float x = pose.x * turn.x + pose.z * turn.y;
      float z = pose.z * turn.x - pose.x * turn.y;
      gl_Position = vec4((x - turn.y * 8.0) / 130.0, 1.0 - pose.y / 105.0, -z / 140.0, 1.0);
      textureNormal = surface;
      lightNormal = vec3(normal.x * turn.x + normal.z * turn.y, normal.y, normal.z * turn.x - normal.x * turn.y);
      color = paint;
      materialId = material;
      bodyDepth = sectionDepth / 128.0;
    }
  `;
  const fragmentSource = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    uniform sampler2D feathers;
    uniform sampler2D fabrics;
    uniform sampler2D garment;
    uniform float garmentType;
    uniform float blueJacket;
    uniform float wearsHat;
    uniform float wearsShoes;
    varying vec3 color;
    varying vec3 rest;
    varying vec3 lightNormal;
    varying vec3 textureNormal;
    varying float materialId;
    varying float bodyDepth;

    float clothTile(vec2 coordinates, vec2 tile) {
      return texture2D(fabrics, (tile + .045 + fract(coordinates) * .91) / 2.0).r;
    }

    float fabricDetail(float material) {
      vec2 tile = material == 2.0 ? vec2(0.0) : material == 3.0 ? vec2(1.0,0.0)
        : material == 4.0 ? vec2(0.0,1.0) : vec2(1.0);
      vec3 weights = pow(abs(textureNormal),vec3(4.0));
      weights /= max(.01, weights.x + weights.y + weights.z);
      return weights.x * clothTile(rest.zy / 42.0, tile)
        + weights.y * clothTile(rest.xz / 42.0, tile)
        + weights.z * clothTile(rest.xy / 42.0, tile);
    }

    void main() {
      float surfaceType = floor(materialId+.5);
      if ((surfaceType == 10.0 && wearsHat > .5) || (surfaceType == 11.0 && wearsShoes > .5)) discard;
      vec3 base = color;
      float material = surfaceType;
      if (surfaceType == 9.0) {
        float angle = atan(rest.x,rest.z-bodyDepth);
        float u = angle / 6.2831853 + .5;
        material = 3.0;
        if (garmentType == 2.0) {
          material = 4.0;
          vec3 paint = texture2D(garment,vec2(u,clamp((rest.y-20.0)/158.0,0.0,1.0))).rgb;
          float isCoat = smoothstep(.08,.23,(paint.g-paint.b)-(paint.r-paint.g)*.58);
          if (blueJacket > .5) paint = paint.r * vec3(.31,.61,.91);
          base = mix(base,paint,isCoat*.87);
        } else if (garmentType != 0.0) {
          vec4 paint = texture2D(garment,vec2(u,clamp((rest.y-74.0)/94.0,0.0,1.0)));
          float coverage = smoothstep(.28,.87,paint.a);
          if (garmentType == 3.0) {
            float warm = max(0.0,paint.r-paint.b);
            coverage *= 1.0 - smoothstep(.055,.14,warm)*smoothstep(137.0,150.0,rest.y);
          }
          base = mix(base,paint.rgb,coverage*.94);
        }
      }
      if (surfaceType == 1.0) {
        float angle = atan(rest.x,rest.z-bodyDepth);
        base = texture2D(feathers,vec2(angle / 6.2831853 + .5,clamp((rest.y-20.0)/158.0,0.0,1.0))).rgb;
      }

      vec3 normal = normalize(lightNormal + vec3(.0001));
      vec3 light = normalize(vec3(-.38,-.76,.65));
      vec3 halfVector = normalize(light+vec3(0.0,0.0,1.0));
      float diffuse = max(dot(normal,light),0.0);
      float rim = 1.0 - max(0.0,normal.z);
      float cavity = smoothstep(152.0,197.0,rest.y);
      float specular = pow(max(0.0,dot(normal,halfVector)),30.0);
      float brightness = surfaceType == 1.0 ? .88+.18*diffuse : .78+.30*diffuse;
      float shine = .025;
      if (material >= 2.0 && material <= 5.0) {
        float grain = fabricDetail(material);
        brightness *= 1.0 + (grain-.5) * (material == 2.0 ? .57 : .33);
        shine = material == 4.0 ? .21 : material == 5.0 ? .11 : .035;
      }
      if (material == 6.0) shine = .07;
      if ((material == 6.0 || material == 11.0) && rest.y > 155.0) {
        float scales = sin(rest.y*1.9+sin(rest.x*2.0)*.65)*.038;
        brightness += scales;
      }
      if (material == 10.0) {
        brightness *= 1.0 + .065 * sin(rest.x*7.0 + rest.y*4.0);
      }
      if (material == 7.0) {
        brightness = .95 + .13*diffuse;
        shine = 1.05;
        specular = pow(max(0.0,dot(normal,halfVector)),52.0);
      }
      if (material == 8.0) {
        brightness = .71 + .39*diffuse;
        shine = .72;
      }
      vec3 finalColor = base * (brightness-.065*cavity)
        + vec3(1.0,.94,.80) * (shine*specular+.018*rim);
      gl_FragColor = vec4(clamp(finalColor,0.0,1.0),1.0);
    }
  `;
  let body;
  const images = new Map();
  const stride = 16;

  function loadImage(name) {
    if (!images.has(name)) {
      const image = new Image();
      const loading = new Promise((resolve,reject) => {
        image.onload = () => resolve(image);
        image.onerror = () => {
          images.delete(name);
          reject(new Error('Could not load the kiwi texture'));
        };
        image.src = './' + name;
      });
      images.set(name,loading);
    }
    return images.get(name);
  }

  function getMesh() {
    if (!body) {
      body = fetch('./kiwi-portrait-body.bin').then(response => {
        if (!response.ok) throw new Error('Could not load kiwi model');
        return response.arrayBuffer();
      }).then(data => {
        const header = new DataView(data);
        const vertices = header.getUint32(0, true);
        const indices = header.getUint32(4, true);
        if (!vertices || vertices > 65535 || !indices || indices % 3 !== 0 ||
            data.byteLength !== 8 + vertices * stride + indices * 2) {
          throw new Error('Invalid kiwi model');
        }
        return {data, vertices, indices};
      }).catch(error => {
        body = undefined;
        throw error;
      });
    }
    return body;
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
    const density = Math.min(3, Math.max(2, window.devicePixelRatio || 1));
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
    let currentGarment;
    const bodyTexture = gl.createTexture();
    const fabricTexture = gl.createTexture();
    const garmentTexture = gl.createTexture();

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(program);
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, vertexBuffer);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, indexBuffer);
    for (const [label, size, type, normalised, offset] of [
      ['point', 3, gl.SHORT, false, 0],
      ['paint', 3, gl.UNSIGNED_BYTE, true, 6],
      ['joint', 1, gl.UNSIGNED_BYTE, false, 9],
      ['material', 1, gl.UNSIGNED_BYTE, false, 10],
      ['surface', 3, gl.BYTE, true, 11],
      ['sectionDepth',1,gl.SHORT,false,14]
    ]) {
      const attribute = gl.getAttribLocation(program, label);
      gl.enableVertexAttribArray(attribute);
      gl.vertexAttribPointer(attribute, size, type, normalised, stride, offset);
    }
    const turnUniform = gl.getUniformLocation(program, 'turn');
    const feetUniform = gl.getUniformLocation(program, 'feet');
    const peckUniform = gl.getUniformLocation(program, 'peck');
    const garmentUniform = gl.getUniformLocation(program, 'garmentType');
    const blueUniform = gl.getUniformLocation(program, 'blueJacket');
    const hatUniform = gl.getUniformLocation(program, 'wearsHat');
    const shoesUniform = gl.getUniformLocation(program, 'wearsShoes');

    function applyTexture(unit, texture, pixels, repeats = false) {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, repeats ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      if (pixels) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      } else {
        const neutral = new Uint8Array([128,128,128,255]);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,neutral);
        gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
      }
    }
    gl.uniform1i(gl.getUniformLocation(program,'feathers'),0);
    gl.uniform1i(gl.getUniformLocation(program,'fabrics'),1);
    gl.uniform1i(gl.getUniformLocation(program,'garment'),2);
    applyTexture(0,bodyTexture);
    applyTexture(1,fabricTexture);
    applyTexture(2,garmentTexture);
    let texturesReady = false;

    async function fit(outfit) {
      const signature = JSON.stringify(outfit);
      if (current === signature && wanted === signature) return true;
      wanted = signature;
      const version = ++meshVersion;
      const raincoat = outfit.outerwear === 'raincoat' || outfit.outerwear === 'raincoat-blue';
      const garment = raincoat ? 'raincoat' : outfit.outerwear;
      try {
        const [mesh, feathers, fabrics, garmentArt] = await Promise.all([
          getMesh(),
          texturesReady ? null : loadImage('kiwi-portrait-feathers.webp'),
          texturesReady ? null : loadImage('kiwi-fabric-detail.webp').catch(()=>null),
          garment && garment !== currentGarment ? loadImage(`kiwi-garment-${garment}.webp`).catch(()=>null) : null
        ]);
        if (version !== meshVersion || gl.isContextLost()) return false;
        const clothing = window.kiwiWardrobe.makeParts(outfit);
        const bodyData = new Uint8Array(mesh.data, 8, mesh.vertices * stride);
        const vertices = new Uint8Array(bodyData.length + clothing.parts.length);
        vertices.set(bodyData);
        vertices.set(clothing.parts,bodyData.length);
        if (!texturesReady) {
          applyTexture(0,bodyTexture,feathers,true);
          if (fabrics) applyTexture(1,fabricTexture,fabrics);
          texturesReady = true;
        }
        if (garmentArt) {
          applyTexture(2,garmentTexture,garmentArt,true);
          currentGarment = garment;
        }
        const textureStyle = raincoat ? 2 : garment === 'suit' ? 3 : 1;
        gl.uniform1f(garmentUniform,garment && garment === currentGarment ? textureStyle : 0);
        gl.uniform1f(blueUniform,outfit.outerwear === 'raincoat-blue' ? 1 : 0);
        gl.uniform1f(hatUniform,outfit.headwear ? 1 : 0);
        gl.uniform1f(shoesUniform,outfit.footwear ? 1 : 0);
        if (mesh.vertices + clothing.vertexCount > 65535) return false;
        const triangles = new Uint16Array(mesh.indices + clothing.triangles.length);
        triangles.set(new Uint16Array(mesh.data, 8 + mesh.vertices * stride, mesh.indices));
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
      gl.drawElements(gl.TRIANGLES,indexCount,gl.UNSIGNED_SHORT,0);
      return true;
    }

    return {canvas, fit, draw};
  }

  window.createKiwiTurntable = createTurntable;
})();
