(() => {
  const width = 520;
  const height = 420;
  const posesByAngle = [0, 1, 2, 3, 4, 3, 2, 1];
  const exact = './kiwi-mascot-character.webp';
  const atlases = new Map();
  const scarfColors = {'scarf-berry':[173,64,83], 'scarf-blue':[89,149,191], 'scarf-gold':[189,136,46]};

  function buffer() {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    return canvas;
  }

  function loadImage(path) {
    return new Promise((resolve,reject)=>{
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = reject;
      image.src = path;
    });
  }

  function descriptor(outfit) {
    if (window.kiwiWardrobe?.tailored.includes(outfit.outerwear)) {
      return {file:`./kiwi-outfit-${outfit.outerwear}.webp`,article:'outerwear'};
    }
    if (outfit.outerwear === 'raincoat' || outfit.outerwear === 'raincoat-blue') {
      return {file:'./kiwi-turntable-raincoat.webp',article:'outerwear',tint:outfit.outerwear === 'raincoat-blue' ? 'blue-coat' : ''};
    }
    if (outfit.neckwear) return {file:'./kiwi-turntable-scarf.webp',article:'neckwear',tint:scarfColors[outfit.neckwear] ? outfit.neckwear : ''};
    return {file:'./kiwi-turntable-bare.webp',article:''};
  }

  function tintPose(ctx,outfit) {
    if (!outfit) return;
    const pixels = ctx.getImageData(0,0,width,height);
    for (let i=0;i<pixels.data.length;i+=4) {
      const y = Math.floor(i/4/width)/2;
      const [r,g,b,a] = pixels.data.subarray(i,i+4);
      if (!a) continue;
      const blueCoat = outfit === 'blue-coat';
      const fabric = blueCoat ? y>61 && y<178 && g-b>24 && g-b>(r-g)*.88
        : y>66 && y<128 && g>=r*1.02 && g-b>12;
      if (!fabric) continue;
      const rgb = blueCoat ? [70,127,181] : scarfColors[outfit];
      const shade = (r*.27+g*.53+b*.20)/(blueCoat?149:96);
      rgb.forEach((value,k)=>{ pixels.data[i+k]=Math.round(value*shade); });
    }
    ctx.putImageData(pixels,0,0);
  }

  function rowEdges(ctx) {
    const rgba=ctx.getImageData(0,0,width,height).data;
    const bounds=[];
    // One pair per logical row. Small stray alpha pixels do not steer the silhouette.
    for(let y=0;y<height;y+=2){
      let left=width,right=-1;
      for(let x=0;x<width;x++){
        if(rgba[(y*width+x)*4+3]<105 && rgba[((y+1)*width+x)*4+3]<105)continue;
        left=Math.min(left,x);right=Math.max(right,x);
      }
      bounds.push(right>=left ? [Math.max(0,left-3),Math.min(width,right+4)] : null);
    }
    return bounds;
  }

  function loadPoses(spec) {
    const key=spec.file+'|'+(spec.tint||'');
    if (atlases.has(key)) return atlases.get(key);
    const images=[loadImage(spec.file),spec.article ? null : loadImage(exact)];
    const request=Promise.all(images).then(([atlas,original])=>posesByAngle.map((frame,index)=>{
      const canvas=buffer();
      const ctx=canvas.getContext('2d',{willReadFrequently:true});
      const mirror=index>4;
      if(mirror){ctx.translate(width,0);ctx.scale(-1,1);}
      if(original && (index===1 || index===7)){
        const scale=Math.min(480/original.width,354/original.height);
        const w=original.width*scale,h=original.height*scale;
        ctx.drawImage(original,(width-w)/2,394-h,w,h);
      }else{
        ctx.drawImage(atlas,(atlas.width/5)*frame,0,atlas.width/5,atlas.height,0,0,width,height);
      }
      ctx.resetTransform();
      tintPose(ctx,spec.tint);
      return {canvas,rows:rowEdges(ctx)};
    })).catch(error=>{
      atlases.delete(key);
      throw error;
    });
    atlases.set(key,request);
    return request;
  }

  function createPaintedKiwi() {
    const canvas=buffer();
    canvas.className='kiwi-model kiwi-painted-model';
    canvas.setAttribute('aria-hidden','true');
    const ctx=canvas.getContext('2d');
    if(!ctx || typeof Path2D !== 'function') return null;
    ctx.imageSmoothingQuality='high';
    let poses;
    let revision=0;
    const wrap=angle=>(angle%8+8)%8;
    const animationSource=buffer();
    const work=animationSource.getContext('2d');
    const cut={
      head:'M86 12h164v80h-91q-20 12-43-6-15-9-15-19l-5-14z',
      left:'M54 170h56v34H49z',
      right:'M112 168h58l12 36h-74z'
    };
    const paths = Object.fromEntries(Object.entries(cut).map(([id,d])=>[id,new Path2D(d)]));

    async function fit(outfit) {
      const version=++revision;
      try {
        const frames=await loadPoses(descriptor(outfit));
        if(version!==revision) return false;
        poses=frames;
        return true;
      }catch{
        return false;
      }
    }

    function renderAngle(target,angle) {
      target.clearRect(0,0,width,height);
      const position=wrap(angle),low=Math.floor(position),fraction=position-low;
      const first=poses[low],second=poses[(low+1)%8];
      if(fraction<.003) {
        target.drawImage(first.canvas,0,0);
        return;
      }
      const source=fraction<.5?first:second;
      for(let row=0;row<source.rows.length;row++){
        const frame=source.rows[row];
        if(!frame) continue;
        const before=first.rows[row]||frame,after=second.rows[row]||frame;
        const left=before[0]+(after[0]-before[0])*fraction;
        const right=before[1]+(after[1]-before[1])*fraction;
        target.drawImage(source.canvas,frame[0],row*2,frame[1]-frame[0],2,left,row*2,right-left,2);
      }
    }

    function animateParts(motion) {
      ctx.save();ctx.scale(2,2);
      const empty = new Path2D();
      empty.rect(0,0,260,210);
      for(const [part,path] of Object.entries(paths)) if(motion[part]) empty.addPath(path);
      ctx.save();ctx.clip(empty,'evenodd');
      ctx.drawImage(animationSource,0,0,260,210);
      ctx.restore();
      for(const [part,path] of Object.entries(paths)){
        const value=motion[part];
        if(!value) continue;
        ctx.save();
        if(part==='head'){
          ctx.translate(127+12*value,82+8*value);ctx.rotate(value*.75);ctx.translate(-127,-82);
        }else ctx.translate(0,-value);
        ctx.clip(path);
        ctx.drawImage(animationSource,0,0,260,210);
        ctx.restore();
      }
      ctx.restore();
    }

    function draw(angle,motion = {}) {
      if(!poses) return false;
      const animated=motion.head||motion.left||motion.right;
      renderAngle(animated?work:ctx,angle);
      if(animated){
        ctx.clearRect(0,0,width,height);
        animateParts(motion);
      }
      return true;
    }
    return {canvas,fit,draw};
  }

  function createPreview() {
    const painting=createPaintedKiwi();
    if(!painting) return null;
    const canvas=document.createElement('div');
    canvas.className='kiwi-model kiwi-illustrated-preview';
    canvas.setAttribute('aria-hidden','true');
    painting.canvas.className='kiwi-illustrated-body';
    canvas.append(painting.canvas);
    let accessories, ornamentsReady=false, version=0;

    async function fit(outfit) {
      const current=++version;
      const article=descriptor(outfit).article;
      const needsAccessories=outfit.headwear||outfit.eyewear||outfit.footwear||
        (outfit.neckwear&&article!=='neckwear');
      const ready=painting.fit(outfit);
      ornamentsReady=false;
      if(accessories) accessories.canvas.hidden=true;
      if(!needsAccessories) return ready;
      if(!accessories){
        accessories=window.createKiwiTurntable?.({accessoriesOnly:true});
        if(!accessories) return ready;
        accessories.canvas.className='kiwi-illustrated-accessories';
        accessories.canvas.addEventListener('webglcontextlost',()=>{
          ornamentsReady=false;
          accessories.canvas.hidden=true;
        });
        accessories.canvas.hidden=true;
        canvas.append(accessories.canvas);
      }
      const [artFits,extrasFit]=await Promise.all([ready,accessories.fit(outfit,article)]);
      if(current!==version) return false;
      ornamentsReady=extrasFit;
      accessories.canvas.hidden=!extrasFit;
      return artFits;
    }

    function draw(angle,motion) {
      const drawn=painting.draw(angle,motion);
      if(ornamentsReady) accessories.draw(angle,motion);
      return drawn;
    }
    return {canvas,fit,draw};
  }
  window.createPaintedKiwiPreview=createPreview;
})();
