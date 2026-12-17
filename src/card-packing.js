      const maxPackedCardBytes=45000;

      // Bytewise literal/back-reference encoding, confined to this card. Marker 1
      // cannot begin valid JSON, so uncompressed JSON links remain readable.
      function packShareCard(bytes){
        const output=[1],last=new Map();
        let i=0,start=0;
        const key=at=>bytes[at]*16777216+bytes[at+1]*65536+bytes[at+2]*256+bytes[at+3];
        function literal(end){
          while(start<end){
            const n=Math.min(128,end-start);
            output.push(n-1);
            for(let j=0;j<n;j++)output.push(bytes[start++]);
          }
        }
        while(i+3<bytes.length){
          const k=key(i),before=last.get(k);
          last.set(k,i);
          const distance=i-before;
          if(distance>0&&distance<=65535){
            let length=4;
            while(length<131&&i+length<bytes.length&&bytes[before+length]===bytes[i+length])length++;
            literal(i);
            output.push(128+length-4,distance>>8,distance&255);
            for(let j=1;j<length&&i+j+3<bytes.length;j++)last.set(key(i+j),i+j);
            i+=length;start=i;
          }else i++;
        }
        literal(bytes.length);
        return Uint8Array.from(output);
      }
      function unpackShareCard(bytes){
        const out=new Uint8Array(maxPackedCardBytes);
        let i=1,w=0;
        while(i<bytes.length){
          const head=bytes[i++];
          if(head<128){
            const n=head+1;
            if(i+n>bytes.length||w+n>out.length)throw new Error('Invalid card');
            out.set(bytes.subarray(i,i+n),w);i+=n;w+=n;
          }else{
            const n=head-128+4;
            if(i+2>bytes.length||w+n>out.length)throw new Error('Invalid card');
            const back=bytes[i++]*256+bytes[i++];
            if(!back||back>w)throw new Error('Invalid card');
            for(let j=0;j<n;j++){out[w]=out[w-back];w++}
          }
        }
        return out.subarray(0,w);
      }
