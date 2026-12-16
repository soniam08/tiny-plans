import {
  WebGLRenderer, Scene, OrthographicCamera, Group, Mesh, MeshStandardMaterial, MeshPhysicalMaterial, PMREMGenerator, ShaderMaterial,
  AmbientLight, HemisphereLight, DirectionalLight, SphereGeometry, CylinderGeometry, TorusGeometry,
  PlaneGeometry, TubeGeometry, CubicBezierCurve3, Vector3, Color, CanvasTexture, MeshBasicMaterial,
  FrontSide, MathUtils, ACESFilmicToneMapping,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const widget = document.querySelector('.machine');
if (widget) {
  importScene(widget);
}

function importScene(widget) {
  let renderer;
  try {
    const canvas = document.createElement('canvas');
    const options = { alpha: true, antialias: true, powerPreference: 'low-power' };
    const context = canvas.getContext('webgl2', options);
    if (!context) return;
    renderer = new WebGLRenderer({ ...options, canvas, context });
  } catch {
    return; // Conserva la versión CSS si no hay WebGL.
  }
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  renderer.domElement.className = 'machine-canvas';
  renderer.domElement.setAttribute('aria-hidden', 'true');
  widget.append(renderer.domElement);
  const scene = new Scene();
  try {
    const pmrem = new PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const lightMap = pmrem.fromScene(room, .07, .1, 25);
    scene.environment = lightMap.texture;
    scene.environmentIntensity = .58;
    room.dispose();
    pmrem.dispose();
  } catch {
    // Conserva las luces direccionales si el entorno no se puede generar.
  }
  const camera = new OrthographicCamera();
  camera.near = .1;
  camera.far = 35;
  camera.position.set(3.55, 3.28, 8.7);
  camera.lookAt(0, 1.98, 0);
  const stage = new Group();
  scene.add(stage);
  const end = new Group();
  end.position.x = -.21;
  stage.add(end);

  scene.add(new AmbientLight(0xffebdc, .64));
  scene.add(new HemisphereLight(0xfff7e9, 0xc98e85, 1.72));
  const key = new DirectionalLight(0xffe6c6, 3.65);
  key.position.set(-4, 7, 5);
  scene.add(key);
  const rim = new DirectionalLight(0xfaf0ff, 2.15);
  rim.position.set(4, 3.7, -4);
  scene.add(rim);

  const material = (color, roughness = .46, metalness = 0) => new MeshStandardMaterial({ color: new Color(color), roughness, metalness });
  const put = (parent, geometry, material, x=0, y=0, z=0) => {
    const mesh = new Mesh(geometry, material);
    mesh.position.set(x,y,z);
    parent.add(mesh);
    return mesh;
  };
  const rounded = (parent, width, height, depth, round, mat, x, y, z) =>
    put(parent, new RoundedBoxGeometry(width, height, depth, 4, round), mat, x,y,z);
  const ball = new SphereGeometry(1, 28, 18);
  const cylinder = (parent, top, bottom, h, mat, x,y,z) => put(parent,new CylinderGeometry(top,bottom,h,48),mat,x,y,z);
  const ring = (parent, radius, thickness, mat, x,y,z) => put(parent,new TorusGeometry(radius,thickness,10,64),mat,x,y,z);
  const rose = material(0xc98981, .48, .06);
  const basePink = material(0xa5615f, .52, .03);
  const brass = material(0xc59865, .34, .52);
  const brassDark = material(0x9b694a, .38, .36);
  const dark = material(0x53333a, .76);
  const ivory = material(0xf3dfbe, .55);
  const linen = material(0xe4c6a9, .92);
  const linenLight = material(0xf5dfc2, .88);
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = shadowCanvas.height = 96;
  const shade = shadowCanvas.getContext('2d');
  if (shade) {
    const g = shade.createRadialGradient(48,48,3,48,48,47);
    g.addColorStop(0,'rgba(108,58,50,0.27)');
    g.addColorStop(.58,'rgba(108,58,50,0.16)');
    g.addColorStop(1,'rgba(108,58,50,0)');
    shade.fillStyle = g;
    shade.fillRect(0,0,96,96);
    const mat = new MeshBasicMaterial({ map:new CanvasTexture(shadowCanvas), transparent:true, depthWrite:false });
    put(stage,new PlaneGeometry(4.9,3.7),mat,0,-.055,0).rotation.x = -Math.PI/2;
  }
  // Borde y puntos del mantel, hechos también en 3D.
  const matBase = cylinder(stage,1.47,1.49,.045,linen,.03,0,0);
  matBase.scale.z = .83;
  const seam = ring(stage,1.40,.012,linenLight,.03,.024,0);
  seam.rotation.x = -Math.PI/2;
  seam.scale.y = .83;
  for (let i=0;i<42;i++) {
    const a = i * Math.PI * 2 / 42;
    const lace = put(stage,ball,linenLight,.03+Math.cos(a)*1.435,.031,Math.sin(a)*1.19);
    lace.scale.set(.026,.013,.026);
  }
  rounded(end,2.1,.16,1.60,.075,basePink,0,.115,0);
  rounded(end,1.87,1.32,1.41,.22,rose,0,.84,0);
  rounded(end,1.89,.16,1.39,.075,ivory,0,1.51,0);
  const collar = cylinder(end,.83,.98,.18,brass,0,1.625,0);
  collar.scale.z = .95;
  const bezel = ring(end,.876,.034,ivory,0,1.71,0);
  bezel.rotation.x = -Math.PI/2;
  bezel.scale.y = .96;

  rounded(end,1.10,.77,.075,.04,basePink,0,.87,.705);
  rounded(end,1.02,.70,.074,.035,rose,0,.87,.741);
  cylinder(end,.248,.248,.045,brassDark,0,1.04,.795).rotation.x = Math.PI/2;
  const knob = new Group();
  knob.position.set(0,1.04,.831);
  end.add(knob);
  const disk = cylinder(knob,.194,.211,.075,brass,0,0,0);
  disk.rotation.x = Math.PI/2;
  ring(knob,.141,.009,ivory,0,0,.043);
  const grip = rounded(knob,.075,.218,.048,.022,ivory,0,0,.06);
  grip.rotation.z = -.5;
  rounded(end,.62,.333,.077,.037,brassDark,0,.52,.766);
  rounded(end,.544,.252,.07,.031,dark,0,.52,.809);
  rounded(end,.47,.045,.095,.019,basePink,0,.39,.849);
  // Pequeña estrella de esmalte en el lateral.
  const pin = new Group();
  pin.position.set(.66,.93,.704);
  end.add(pin);
  for(const a of [0,Math.PI/2,Math.PI/4,-Math.PI/4]){
    const ray=rounded(pin,.185,.021,.022,.010,ivory,0,0,.008);
    ray.rotation.z=a;
    if(a!==0 && a!==Math.PI/2)ray.scale.x=.55;
  }

  const palettes = [
    [0xe3aaad,0xf4d1ba], [0xb7c7d7,0xd1dcec], [0xd6bddf,0xebd2e3],
    [0xf2cc87,0xf9dfaa], [0xb4c39f,0xd6dec1], [0xe4a98d,0xf2d0b1],
    [0xd7b4bd,0xecd2d7], [0xb5c4ba,0xe0e7ca], [0xdfa986,0xf0c6a2],
  ];
  const hemiUp = new SphereGeometry(1,28,12,0,Math.PI*2,0,Math.PI/2+.001);
  const hemiDown = new SphereGeometry(1,28,12,0,Math.PI*2,Math.PI/2-.001,Math.PI/2+.001);
  const capsuleRim = new TorusGeometry(.998,.007,8,40);
  const capsuleMaterial = (color, roughness) => new MeshPhysicalMaterial({
    color, roughness, metalness: .025, clearcoat: .48,
    clearcoatRoughness: .23, ior: 1.49, specularIntensity: .92,
  });
  function capsule(parent,palette,r) {
    const c = new Group();
    put(c,hemiUp,capsuleMaterial(palette[0],.31));
    put(c,hemiDown,capsuleMaterial(palette[1],.35));
    put(c,capsuleRim,material(new Color(palette[1]).multiplyScalar(.80),.52)).rotation.x=Math.PI/2;
    c.scale.setScalar(r);
    parent.add(c);
    return c;
  }
  const positions = [
    [-.44,2.08,.40], [0,1.96,.52], [.44,2.08,.33], [-.40,2.12,-.22],
    [.09,2.05,-.36], [.49,2.17,-.23], [-.22,2.47,.24], [.24,2.43,.14], [-.17,2.40,-.30],
  ];
  const balls = positions.map(([x,y,z],i) => {
    const c = capsule(end,palettes[i],.255+i%3*.008);
    const tilt = -.8 + i*.27;
    c.rotation.set(i*.65, i*.8, tilt);
    c.position.set(x,y,z);
    return { c, x, y, z, tilt };
  });
  const dropped = capsule(end,palettes[3],.105);
  dropped.visible = false;

  // Cristal con tinte salvia y un borde Fresnel visible sobre el fondo rosado.
  const glass = new ShaderMaterial({
    transparent:true, depthWrite:false, side:FrontSide,
    vertexShader:`
      varying vec3 normalView; varying vec3 viewDir;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.0);
        normalView=normalize(normalMatrix*normal);
        viewDir=normalize(-mv.xyz);
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      varying vec3 normalView; varying vec3 viewDir;
      void main(){
        vec3 n=normalize(normalView);
        float facing=clamp(dot(n,normalize(viewDir)),0.0,1.0);
        float edge=pow(1.0-facing,1.64);
        float rim=smoothstep(.64,.99,1.0-facing);
        float reflection=pow(max(0.0,dot(n,normalize(vec3(-.72,.62,.65)))),18.0);
        float sliver=pow(max(0.0,dot(n,normalize(vec3(.86,.2,.53)))),40.0);
        vec3 color=mix(vec3(.56,.64,.59),vec3(.23,.35,.32),edge);
        color=mix(color,vec3(1.0,.97,.88),clamp(.94*reflection+.68*sliver,0.0,1.0));
        float alpha=clamp(.31+.53*edge+.17*rim+.42*reflection+.32*sliver,0.0,.97);
        gl_FragColor=vec4(color,alpha);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  });
  const dome = put(end,new SphereGeometry(1.04,52,32,0,Math.PI*2,0,Math.PI*.79),glass,0,2.47,0);
  dome.renderOrder = 8;
  const lid = put(end,ball,rose,0,3.456,0);
  lid.scale.set(.52,.095,.52);
  const finial = put(end,ball,brass,0,3.59,0);
  finial.scale.set(.098,.102,.098);
  const trim = ring(end,.62,.019,ivory,0,1.67,0);
  trim.rotation.x = -Math.PI/2;

  // Maceta de cerámica con tallos y hojas de color salvia.
  const plant = new Group();
  plant.position.set(1.27,.032,.42);
  stage.add(plant);
  const terracotta = material(0xb77b5d,.72);
  cylinder(plant,.255,.19,.37,terracotta,0,.19,0);
  cylinder(plant,.272,.262,.074,terracotta,0,.367,0);
  cylinder(plant,.235,.232,.025,material(0x6d4c38,.94),0,.40,0);
  const stems = [[-.23,.82,.02],[.18,.97,-.07],[.28,.72,.07],[-.08,1.06,-.10],[.01,.70,.14]];
  const plantInk = material(0x6e8062,.76);
  const leaves = [0x92a27b,0x829771,0xa0ae8a].map(c=>material(c,.65));
  stems.forEach(([x,y,z],i)=>{
    const stem=new CubicBezierCurve3(new Vector3(0,.39,0),new Vector3(x*.22,.59,z),new Vector3(x*.62,y-.08,z),new Vector3(x,y,z));
    put(plant,new TubeGeometry(stem,12,.011,7,false),plantInk);
    [0.65,0.96].forEach((t,index)=>{
      const p=stem.getPoint(t);
      const leaf=put(plant,ball,leaves[(i+index)%3],p.x,p.y,p.z+.011);
      leaf.scale.set(.105+(i%2)*.028,.051,.023);
      leaf.rotation.z = (i%2?-1:1)*(.36+i*.125);
      leaf.rotation.y = Math.sin(i*1.6)*.52;
    });
  });
  const sleep = window.matchMedia('(prefers-reduced-motion: reduce)');
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  let frame=0, mode=widget.dataset.state || '', since=performance.now(), alive=true;
  const spinTime = parseFloat(widget.style.getPropertyValue('--spin-time')) || 1260;
  balls.forEach((b,i) => { b.seat = i; b.next = i; b.start = i; });
  let turnNumber = 0;
  const clamp = MathUtils.clamp;
  const render = (now=performance.now()) => {
    if (!alive) return;
    frame=0;
    const t = now - since;
    const spin = mode==='spinning' && !sleep.matches;
    const fall = mode==='ready' && !sleep.matches;
    const p = spin ? clamp(t/spinTime,0,1) : 0;
    const ease = p*p*(3-2*p);
    const energy = spin ? Math.pow(Math.sin(Math.PI*p),1.1) : 0;
    balls.forEach(({c,seat,start,next,tilt},i)=>{
      const [x,y,z] = positions[spin ? start : seat];
      const [tx,ty,tz] = positions[next];
      const beat = p*Math.PI*2+i*1.41;
      c.position.set(
        spin ? MathUtils.lerp(x,tx,ease)+Math.sin(beat)*.20*energy : x,
        spin ? MathUtils.lerp(y,ty,ease)+Math.abs(Math.cos(beat))*.35*energy : y,
        spin ? MathUtils.lerp(z,tz,ease)+Math.cos(beat)*.135*energy : z,
      );
      c.rotation.z=tilt+(i%2?1:-1)*Math.PI*2*ease+Math.sin(beat)*energy*.65;
    });
    knob.rotation.z=spin ? -2*Math.PI*ease : 0;
    dropped.visible=mode==='ready';
    const f=fall ? clamp(t/450,0,1) : 1;
    dropped.position.set(0,.52+(.16*(1-f)*(1-f)),.82+f*.100);
    dropped.rotation.set(.34,f*1.7,.5);
    pointer.x+=(pointer.targetX-pointer.x)*.13;
    pointer.y+=(pointer.targetY-pointer.y)*.13;
    stage.rotation.y=sleep.matches?0:pointer.x*.25;
    stage.rotation.x=sleep.matches?0:pointer.y*.09;
    renderer.render(scene,camera);
    const settling=Math.abs(pointer.x-pointer.targetX)+Math.abs(pointer.y-pointer.targetY)>.003;
    if (!sleep.matches && (settling || spin && t<spinTime+25 || fall && t<470)) schedule();
  };
  function schedule(){ if(!frame && alive) frame=requestAnimationFrame(render); }
  function resize(){
    const w=widget.clientWidth;
    const h=widget.clientHeight;
    if(!w||!h)return;
    const ratio=w/h;
    const hh=Math.max(2.12,2.04/ratio);
    camera.top=hh; camera.bottom=-hh; camera.left=-hh*ratio; camera.right=hh*ratio;
    camera.updateProjectionMatrix();
    renderer.setSize(w,h,false);
    schedule();
  }
  const resizer=new ResizeObserver(resize);
  resizer.observe(widget);
  const observe=new MutationObserver(()=>{
    const next=widget.dataset.state||'';
    if(next===mode)return;
    if(next==='spinning') {
      const previous = balls.map(b=>b.seat);
      const shift = 3 + turnNumber++ % 4;
      balls.forEach((b,i)=>{ b.start=b.seat; b.next=previous[(i+shift)%balls.length]; });
    } else if (next==='ready' && mode==='spinning') {
      balls.forEach(b=>{ b.seat=b.next; });
    }
    mode=next;
    since=performance.now();
    schedule();
  });
  observe.observe(widget,{attributes:true,attributeFilter:['data-state']});
  widget.addEventListener('pointermove',ev=>{
    if(sleep.matches||ev.pointerType==='touch')return;
    const r=widget.getBoundingClientRect();
    pointer.targetX=clamp((ev.clientX-r.left)/r.width*2-1,-1,1);
    pointer.targetY=clamp((ev.clientY-r.top)/r.height*2-1,-1,1);
    schedule();
  });
  widget.addEventListener('pointerleave',()=>{pointer.targetX=pointer.targetY=0;schedule();});
  sleep.addEventListener('change',schedule);
  renderer.domElement.addEventListener('webglcontextlost',()=>{
    alive=false;
    resizer.disconnect();
    observe.disconnect();
    cancelAnimationFrame(frame);
    widget.classList.remove('has-3d');
  });
  resize();
  if(frame){ cancelAnimationFrame(frame); frame=0; }
  render();
  widget.classList.add('has-3d');
}
