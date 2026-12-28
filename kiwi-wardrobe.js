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
    'zip-jacket': [155, 64, 41], suit: [56, 58, 71]
  };
  // The attachment surfaces use the same coordinates as the painted body mesh.
  const profile = [
    [21, 1, 2, 21], [25, 13, 14, 20], [31, 22, 22, 18],
    [40, 28, 25, 17], [53, 30, 27, 18], [65, 31, 27, 17], [75, 32, 32, 13],
    [85, 39, 39, 6], [96, 48, 48, 1], [110, 55, 53, -1], [125, 58, 56, -2],
    [140, 56, 54, -4], [154, 48, 45, -4], [164, 38, 35, -4], [172, 23, 24, -4]
  ];
  const tau = Math.PI * 2;
  const wardrobe = Object.fromEntries(Object.entries(items).map(([id, entry]) => {
    const [slot,name,icon,price,description] = entry;
    return [id,{category:'clothing',slot,name,icon,price,description}];
  }));
  const shaded = (rgb, factor) => rgb.map(value => Math.max(0,Math.min(255,Math.round(value*factor))));

  function aroundBody(y, angle, clearance) {
    const upper = Math.max(1,profile.findIndex(section => section[0] >= y));
    const a = profile[upper-1], b = profile[upper];
    const t = (y-a[0])/(b[0]-a[0]);
    const blend = index => a[index]+(b[index]-a[index])*t;
    return [(blend(1)+clearance)*Math.sin(angle),y,blend(3)+(blend(2)+clearance)*Math.cos(angle)];
  }

  function makeParts(outfit, base, paintedArticle) {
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
      surface(62,160,(v,u)=>{
        const angle=tau*u;
        const y=80+83*v+4*Math.sin(Math.PI*v)*(-Math.cos(angle));
        const fold=1.65*Math.sin(angle*7+v*4)*Math.sin(v*Math.PI);
        return {point:aroundBody(y,angle,5+fold)};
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
        }
        return shaded(fabric,.94+.08*Math.cos(u*tau+.65));
      },true,9);
      if(id==='hoodie'){
        // Folded hood follows the shoulders at the back, clear of the scarf.
        surface(17,64,(v,u)=>{
          const angle=Math.PI*.62+u*Math.PI*.76;
          const y=77+29*v+4*Math.cos(angle);
          return {point:aroundBody(y,angle,7+12*Math.sin(Math.PI*v)*Math.sin(Math.PI*u))};
        },(v,u)=>shaded(baseColor,.83+.20*Math.sin(v*Math.PI)+.08*Math.cos(u*tau)),false,9);
      }
    }
    function scarf(id) {
      const color=palette[id];
      const clearance=outfit.outerwear ? 10 : 5;
      surface(24,136,(v,u)=>{
        const angle=tau*u;
        const y=69+22*v+3*Math.cos(angle);
        return {point:aroundBody(y,angle,clearance+.55*Math.sin(v*7*Math.PI))};
      },(v,u)=>shaded(color,.91+.1*Math.cos(u*tau+.3)+.045*Math.sin(v*7*Math.PI)),true,2);
      for(const side of [-1,1]){
        surface(23,25,(v,u)=>{
          const angle=side*(.17+.10*v)+(u-.5)*.24;
          return {point:aroundBody(86+v*(side===1?35:29),angle,clearance+2+(1-v)*2)};
        },(v,u)=>shaded(color,.94+.045*Math.cos(u*32)),false,2);
      }
    }
    function footwear(id) {
      const boot=id==='gumboots';
      const color=boot?[85,113,70]:[54,117,121];
      for(const side of [-1,1]){
        const part=side<0?64:128;
        ball([side*31,191,11],[16,8,22],color,part,(v,u,p)=>{
          if(p[1]>194) return boot?[43,50,39]:[232,222,190];
          if(!boot && p[2]>7 && p[2]<23 && Math.abs(p[0]-side*31)<9 && (p[2]%5)>2.4) return [227,218,193];
          return color;
        });
        if(boot) ball([side*30,180,2],[10,14,11],color,part,(v,u,p)=>p[1]<172?[118,142,92]:color);
      }
    }
    function beanie() {
      const color=[149,54,93];
      surface(25,84,(v,u)=>{
        const y=19+27*v;
        const angle=u*tau;
        const rib=.85*Math.cos(u*100*Math.PI);
        const point=aroundBody(Math.max(21,y),angle,4.7+rib);
        point[1]=y+.6*Math.cos(angle);
        return {point,part:63};
      },(v,u)=>shaded(color,.95+.08*Math.cos(u*tau)+.035*Math.cos(u*100*Math.PI)+(v>.81?-.06:0)),true,2);
      ball([1,17,18],[8,8,8],[182,83,126],63,undefined,2);
    }
    function monocle() {
      const gold=[221,177,70];
      surface(64,12,(v,u)=>{
        const a=tau*v,b=tau*u,r=9.7+1.45*Math.cos(b);
        return {point:[-14+Math.cos(a)*r,55+Math.sin(a)*r,44+Math.cos(a)*r*.43+1.45*Math.sin(b)],part:63};
      },(v,u)=>shaded(gold,.89+.09*Math.cos(tau*u)+.07*Math.sin(tau*v)),true,8);
      for(let i=0;i<11;i++){
        const v=i/10;
        ball([-22-10*v,62+18*v,40-12*v],[1.12,1.25,1.12],gold,63,undefined,8);
      }
    }

    if (outfit.outerwear && base === 'bare' && paintedArticle !== 'outerwear') jacket(outfit.outerwear);
    if (outfit.neckwear && base !== 'scarf' && paintedArticle !== 'neckwear') scarf(outfit.neckwear);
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
      for(let coordinate=0;coordinate<3;coordinate++) writer.setInt8(index*16+11+coordinate,normals[index*3+coordinate]);
    });
    return {parts,triangles:Uint16Array.from(triangles),vertexCount:joints.length};
  }

  window.kiwiWardrobe = {items:wardrobe,slots,tailored:[ 'varsity', 'hoodie', 'zip-jacket', 'suit' ],makeParts};
})();
