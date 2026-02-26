
const cities = {
  Tehran:      { lat: 35.6892, lon: 51.3890, pop: 13900000 },
  Mashhad:     { lat: 36.2605, lon: 59.6168, pop: 3390000 },
  Isfahan:     { lat: 32.6546, lon: 51.6680, pop: 2240000 },
  Karaj:       { lat: 35.8400, lon: 50.9391, pop: 1210000 },
  Tabriz:      { lat: 38.0962, lon: 46.2738, pop: 1550000 },
  Shiraz:      { lat: 29.5918, lon: 52.5837, pop: 1560000 },
  Ahvaz:       { lat: 31.3183, lon: 48.6706, pop: 1150000 },
  Qom:         { lat: 34.6416, lon: 50.8746, pop: 1480000 },
  Kermanshah:  { lat: 34.3142, lon: 47.0650, pop: 946000 },
  Urmia:       { lat: 37.5553, lon: 45.0728, pop: 736000 },
  Zahedan:     { lat: 29.4963, lon: 60.8629, pop: 587000 },
  Rasht:       { lat: 37.2808, lon: 49.5832, pop: 679000 },
  Yazd:        { lat: 31.8974, lon: 54.3569, pop: 529000 },
  Arak:        { lat: 34.0917, lon: 49.7010, pop: 526000 },
  Kerman:      { lat: 30.2839, lon: 57.0788, pop: 537000 },
  BandarAbbas: { lat: 27.1964, lon: 56.2873, pop: 526000 },
  Hamedan:     { lat: 34.7980, lon: 48.5150, pop: 548000 },
  Sanandaj:    { lat: 35.3095, lon: 46.9980, pop: 465000 },
  Khorramabad: { lat: 33.4878, lon: 48.3558, pop: 373000 },
  Birjand:     { lat: 32.8663, lon: 59.2211, pop: 271000 },
  Sari:        { lat: 36.5633, lon: 53.0601, pop: 361000 },
  Bojnurd:     { lat: 37.4747, lon: 57.3349, pop: 328000 },
  Gorgan:      { lat: 36.8436, lon: 54.4390, pop: 343000 },
  Zanjan:      { lat: 36.6736, lon: 48.4787, pop: 373000 },
  Qazvin:      { lat: 36.2688, lon: 50.0041, pop: 402000 },
  Kashan:      { lat: 33.9850, lon: 51.4576, pop: 304000 },
  Ardabil:     { lat: 38.2498, lon: 48.2933, pop: 373000 },
  Babol:       { lat: 36.5383, lon: 52.6780, pop: 312000 },
  Shahrekord:  { lat: 32.3266, lon: 50.8571, pop: 309000 },
  Dezful:      { lat: 32.3830, lon: 48.3989, pop: 264000 },
  Khoy:        { lat: 38.5500, lon: 44.9500, pop: 307000 },
  Bushehr:     { lat: 28.9234, lon: 50.8203, pop: 247000 }
};

const cityNames = Object.keys(cities);

const canvas = document.getElementById("mapCanvas");
const ctx = canvas.getContext("2d");
const mapWidth = canvas.width;
const mapHeight = canvas.height;

let optimizedCenters = [];


let tooltip = document.createElement("div");
tooltip.style.position = "absolute";
tooltip.style.background = "rgba(255,255,255,0.9)";
tooltip.style.border = "1px solid black";
tooltip.style.padding = "5px";
tooltip.style.borderRadius = "5px";
tooltip.style.display = "none";
tooltip.style.pointerEvents = "none";
document.body.appendChild(tooltip);


function latLonToPixel(lat, lon) {
  const minLat = 25;
  const maxLat = 39.5;
  const minLon = 44;
  const maxLon = 63;
  const x = ((lon - minLon) / (maxLon - minLon)) * mapWidth;
  const y = mapHeight - ((lat - minLat) / (maxLat - minLat)) * mapHeight;
  return {x, y};
}


function haversine(a, b) {
  const R = 6371;
  const dLat = (b.lat - a.lat) * Math.PI / 180;
  const dLon = (b.lon - a.lon) * Math.PI / 180;
  const lat1 = a.lat * Math.PI / 180;
  const lat2 = b.lat * Math.PI / 180;
  const x = Math.sin(dLat/2)**2 + Math.sin(dLon/2)**2 * Math.cos(lat1)*Math.cos(lat2);
  return 2 * R * Math.atan2(Math.sqrt(x), Math.sqrt(1-x));
}


function totalWeightedDistance(centers) {
  return cityNames.reduce((sum, city) => {
    let minDist = Infinity;
    centers.forEach(c => {
      const d = haversine(cities[city], cities[c]);
      if(d < minDist) minDist = d;
    });
    return sum + minDist * cities[city].pop;
  },0);
}


