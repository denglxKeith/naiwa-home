// Use a tight transparent viewport for the model. The room is a fixed-camera
// illustrated background with a perspective walking plane.
export function createView(){
  const canvas=document.querySelector('#frog'), sprite=document.querySelector('#sprite');
  const ctx=sprite.getContext('2d');
  sprite.width=384;sprite.height=588;
  const atlas=new Image();
  atlas.src='./assets/poses.webp';
  let rig=null, view=null, yaw=0, timer=0, cycle=0, air=0, action='',place='home';
  let ready=false;
  const player=document.querySelector('#player');
  const head={x:0,y:1};
  async function init(){
    const context=canvas.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power',premultipliedAlpha:true});
    if(!context){
      canvas.hidden=true;
      canvas.setAttribute('aria-label','使用八方向角色动画');
      return;
    }
    const [T,{createActor}]=await Promise.all([import('./assets/three.module.js'),import('./actor.js')]);
    const character=await createActor();
    const renderer=new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
    renderer.setSize(430,660,false);renderer.setClearColor(0,0);
    const scene=new T.Scene(),cam=new T.OrthographicCamera(-.585,.585, .9,-.9,.1,15);
    const sky=new T.HemisphereLight(0xfff8ed,0xffdfbd,1.9);
    const sun=new T.DirectionalLight(0xffefd7,2.12);
    sun.position.set(-3.4,4,3);
    const edge=new T.DirectionalLight(0xfff1bf,3.35);
    edge.position.set(-2.5,3,-3.6);
    const fill=new T.DirectionalLight(0xfff7ea,.46);fill.position.set(1,1,3);
    scene.add(character.root,sky,sun,edge,fill);
    cam.position.set(0,1.65,5.9);cam.lookAt(0,.73,0);
    const neck=character.root.getObjectByName('Neck'), top=new T.Vector3();
    const paint=()=>{
      sun.intensity=place==='garden'?2.65:place==='bedroom'?1.81:2.12;
      sky.color.set(place==='bedroom'?0xf1e7ff:0xfff9f0);
      edge.color.set(place==='bedroom'?0xb8bbff:0xfff2c6);
      renderer.render(scene,cam);
      neck.localToWorld(top.set(0,.239,.024)).project(cam);
      head.x=top.x*.585;
      head.y=.73+top.y*.9;
    };
    rig=character;view=paint;
    character.update(0,.01,0,0);paint();
    if(!context.isContextLost()&&renderer.info.render.calls>0){
      ready=true;sprite.hidden=true;player.dataset.mode='3d';
    }
    canvas.addEventListener('webglcontextlost',()=>{ready=false;sprite.hidden=false;canvas.hidden=true});
    canvas.addEventListener('webglcontextrestored',()=>{ready=true;sprite.hidden=true;canvas.hidden=false});
  }
  init().catch(err=>{console.warn('3D 初始化失败，切换至八方向动画',err);canvas.hidden=true});
  function start(type){
    if(ready)return type==='jump'?rig.jump():rig.celebrate();
    if(action)return false;
    timer=0;action=type;return true;
  }
  return {
    head,
    jump:()=>start('jump'),celebrate:()=>start('cheer'),
    get elevation(){return ready?rig.elevation:air},
    update(t,dt,speed,heading,room){
      place=room;
      if(ready){rig.update(t,dt,speed,heading);view();return}
      if(!atlas.complete||!atlas.naturalWidth)return;
      yaw+=Math.atan2(Math.sin(heading-yaw),Math.cos(heading-yaw))*(1-Math.exp(-24*dt));
      const col=(Math.round(yaw*4/Math.PI)%8+8)%8;
      cycle+=dt*speed*7.72;
      const row=speed>.15?1+Math.floor(cycle)%4:0;
      timer+=dt;
      const u=timer/(action==='jump'?.56:.41);
      air=action?Math.max(0,4*u*(1-u))*(action==='jump'?.375:.2):0;
      if(u>=1)action='';
      const h=588/1.8, breathe=1+.007*Math.sin(t*2.6);
      const side=col*Math.PI/4;
      head.x=Math.sin(side)*(row?.08:.032)-(row===2?.04:row===4?-.04:0)*Math.cos(side);
      head.y=(row===2||row===4?1.02:1)*breathe+air;
      ctx.clearRect(0,0,384,588);
      ctx.drawImage(atlas,col*256,row*320,256,320,192-h*128/248,588*.905-h*(279/248*breathe+air),h*256/248,h*320/248*breathe);
    }
  };
}
