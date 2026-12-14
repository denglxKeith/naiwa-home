// Runtime rig for the original static Naiwa sculpture. Distances are in body heights.
import * as T from './assets/three.module.js';
import { GLTFLoader } from './assets/GLTFLoader.js';

const { smoothstep, clamp } = T.MathUtils;
const pi = Math.PI;
const tau = 2 * pi;
const { sin, cos } = Math;

function joint(parent, name, x, y, z) {
  const bone = new T.Bone();
  bone.name = name;
  bone.position.set(x,y,z);
  parent.add(bone);
  return bone;
}

// Each eye closes along the tangent of the head. Keep the pupil and iris together.
function eyelid(neck, iris, pupil) {
  const pivot = new T.Group();
  const center = new T.Box3().setFromBufferAttribute(iris.geometry.attributes.position)
    .getCenter(new T.Vector3());
  const normal = center.x < 0 ? new T.Vector3(-.576,.387,.720) : new T.Vector3(.521,.387,.761);
  pivot.position.copy(center);
  pivot.lookAt(center.clone().add(normal));
  pivot.position.y -= .76;
  neck.add(pivot);
  const inv = pivot.quaternion.clone().invert();
  for (const piece of [iris, pupil]) {
    piece.quaternion.copy(inv);
    piece.position.copy(center).negate().applyQuaternion(inv);
    pivot.add(piece);
  }
  return pivot;
}

function makeRig(source) {
  source.getObjectByName('Static_Model').rotation.set(0,0,0);
  source.updateMatrixWorld(true);
  const parts = {};
  source.traverse(o => { if (o.isMesh) parts[o.name] = o; });
  const skin = parts.Naiwa_Body_1;
  const box = new T.Box3().setFromBufferAttribute(skin.geometry.attributes.position);
  const base = box.getCenter(new T.Vector3());
  base.y = box.min.y;
  const s = 1 / (box.max.y - base.y);
  for (const part of Object.values(parts)) {
    const g = part.geometry;
    g.translate(-base.x,-base.y,-base.z).scale(s,s,s);
    // The source uses relative morph offsets for its gaze and belly.
    for (const attr of g.morphAttributes.position || []) {
      for (let i=0; i<attr.array.length; i++) attr.array[i] *= s;
    }
    part.castShadow = true;
  }
  const root = new T.Group();
  root.name = 'Naiwa';
  const turn = new T.Group();
  root.add(turn);
  const torso = joint(turn,'Torso',0,.31,0);
  const neck = joint(torso,'Neck',0,.45,0);
  const feet = [-1,1].map((k,i) => joint(turn,'Foot'+i,k*.125,.018,-.018));
  const eyes = [eyelid(neck,parts.EyeL,parts.PupilL), eyelid(neck,parts.EyeR,parts.PupilR)];
  const mouth = parts.Naiwa_Body_2;
  mouth.position.y = -.76;
  neck.add(mouth);
  const g = skin.geometry;
  const pos = g.attributes.position;
  const indices = new Uint16Array(4 * pos.count);
  const weights = new Float32Array(4 * pos.count);
  for (let i=0; i<pos.count; i++) {
    const x = pos.getX(i), y = pos.getY(i);
    const leg = (1 - smoothstep(y,.046,.31)) * smoothstep(Math.abs(x),.012,.078);
    const head = smoothstep(y,.692,.842);
    indices[i*4 + 1] = x < 0 ? 2 : 3;
    indices[i*4 + 2] = 1;
    weights[i*4] = 1 - leg - head;
    weights[i*4 + 1] = leg;
    weights[i*4 + 2] = head;
  }
  g.setAttribute('skinIndex',new T.BufferAttribute(indices,4));
  g.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
  const body = new T.SkinnedMesh(g,skin.material);
  body.name = 'Naiwa_Body';
  body.castShadow = true;
  body.boundingSphere = new T.Sphere(new T.Vector3(0,.6,0),.87);
  turn.add(body);
  root.updateMatrixWorld(true);
  body.bind(new T.Skeleton([torso,neck,...feet]));
  return {root,turn,torso,neck,feet,eyes,pupils:[parts.PupilL,parts.PupilR],body};
}

