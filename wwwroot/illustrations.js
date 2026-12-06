// Original two-colour architectural prints drawn on a fixed design grid.
export function illustrate(canvas, motif) {
  const hero = motif === 'facade';
  const w = 600, h = hero ? 310 : 246;
  canvas.width = w * 2;
  canvas.height = h * 2;
  const g = canvas.getContext('2d');
  if (!g) return;
  g.scale(2, 2);
  const palettes = {facade:['#ecd8ca','#793f42'], stone:['#dfcdb2','#66513e'],
    modern:['#c9d3d0','#354e53'], city:['#dfc5bc','#754e49']};
  const [paper, ink] = palettes[motif];
  g.fillStyle = paper;
  g.fillRect(0,0,w,h);
  g.strokeStyle = ink;
  g.lineJoin = 'round';
  function line(points, width = 1, fill = false) {
    g.beginPath();
    points.forEach(([x,y], i) => i ? g.lineTo(x,y) : g.moveTo(x,y));
    if (fill) {g.closePath(); g.fillStyle = paper; g.fill();}
    g.lineWidth = width;
    g.stroke();
  }
  function rect(x,y,width,height) {
    line([[x,y],[x+width,y],[x+width,y+height],[x,y+height]],1.3,true);
  }
  if (hero || motif === 'city') {
    // Portico, fluted columns, pediment and masonry courses.
    if (!hero) { g.translate(85,33); g.scale(.74,.74); }
    for (let x = -48; x < 640; x += 38) {
      line([[x,166],[x+38,166],[x+38,276]],.65);
      for (let y=175;y<279;y+=15) line([[x,y],[x+38,y]],.6);
    }
    for (let x=2;x<640;x+=44) {
      rect(x,190,20,45);
      line([[x+10,190],[x+10,235]],1);
    }
    rect(132,132,336,145);
    for(let x=149;x<445;x+=46) {
      rect(x,142,24,128);
      for(let dx=3;dx<24;dx+=3) line([[x+dx+1,149],[x+dx,265]],.75);
      rect(x-3,139,30,7); rect(x-6,134,36,5);
      rect(x-3,268,30,6); rect(x-6,274,36,5);
    }
    for(let i=0;i<5;i++) rect(125-i*6,279+i*5,350+i*12,5);
    rect(124,116,353,17);
    for(let x=127;x<475;x+=6) line([[x,119],[x,126]],1.6);
    line([[110,116],[300,32],[490,116]],2.5,true);
    line([[126,112],[300,42],[474,112],[126,112]],1.4);
    line([[145,106],[300,48],[455,106],[145,106]],1);
    for(let x=159;x<444;x+=3) {
      const top=50+Math.abs(x-300)*.37;
      line([[x,104],[x+2,Math.max(top,98-Math.sin(x/12)*7)]],.6);
    }
  } else if (motif === 'stone') {
    // Folded crystal faces and parallel engraved hatching.
    function crystal(x,y,s,tilt) {
      g.save(); g.translate(x,y); g.rotate(tilt); g.scale(s,s);
      line([[-30,0],[-37,-92],[-10,-138],[17,-119],[35,-90],[28,0],[0,16]],2,true);
      line([[-37,-92],[-9,-87],[-10,-138],[-9,-87],[17,-119]],1.5);
      line([[-9,-87],[0,16]],2); line([[17,-119],[16,-83],[28,0]],1.4);
      for(let i=0;i<23;i++) line([[-31+i,-87+i*.16],[-26+i,1+i*.36]],.75);
      g.restore();
    }
    crystal(230,197,.77,-.67); crystal(365,213,.92,.54);
    crystal(293,226,1.42,-.19); crystal(325,231,.89,.24);
  } else {
    // Layered volumes, ribbon windows and vertical circulation tower.
    line([[56,203],[56,148],[266,94],[266,198],[130,224]],2,true);
    for(let y=156;y<198;y+=10) line([[59,y],[263,y-53]],2);
    line([[270,192],[270,97],[455,133],[455,222]],2,true);
    for(let y=107;y<184;y+=16) line([[273,y],[452,y+35]],4);
    line([[214,207],[214,61],[266,39],[300,50],[300,199],[249,217]],2,true);
    line([[266,39],[266,209]],2);
    for(let x=222;x<261;x+=6) line([[x,65-(x-222)*.38],[x,199-(x-222)*.12]],2);
    line([[125,226],[125,192],[330,153],[392,167],[392,211],[188,244]],2,true);
    for(let x=139;x<328;x+=12) line([[x,197-(x-139)*.19],[x,216-(x-139)*.19]],4);
  }
  let seed = 193;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  g.setTransform(2,0,0,2,0,0);
  g.fillStyle = ink;
  g.globalAlpha = .14;
  for(let i=0;i<8000;i++) g.fillRect(random()*w,random()*h,random()*1.25+.3,.7);
}
