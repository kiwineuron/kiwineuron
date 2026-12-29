(() => {
  const slots = {
    outerwear: 'Jackets & suits', neckwear: 'Scarves', footwear: 'Shoes',
    eyewear: 'Eyewear', headwear: 'Hats'
  };
  const items = {
    raincoat: ['outerwear', 'Yellow raincoat', '🧥', 100, 'The original raincoat with a folded hood.'],
    'raincoat-blue': ['outerwear', 'Ocean-blue rain jacket', '🧥', 100, 'A blue waterproof jacket with a folded hood.'],
    varsity: ['outerwear', 'College jacket', '🎓', 125, 'A navy varsity jacket with cream panels and striped trim.'],
    hoodie: ['outerwear', 'Lavender hoodie', '🧥', 100, 'Soft lavender fleece with a folded hood and a front pocket.'],
    'zip-jacket': ['outerwear', 'Rust zip-up jacket', '🧥', 100, 'A rust-red jacket with a contrasting front zip.'],
    suit: ['outerwear', 'Suit and tie', '👔', 150, 'A charcoal suit, white shirt, and red tie.'],
    scarf: ['neckwear', 'Fern-green scarf', '🧣', 150, 'A ribbed scarf in forest green.'],
    'scarf-berry': ['neckwear', 'Berry-red scarf', '🧣', 50, 'A knitted scarf in cranberry red.'],
    'scarf-blue': ['neckwear', 'Sky-blue scarf', '🧣', 50, 'A soft blue scarf with fringed ends.'],
    'scarf-gold': ['neckwear', 'Mustard scarf', '🧣', 50, 'A warm golden knit with fringed ends.'],
    trainers: ['footwear', 'Canvas trainers', '👟', 75, 'Cream-soled teal lace-ups fitted to kiwi feet.'],
    gumboots: ['footwear', 'Green gumboots', '🥾', 75, 'Short sage gumboots for muddy tracks.'],
    monocle: ['eyewear', 'Gold monocle', '🧐', 75, 'One gold-rimmed eyeglass with a fine chain.'],
    beanie: ['headwear', 'Berry knit beanie', '🧶', 75, 'A raspberry knit cap with a little pom-pom.']
  };
  const palette = {
    scarf: [97, 111, 55], 'scarf-berry': [164, 58, 75],
    'scarf-blue': [79, 137, 177], 'scarf-gold': [184, 133, 41],
    varsity: [49, 67, 99], hoodie: [131, 105, 163],
    'zip-jacket': [155, 64, 41], suit: [56, 54, 53],
    raincoat: [211, 149, 35], 'raincoat-blue': [65, 116, 162]
  };
  // The attachment surfaces use the same coordinates as the painted body mesh.
  const profile = [
    [20, .1, .1, 9], [25, 10, 10, 9], [31, 18, 19, 10],
    [39, 24, 25, 13], [51, 28, 29, 16], [59, 30, 28, 16],
    [68, 29, 30, 9], [76, 37, 39, -4], [85, 43, 45, -16],
    [96, 49, 54, -19], [110, 54, 61, -20], [123, 55, 64, -23],
    [137, 51, 59, -24], [151, 43, 52, -23], [162, 34, 41, -25],
    [170, 21, 28, -24], [178, .2, .2, -23]
  ];
  const tau = Math.PI * 2;
  const wardrobe = Object.fromEntries(Object.entries(items).map(([id, entry]) => {
    const [slot,name,icon,price,description] = entry;
    return [id,{category:'clothing',slot,name,icon,price,description}];
  }));
  const shaded = (rgb, factor) => rgb.map(value => Math.max(0,Math.min(255,Math.round(value*factor))));

  function bodySection(y) {
    y = Math.max(profile[0][0],Math.min(profile.at(-1)[0],y));
    const upper = Math.max(1,profile.findIndex(section => section[0] >= y));
    const a = profile[upper-1], b = profile[upper];
    const previous = profile[Math.max(0,upper-2)], next = profile[Math.min(profile.length-1,upper+1)];
    const t = (y-a[0])/(b[0]-a[0]);
    const blend = index => {
      const width = b[0]-a[0];
      const aSlope = (b[index]-previous[index])*width/(b[0]-previous[0]);
      const bSlope = (next[index]-a[index])*width/(next[0]-a[0]);
      return (1-t)*(1-t)*((1+2*t)*a[index]+t*aSlope) + t*t*((3-2*t)*b[index]+(t-1)*bSlope);
    };
    return [blend(1),blend(2),blend(3)];
  }

  function aroundBody(y, angle, clearance) {
    const [width,depth,center] = bodySection(y);
    return [(width+clearance)*Math.sin(angle),y,center+(depth+clearance)*Math.cos(angle)];
  }

  function makeParts(outfit) {
    const joints = [];
    const vertices = [];
    const colors = [];
    const triangles = [];
    const normals = [];
    const materials = [];
    function surface(rows, columns, sample, finish, wrap = true, material = 3) {
      const start = joints.length;
      const across = columns + (wrap ? 0 : 1);
      for(let row=0;row<=rows;row++){
        const v=row/rows;
        for(let col=0;col<across;col++){
          const u=col/columns;
          const {point, part = 0} = sample(v,u);
          const next = sample(v, u+.001).point.map((value,i)=>value-point[i]);
          const down = sample(Math.min(1,v+.001),u).point.map((value,i)=>value-point[i]);
          const vertical = v===1 ? sample(v-.001,u).point.map((value,i)=>point[i]-value) : down;
          const normal = [next[1]*vertical[2]-next[2]*vertical[1],next[2]*vertical[0]-next[0]*vertical[2],next[0]*vertical[1]-next[1]*vertical[0]];
          const length = Math.hypot(...normal) || 1;
          vertices.push(...point);
          normals.push(...normal.map(value=>Math.round(value*127/length)));
          joints.push(part);
          materials.push(material);
          colors.push(...finish(v,u,point));
          if(row===rows || (!wrap && col===columns)) continue;
          const a=start+row*across+col;
          const b=start+row*across+(col+1)%across;
          triangles.push(a,b,a+across,b,b+across,a+across);
        }
      }
    }
    function ball(center, radius, color, part, details = () => color, material = 5) {
      const small = Math.max(...radius) < 2;
      surface(small ? 6 : 18,small ? 10 : 48,(v,u)=>{
        const phi=Math.PI*v, a=tau*u;
        const offset=[Math.sin(phi)*Math.sin(a),-Math.cos(phi),Math.sin(phi)*Math.cos(a)];
        return {point:center.map((coordinate,axis)=>coordinate+radius[axis]*offset[axis]),part};
      },(v,u,p)=>shaded(details(v,u,p),.87+.12*(1-v)+.05*Math.cos(tau*u+.55)),true,material);
    }
    function jacket(id) {
      const baseColor=palette[id];
      const raincoat=id==='raincoat'||id==='raincoat-blue';
      surface(62,160,(v,u)=>{
        const angle=tau*u;
        const collar=77+5*Math.cos(angle);
        const hem=162+3*Math.cos(angle*2);
        const y=collar+(hem-collar)*v;
        const fold=1.4*Math.sin(angle*6+v*7)*Math.sin(v*Math.PI);
        const edge=Math.min(1,Math.min(v,1-v)*26);
        return {point:aroundBody(y,angle,-1+edge*(5.5+fold))};
      },(v,u)=>{
        const a=Math.min(u,1-u);
        let fabric=baseColor;
        if(id==='varsity'){
          if(a>.12 && a<.31 && v>.17 && v<.79) fabric=[211,199,171];
          if(v>.91 || v<.055) fabric=v% .034<.012 ? [210,194,159] : [41,47,67];
          if(a<.007 && v>.1) fabric=[202,195,175];
          if(a>.016 && a<.026 && Math.abs((v+.02)% .13)<.025) fabric=[230,217,183];
        }else if(id==='hoodie'){
          if(v>.62 && v<.82 && a<.11) fabric=[148,115,176];
          if(v>.92 || v<.045) fabric=[107,78,135];
          if(v>.15 && v<.4 && a>.032 && a<.041) fabric=[225,210,234];
        }else if(id==='zip-jacket'){
          if(a<.01) fabric=[215,191,160];
          if(a<.023 && a>.011) fabric=[100,39,28];
          if(v>.91 || v<.06) fabric=[111,47,39];
        }else if(id==='suit'){
          if(v>.08 && v<.63 && a<.108*(1-v)) fabric=[238,227,208];
          if(v>.14 && v<.60 && a<.017*(1-v/1.7)) fabric=[150,37,53];
          if(v>.12 && v<.67 && a>=.108*(1-v) && a<.137*(1-v)) fabric=[77,80,89];
          if(v>.62 && v<.69 && a<.009) fabric=[142,128,110];
        }else if(raincoat){
          if(a<.009) fabric=shaded(baseColor,.77);
          if(a>.012 && a<.022 && Math.abs((v+.02)%.2)<.014) fabric=[59,51,41];
        }
        return shaded(fabric,.94+.08*Math.cos(u*tau+.65));
      },true,9);
      if(id==='hoodie'||raincoat){
        // Folded hood follows the shoulders at the back, clear of the scarf.
        surface(17,64,(v,u)=>{
          const angle=Math.PI*.62+u*Math.PI*.76;
          const middle=Math.sin(Math.PI*u);
          const y=78+(17+13*middle)*v+3*Math.cos(angle);
          const fold=Math.sin(Math.PI*v)*middle;
          return {point:aroundBody(y,angle,-.5+12*fold+1.3*Math.sin(v*9)*fold)};
        },(v,u)=>shaded(baseColor,.79+.19*Math.sin(v*Math.PI)+.07*Math.cos(u*tau)),false,raincoat?4:3);
      }
    }
    function scarf(id) {
      const color=palette[id];
      const clearance=outfit.outerwear ? 6 : 3;
      surface(24,136,(v,u)=>{
        const angle=tau*u;
        const y=66+21*v+4*Math.cos(angle)+1.2*Math.sin(angle*2+v*2);
        const roll=Math.sin(v*Math.PI)**.6;
        return {point:aroundBody(y,angle,-.5+roll*(clearance+2+.7*Math.sin(v*7*Math.PI))),part:Math.round(46*(1-v))};
      },(v,u)=>shaded(color,.91+.1*Math.cos(u*tau+.3)+.045*Math.sin(v*7*Math.PI)),true,2);
      for(const side of [-1,1]){
        surface(23,25,(v,u)=>{
          const angle=side*(.16+.11*v)+(u-.5)*.25;
          const y=80+v*(side===1?37:30)+Math.sin(u*Math.PI)*v;
          return {point:aroundBody(y,angle,clearance+2+1.2*Math.cos(u*8)+2*(1-v)),part:Math.round(11*(1-v))};
        },(v,u)=>shaded(color,.94+.045*Math.cos(u*32)),false,2);
      }
    }
    function footwear(id) {
      const boot=id==='gumboots';
      const color=boot?[85,113,70]:[54,117,121];
      for(const side of [-1,1]){
        const part=side<0?64:128;
        const step=side<0?0:6.5;
        const rear=side<0?-30:-13;
        ball([side*31,192-step,rear+17],[19,9,21],color,part,(v,u,p)=>{
          if(p[1]>196-step) return boot?[43,50,39]:[232,222,190];
          if(!boot && p[2]>rear+12 && p[2]<rear+29 && Math.abs(p[0]-side*31)<8 && (p[2]%5)>2.7) return [227,218,193];
          return color;
        });
        if(boot) {
          surface(20,48,(v,u)=>{
            const angle=u*tau;
            const edge=(v-.065)/.052;
            const lip=Math.exp(-edge*edge);
            const width=9+2.8*v+1.3*lip;
            const depth=9+5*v+1.3*lip;
            return {point:[side*(28+3*v)+width*Math.sin(angle),173-step+23*v,rear-2+12*v+depth*Math.cos(angle)],part};
          },v=>v<.13?[106,132,84]:color,true,4);
        }
      }
    }
    function beanie() {
      const color=[149,54,93];
      surface(25,84,(v,u)=>{
        const angle=u*tau;
        const y=12+29*v;
        const rib=.45*Math.cos(u*100*Math.PI);
        const crown=Math.sin(Math.PI*v/2)**.63;
        const brim=Math.max(0,1-Math.abs(.87-v)*10)*2;
        const width=(33+brim+rib)*crown;
        const depth=(32+brim+rib)*crown;
        const point=[width*Math.sin(angle),y+1.3*v*Math.cos(angle),12+depth*Math.cos(angle)];
        return {point,part:63};
      },(v,u)=>shaded(color,.95+.08*Math.cos(u*tau)+.035*Math.cos(u*100*Math.PI)+(v>.81?-.06:0)),true,2);
      ball([1,10,12],[7,7,7],[182,83,126],63,undefined,2);
    }
    function monocle() {
      const gold=[221,177,70];
      surface(64,12,(v,u)=>{
        const a=tau*v,b=tau*u,r=8.5+1.05*Math.cos(b);
        const across=Math.cos(a)*r, depth=1.05*Math.sin(b);
        return {point:[-22+across*.81-depth*.59,53.5+Math.sin(a)*r,40+across*.59+depth*.81],part:63};
      },(v,u)=>shaded(gold,.89+.09*Math.cos(tau*u)+.07*Math.sin(tau*v)),true,8);
      for(let i=0;i<11;i++){
        const v=i/10;
        const point=aroundBody(60+21*v,-.9-.18*v,4);
        ball(point,[.9,1.2,.9],gold,Math.round(63-42*v),undefined,8);
      }
    }

    if (outfit.outerwear) jacket(outfit.outerwear);
    if (outfit.neckwear) scarf(outfit.neckwear);
    if (outfit.footwear) footwear(outfit.footwear);
    if (outfit.headwear) beanie();
    if (outfit.eyewear) monocle();
    const parts = new Uint8Array(joints.length*16);
    const writer = new DataView(parts.buffer);
    joints.forEach((part,index)=>{
      for(let coordinate=0;coordinate<3;coordinate++){
        writer.setInt16(index*16+coordinate*2,Math.round(vertices[index*3+coordinate]*128),true);
        parts[index*16+6+coordinate]=colors[index*3+coordinate];
      }
      parts[index*16+9]=part;
      parts[index*16+10]=materials[index];
      writer.setInt16(index*16+14,Math.round(bodySection(vertices[index*3+1])[2]*128),true);
      for(let coordinate=0;coordinate<3;coordinate++) writer.setInt8(index*16+11+coordinate,normals[index*3+coordinate]);
    });
    return {parts,triangles:Uint16Array.from(triangles),vertexCount:joints.length};
  }

  window.kiwiWardrobe = {items:wardrobe,slots,tailored:[ 'varsity', 'hoodie', 'zip-jacket', 'suit' ],makeParts};
})();