// The planted foot moves at constant speed. A cubic brings it back around
// without a velocity discontinuity at toe-off or heel strike.
function step(foot, sign, phase, gait, air) {
  const support = .53;
  const u = Math.max(0,(phase-support)/(1-support));
  const arch = sin(pi*u);
  const stride = u > 0
    ? 2*u*u*(3-2*u)-1 - (2*(1-support)/support)*u*(u-1)*(2*u-1)
    : 1-2*phase/support;
  foot.position.set(
    sign * (.125 + .012*arch*gait + .016*air),
    .018 + .081*arch*arch*gait + air*(sign > 0 ? .066 : .036),
    -.018 + .158*stride*gait + sign*.089*air
  );
  foot.rotation.x = .48*sin(tau*u)*arch*gait - sign*.3*air;
}

export async function createActor() {
  const url = new URL('./assets/naiwa-refined.glb',import.meta.url);
  const response = await fetch(url);
  if (!response.ok) throw new Error('奶蛙模型未能加载，请刷新重试');
  const {scene} = await new GLTFLoader().parseAsync(await response.arrayBuffer(),'');
  const {root,turn,torso,neck,feet,eyes,pupils,body} = makeRig(scene);
  let cycle = 0, walk = 0, elevation = 0;
  let action = null, elapsed = 0, cheerQueued = false;
  let blinkIn = 2.45, glanceIn = 1.2, aim = 0, gaze = 0;
  const jump = { height:.375, duration:.54, happy:false };
  const cheer = { height:.195, duration:.38, happy:true };
  function start(next) {
    if (action) {
      if (next.happy) cheerQueued = true;
      return false;
    }
    action = next;
    elapsed = 0;
    return true;
  }
  function update(t,dt,speed=0,heading=0) {
    dt = clamp(dt,0,.1);
    const delta = heading - turn.rotation.y;
    turn.rotation.y += Math.atan2(sin(delta),cos(delta)) * (1 - Math.exp(-24*dt));
    walk += (clamp(speed,0,1)-walk) * (1 - Math.exp(-19*dt));
    cycle = (cycle + dt * (1.1 + .83*walk)) % 1;
    let air = 0, squash = 0, happy = 0;
    elevation = 0;
    if (action) {
      elapsed += dt;
      const run = elapsed - .065, recovery = run - action.duration;
      if (run < 0) squash = .086 * sin(pi*elapsed/.065);
      else if (recovery < 0) {
        const phase = run/action.duration;
        air = 4*phase*(1-phase);
        elevation = action.height*air;
        happy = action.happy ? air : 0;
        squash = -.052 * sin(tau*phase) * (1-phase);
      } else if (recovery < .19) {
        squash = .134 * sin(tau*recovery/.19) * (1-recovery/.19)**2;
      } else {
        action = null;
        if (cheerQueued) {
          cheerQueued = false;
          start(cheer);
        }
      }
    }
    turn.position.y = elevation;
    const gait = walk * (1-air);
    step(feet[0],-1,cycle,gait,air);
    step(feet[1],1,(cycle+.5)%1,gait,air);
    const sway = sin(tau*cycle)*gait;
    const bob = sin(tau*cycle)**2 * gait;
    const breath = sin(t*2.6)*(1-walk);
    torso.position.set(-.017*sway,.31 + .023*bob - .27*squash,0);
    torso.rotation.set(.09*gait-.07*air, .058*cos(tau*cycle)*gait, .043*sway + .07*happy);
    torso.scale.set(1+.4*squash+.006*breath,1-squash+.009*breath,1+.4*squash+.006*breath);
    neck.rotation.set(
      -.042 - .058*gait - .10*happy + .012*breath,
      -.046*cos(tau*cycle)*gait + .067*gaze,
      -.019*sway + .017*sin(t*1.35)*(1-walk) - .17*happy
    );
    body.morphTargetInfluences[0] = .08 + .055*breath + .25*Math.max(0,squash);
    blinkIn -= dt;
    if (blinkIn < -.17) blinkIn = 2.6 + Math.random()*3;
    const blink = blinkIn < 0 ? sin(pi * blinkIn / .17)**2 : 0;
    glanceIn -= dt;
    if (glanceIn < 0) {
      aim = aim === 0 ? Math.random()*1.4-.7 : 0;
      glanceIn = aim === 0 ? 1.5+Math.random()*2.5 : .65+Math.random();
    }
    gaze += ((1-walk)*aim-gaze) * (1-Math.exp(-12*dt));
    for (const eye of eyes) eye.scale.y = 1 - .965*blink;
    for (const pupil of pupils) {
      pupil.morphTargetInfluences[0] = gaze;
      pupil.morphTargetInfluences[1] = .17 + .32*happy;
    }
  }
  return {
    root, update,
    jump: () => start(jump),
    celebrate: () => start(cheer),
    get elevation() { return elevation; }
  };
}
