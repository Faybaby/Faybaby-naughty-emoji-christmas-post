      const _noiseCache = new Map();
      function getNoisePattern(ctx2d, strength) {
        let tile = _noiseCache.get(strength);
        if (!tile) {
          tile = document.createElement('canvas');
          tile.width = tile.height = 128;
          const tctx = tile.getContext('2d');
          const img = tctx.createImageData(128, 128);
          for (let i = 0; i < img.data.length; i += 4) {
            const v = Math.max(0, Math.min(255, 128 + (Math.random() - 0.5) * strength * 2));
            img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
            img.data[i + 3] = 255;
          }
          tctx.putImageData(img, 0, 0);
          _noiseCache.set(strength, tile);
        }
        return ctx2d.createPattern(tile, 'repeat');
      }

      function createScratchController(canvas, onComplete) {
        const sctx = canvas.getContext('2d', { willReadFrequently: true });
        let drawing = false;
        let revealed = false;
        let strokeCount = 0;
        let lastPt = null;

        function paintFoil(foilColors) {
          const rect = canvas.parentElement.getBoundingClientRect();
          const w = Math.max(240, Math.round(rect.width));
          const h = Math.max(118, Math.round(rect.height));
          const dpr = Math.min(window.devicePixelRatio || 1, 2);

          canvas.width = w * dpr;
          canvas.height = h * dpr;
          sctx.setTransform(dpr, 0, 0, dpr, 0, 0);

          revealed = false;
          strokeCount = 0;
          canvas.style.opacity = '1';
          drawing=false;lastPt=null;pointer=null;
          canvas.style.pointerEvents = 'auto';

          const g=sctx.createLinearGradient(0,h,w,0);
['#a57531','#efc971','#fff0ae','#c68f3a','#e7b95f','#fff1b6','#bc8637'].forEach((c,i)=>g.addColorStop(i/6,c));
sctx.fillStyle=g;sctx.fillRect(0,0,w,h);
const pat=getNoisePattern(sctx,58);if(pat){sctx.save();sctx.globalCompositeOperation='overlay';sctx.globalAlpha=0.38;sctx.fillStyle=pat;sctx.fillRect(0,0,w,h);sctx.restore();}
sctx.strokeStyle='#69420c88';sctx.setLineDash([3,3]);sctx.strokeRect(6,6,w-12,h-12);sctx.setLineDash([]);
sctx.fillStyle='#56350f';sctx.textAlign='center';sctx.textBaseline='middle';
sctx.font='italic bold 21px Georgia,serif';sctx.fillText('Scratch to reveal',w/2,h/2, w-54);
sctx.font='16px serif';for(const x of [24,w-24])sctx.fillText('✦',x,h/2);
}
function getPoint(e) {
          const rect = canvas.getBoundingClientRect();
          const clientX = e.touches ? e.touches[0].clientX : e.clientX;
          const clientY = e.touches ? e.touches[0].clientY : e.clientY;
          return { x: (clientX - rect.left)*canvas.width/sctx.getTransform().a/rect.width, y: (clientY - rect.top)*canvas.height/sctx.getTransform().d/rect.height };
        }

        function scratchAt(pt) {
          if (revealed) return;
          sctx.globalCompositeOperation = 'destination-out';
          sctx.lineCap = 'round';
          sctx.lineJoin = 'round';
          sctx.lineWidth = 34;

          sctx.beginPath();
          if (lastPt) {
            sctx.moveTo(lastPt.x, lastPt.y);
            sctx.lineTo(pt.x, pt.y);
          } else {
            sctx.arc(pt.x, pt.y, 17, 0, Math.PI * 2);
            sctx.fill();
          }
          sctx.stroke();
          lastPt = pt;

          strokeCount++;
          if (strokeCount % 6 === 0) checkCleared();
        }

        function checkCleared() {
          if (revealed) return;
          try {
            const img = sctx.getImageData(0, 0, canvas.width, canvas.height).data;
            let transparent = 0;
            const total = img.length / 4;
            for (let i = 3; i < img.length; i += 16) {
              if (img[i] < 128) transparent++;
            }
            const pct = transparent / (total / 4);
            if (pct >= 0.42) forceReveal();
          } catch (e) {}
        }

        function forceReveal() {
          if (revealed) return;
          revealed = true;
          canvas.style.opacity = '0';
          canvas.style.pointerEvents = 'none';
          if (typeof onComplete === 'function') onComplete();
        }

        let pointer=null;
        canvas.addEventListener('pointerdown', (e) => {
          if (revealed || !e.isPrimary || e.button!==0) return;
          pointer=e.pointerId;drawing=true;lastPt=null;
          canvas.setPointerCapture?.(pointer);
          scratchAt(getPoint(e));
        });
        canvas.addEventListener('pointermove', e=>{
          if(drawing && e.pointerId===pointer)scratchAt(getPoint(e));
        });
        function endStroke(e){
          if(pointer!==e.pointerId)return;
          drawing=false;pointer=null;lastPt=null;
          checkCleared();
        }
        for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,endStroke);

        return { paintFoil, forceReveal, isRevealed: () => revealed };
      }