function optimize(k) {
  let centers = cityNames.sort(()=>0.5-Math.random()).slice(0,k);
  let improved=true;
  while(improved){
    improved=false;
    for(let i=0;i<centers.length;i++){
      for(let city of cityNames){
        if(centers.includes(city)) continue;
        let newCenters=[...centers];
        newCenters[i]=city;
        if(totalWeightedDistance(newCenters)<totalWeightedDistance(centers)){
          centers=newCenters;
          improved=true;
        }
      }
    }
  }
  return centers;
}


function draw(centers){
  ctx.clearRect(0,0,mapWidth,mapHeight);
  const colors=["red","blue","green","purple","orange","yellow","cyan"];

  cityNames.forEach(city=>{
    let closest = centers[0];
    let minDist = haversine(cities[city], cities[closest]);
    centers.forEach(c=>{
      const d = haversine(cities[city], cities[c]);
      if(d<minDist){ minDist=d; closest=c; }
    });

    const cityPos = latLonToPixel(cities[city].lat, cities[city].lon);
    const centerPos = latLonToPixel(cities[closest].lat, cities[closest].lon);
    const color = colors[centers.indexOf(closest)%colors.length];

    
    ctx.strokeStyle=color;
    ctx.lineWidth=1;
    ctx.beginPath();
    ctx.moveTo(cityPos.x,cityPos.y);
    ctx.lineTo(centerPos.x,centerPos.y);
    ctx.stroke();

    
    ctx.fillStyle=color;
    ctx.beginPath();
    ctx.arc(cityPos.x,cityPos.y,5,0,2*Math.PI);
    ctx.fill();
  });


  centers.forEach((c,i)=>{
    const pos = latLonToPixel(cities[c].lat,cities[c].lon);
    ctx.fillStyle=colors[i%colors.length];
    ctx.beginPath();
    ctx.arc(pos.x,pos.y,12,0,2*Math.PI);
    ctx.fill();
    ctx.strokeStyle="black";
    ctx.stroke();
  });
}


function runModel(){
  const k=parseInt(document.getElementById("kInput").value);
  const initialCenters = cityNames.sort(()=>0.5-Math.random()).slice(0,k);
  const initialCost = totalWeightedDistance(initialCenters);

  optimizedCenters = optimize(k);
  const optimizedCost = totalWeightedDistance(optimizedCenters);

  draw(optimizedCenters);

  const improvement = ((initialCost-optimizedCost)/initialCost*100).toFixed(2);

  document.getElementById("result").innerHTML=
    `<strong>Initial Centers:</strong> ${initialCenters.join(", ")} <br>`+
    `<strong>Optimized Centers:</strong> ${optimizedCenters.join(", ")} <br>`+
    `<strong>Total Weighted Distance Before:</strong> ${initialCost.toFixed(0)} <br>`+
    `<strong>Total Weighted Distance After:</strong> ${optimizedCost.toFixed(0)} <br>`+
    `<strong>Improvement:</strong> ${improvement}%`;
}


canvas.addEventListener("mousemove",function(e){
  const rect=canvas.getBoundingClientRect();
  const mouseX=e.clientX-rect.left;
  const mouseY=e.clientY-rect.top;
  let found=false;

  cityNames.forEach(city=>{
    const pos=latLonToPixel(cities[city].lat,cities[city].lon);
    const dx=mouseX-pos.x;
    const dy=mouseY-pos.y;
    if(Math.sqrt(dx*dx+dy*dy)<8){
      let closest=optimizedCenters[0];
      let minDist=haversine(cities[city],cities[closest]);
      optimizedCenters.forEach(c=>{
        const d=haversine(cities[city],cities[c]);
        if(d<minDist){ minDist=d; closest=c; }
      });
      tooltip.innerHTML=
        `<strong>${city}</strong><br>`+
        `Population: ${cities[city].pop}<br>`+
        `Nearest Center: ${closest}<br>`+
        `Distance: ${minDist.toFixed(2)} km`;
      tooltip.style.left=e.pageX+10+"px";
      tooltip.style.top=e.pageY+10+"px";
      tooltip.style.display="block";
      found=true;
    }
  });
  if(!found) tooltip.style.display="none";
});


function exportMap(){
  const link=document.createElement('a');
  link.download='iran_distribution.png';
  link.href=canvas.toDataURL();
  link.click();
}


function exportAnalysis(){
  const text=document.getElementById("result").innerText;
  const blob=new Blob([text],{type:"text/plain"});
  const link=document.createElement("a");
  link.download="analysis.txt";
  link.href=URL.createObjectURL(blob);
  link.click();
}