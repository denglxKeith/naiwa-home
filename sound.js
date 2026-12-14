// A gentle tune in 6/8. Each bar holds bass, chord, then [eighth, pitch, length] notes.
const score = [
  [43,[59,62,67],[[0,71,2.3],[3,69,.8],[4,67,1.7]]],
  [42,[57,62,66],[[0,69,3],[4,62,1],[5,64,.8]]],
  [40,[55,59,62],[[0,67,2.3],[2.5,71,1],[4,74,1.6]]],
  [38,[54,59,62],[[0,71,3.6]]],
  [36,[52,55,59],[[0,67,2],[2,64,.8],[3,62,1],[4,64,1.6]]],
  [35,[50,55,59],[[0,62,3.2],[4,59,1.3]]],
  [33,[52,55,60],[[0,60,1.7],[2,64,1.1],[4,69,1.6]]],
  [38,[54,57,64],[[0,66,3.4],[5,69,.75]]],
  [43,[59,62,67],[[0,71,1.5],[2,74,.9],[3,76,2.3]]],
  [42,[57,62,66],[[0,74,3.6],[4,69,1.1]]],
  [40,[55,59,62],[[0,71,1.8],[2,67,1],[4,64,1.9]]],
  [38,[55,59,62],[[0,62,3.8]]],
  [36,[52,55,59],[[0,64,1.7],[2,67,.9],[3,71,1.8]]],
  [33,[52,55,60],[[0,69,2.5],[3,67,1],[5,64,.85]]],
  [38,[54,57,62],[[0,62,1.8],[2,64,1],[3,66,2.6]]],
  [31,[50,55,59],[[0,67,4.4]]]
];
const rooms = {
  home:    { beat:.314, offset:0,  level:.83 },
  bedroom: { beat:.397, offset:-2, level:.63 },
  kitchen: { beat:.288, offset:2,  level:.81 },
  garden:  { beat:.332, offset:0,  level:.74 }
};
const hz = midi => 440 * 2 ** ((midi-69)/12);
const rand = (min,max) => min + (max-min) * Math.random();
const minGap = {walk:.183, tap:.065, jump:.18, land:.15, radio:1.3, reward:1.6};

export class AudioGame {
  constructor() {
    this.enabled=true;
    this.place='home';
    this.last={};
    this.playing=new Set();
    this.bar=0;
    this.onVisibility=()=>document.hidden ? this.pause() : this.run();
    document.addEventListener('visibilitychange',this.onVisibility);
  }

  unlock() {
    if (!this.enabled || document.hidden) return;
    if (!this.ctx) {
      const Context=window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      try {
        this.ctx=new Context();
        this.setup();
      } catch {
        this.ctx?.close().catch(()=>{});
        this.ctx=null;
        this.enabled=false;
        return;
      }
    }
    this.run();
  }

  setup() {
    const c=this.ctx;
    const gain=(level,out)=>{
      const node=c.createGain();
      node.gain.value=level;
      node.connect(out);
      return node;
    };
    const limiter=c.createDynamicsCompressor();
    limiter.threshold.value=-12;
    limiter.knee.value=8;
    limiter.ratio.value=8;
    limiter.attack.value=.004;
    limiter.release.value=.19;
    limiter.connect(c.destination);
    this.master=gain(0,limiter);
    this.mix=gain(1,this.master);
    this.music=gain(1,this.mix);
    this.effects=gain(1,this.mix);

    // A tiny, decaying room reflection, with no repeating audio loop or feedback.
    const buffer=seconds=>c.createBuffer(1,Math.floor(c.sampleRate*seconds),c.sampleRate);
    this.noise=buffer(1.5);
    const random=this.noise.getChannelData(0);
    for(let i=0;i<random.length;i++) random[i]=rand(-1,1);
    const ir=buffer(.72);
    const data=ir.getChannelData(0);
    for(let i=Math.floor(c.sampleRate*.019);i<data.length;i++)
      data[i]=random[i]*(1-i/data.length)**3;
    const reflection=c.createConvolver();
    reflection.buffer=ir;
    const damp=c.createBiquadFilter();
    damp.type='lowpass';
    damp.frequency.value=3700;
    this.mix.connect(damp);
    damp.connect(reflection);
    reflection.connect(gain(.22,this.master));

    // Harmonic profiles for the thumb piano, finger-picked strings and wooden taps.
    const wave=(...partials)=>c.createPeriodicWave(new Float32Array(partials.length+1),
      new Float32Array([0,...partials]));
    this.voices={
      key:wave(1,.16,.06,.014,.02),
      pluck:wave(1,.26,.14,.07,.03,.01),
      hollow:wave(1,.06,.20,.04,.018)
    };
  }

  enable(value) {
    this.enabled=!!value;
    if (!this.enabled) this.pause();
    else if(this.ctx) this.run();
    else if(window.navigator?.userActivation?.isActive) this.unlock();
  }
  room(id) {
    if (!Object.hasOwn(rooms,id) || id===this.place) return;
    this.place=id;
    this.bar={home:0,bedroom:12,kitchen:8,garden:4}[id];
    if (this.ctx) {
      this.next=this.ctx.currentTime+.58;
      this.ambient=this.next+rand(.4,2);
      this.duck(.46);
      for(const n of this.playing) if(n.isMusic) n.stop(this.ctx.currentTime+.16);
    }
  }
  run() {
    if (!this.enabled || document.hidden || !this.ctx) return;
    const c=this.ctx;
    if(c.state!=='running') c.resume().catch(()=>{});
    if(this.timer) return;
    const t=c.currentTime;
    this.master.gain.setTargetAtTime(.78,t,.035);
    this.next=t+.2;
    this.ambient=t+rand(2,5);
    this.timer=setInterval(()=>this.playBar(),115);
    this.playBar();
  }
  pause() {
    if (!this.ctx) return;
    clearInterval(this.timer);
    this.timer=null;
    this.master.gain.setValueAtTime(0,this.ctx.currentTime);
    for(const n of this.playing) n.stop();
    this.playing.clear();
    this.last={};
    this.ctx.suspend().catch(()=>{});
  }
  dispose() {
    document.removeEventListener('visibilitychange',this.onVisibility);
    this.pause();
    this.ctx?.close().catch(()=>{});
    this.ctx=null;
  }
  duck(seconds) {
    const t=this.ctx.currentTime, v=this.music.gain;
    v.cancelScheduledValues(t);
    v.setTargetAtTime(.16,t,.034);
    v.setTargetAtTime(1,t+seconds,.32);
  }

  voice(source,at,length,volume,attack,pan,output,filter=null) {
    const c=this.ctx, env=c.createGain(), gain=env.gain;
    gain.setValueAtTime(0,at);
    gain.linearRampToValueAtTime(volume,at+attack);
    gain.exponentialRampToValueAtTime(.00006,at+length);
    gain.linearRampToValueAtTime(0,at+length+.015);
    if(filter) { source.connect(filter); filter.connect(env); }
    else source.connect(env);
    let stereo;
    if(pan && c.createStereoPanner) {
      stereo=c.createStereoPanner();
      stereo.pan.value=pan;
      env.connect(stereo);
      stereo.connect(output);
    } else env.connect(output);
    source.isMusic=output===this.music;
    this.playing.add(source);
    source.onended=()=>{
      this.playing.delete(source);
      source.disconnect(); filter?.disconnect(); env.disconnect(); stereo?.disconnect();
    };
    source.start(at);
    source.stop(at+length+.025);
  }
  ping(at,f,length,volume,kind='key',pan=0,to=0,bus=this.effects,attack=.009) {
    const osc=this.ctx.createOscillator();
    if(this.voices[kind]) osc.setPeriodicWave(this.voices[kind]);
    else osc.type='sine';
    osc.frequency.setValueAtTime(f,at);
    if(to) osc.frequency.exponentialRampToValueAtTime(to,at+length*.63);
    this.voice(osc,at,length,volume,attack,pan,bus);
  }
  hiss(at,freq,length,volume,pan=0,attack=.008) {
    const c=this.ctx, src=c.createBufferSource(), filter=c.createBiquadFilter();
    src.buffer=this.noise;
    src.loop=true;
    src.playbackRate.value=rand(.78,1.15);
    filter.type='bandpass';
    filter.Q.value=.75;
    filter.frequency.value=freq;
    this.voice(src,at,length,volume,attack,pan,this.effects,filter);
  }

  playBar() {
    const now=this.ctx.currentTime;
    if(this.next < now+.19) {
      const {beat,offset,level}=rooms[this.place];
      const n=this.bar%score.length;
      const [bass,chord,notes]=score[n];
      const sleepy=this.place==='bedroom';
      const start=Math.max(now+.015,this.next);
      const play=(pitch,position,duration,vol,voice,pan)=>{
        this.ping(start+position*beat+rand(.002,.016),hz(pitch+offset),
          duration*beat,vol*level*rand(.9,1.03),voice,pan,0,this.music,sleepy ? .034 : .018);
      };
      play(bass,0,5.8,.074,'key',-.11);
      const variation=Math.floor(this.bar/16)%2;
      const pattern=variation ? [0,2,1,2] : [1,0,2,1];
      pattern.forEach((j,i)=>{
        if(i===3 && (n%4===3 || sleepy)) return;
        play(chord[j], [0,1,3,4][i], 3.4, .033, sleepy?'key':'pluck', i%2 ? .20 : -.22);
      });
      if(!variation || n%4<2) {
        for(const [note,pitch,duration] of notes) {
          play(pitch,note,duration+2,.064,'key',.07);
          if(note===0 && n%2===0) play(pitch+12,note,.98,.009,'sine',.13);
        }
      }
      // Leave a short silence after each cadence.
      this.next=start+beat*(n===15 ? 12 : 6);
      this.bar++;
    }
    if(now>this.ambient) {
      const outdoors=this.place==='garden';
      this.ambient=now+(outdoors ? rand(6,13) : rand(13,25));
      const side=rand(-.75,.75);
      if(outdoors || (this.place==='home' && Math.random()<.65)) {
        const volume=outdoors ? .017 : .009, f=rand(1300,1800);
        this.ping(now,f,.18,volume,'sine',side,f*1.33,this.effects,.046);
        this.ping(now+.16,f*1.21,.27,volume*.84,'sine',side,f*.86,this.effects,.05);
        this.hiss(now,680,2.5,.032,side,.8);
      } else if(this.place==='kitchen') {
        this.ping(now,570,.12,.016,'sine',-.3,780);
        this.ping(now+.18,390,.16,.024,'sine',-.3,660);
      } else {
        this.hiss(now,480,3.4,.027,side,1.1);
      }
    }
  }

  sfx(name) {
    if(!this.enabled || !this.ctx || document.hidden) return;
    const t=this.ctx.currentTime;
    if(t-this.last[name] < (minGap[name] ?? .115)) return;
    this.last[name]=t;
    const note=(time,pitch,length,amp=.105,voice='key')=>{
      this.ping(t+time,hz(pitch+rooms[this.place].offset),length,amp,voice);
    };
    const tune=(sequence,speed,level=.103,voice='key')=>{
      for(const [i,n] of sequence.entries()) if(n) note(i*speed,n,.75,level,voice);
    };
    switch(name) {
      case 'tap':
        this.ping(t,560,.11,.065,'hollow',0,750);
        break;
      case 'walk': {
        const step=rand(120,172);
        this.ping(t,step,.105,.044,'hollow',0,step*.56);
        this.hiss(t,this.place==='garden'?1800:730,.13,.03);
        break;
      }
      case 'jump':
        this.ping(t,270,.34,.109,'hollow',0,800);
        this.ping(t+.065,395,.26,.031,'key',0,960);
        break;
      case 'land':
        this.ping(t,205,.2,.105,'hollow',0,74);
        this.hiss(t,510,.26,.063);
        break;
      case 'found':
        this.duck(.51);
        tune([74,79,83,86],.078);
        break;
      case 'reward':
        this.duck(1.8);
        tune([67,71,74,79,83,86,0,83,0,88,86],.126);
        for(const p of [55,62,67,71,74]) note(1.24,p,1.9,.055);
        break;
      case 'door':
        this.ping(t,348,.1,.068,'pluck',0,180);
        this.hiss(t+.03,870,.32,.065);
        this.ping(t+.16,162,.29,.13,'hollow',0,89);
        note(.23,79,.93,.061);
        break;
      case 'radio':
        this.duck(2.34);
        this.hiss(t,1360,.22,.074);
        tune([67,0,71,74,0,76,74,0,71,0,69,71,0,67],.153,.095,'pluck');
        for(const [i,p] of [43,48,50,43].entries()) note(.153*i*4,p,.8,.099);
        break;
      case 'soup': case 'water': {
        const soup=name==='soup';
        this.hiss(t,soup?2100:1350,1.21,.055,.12,.24);
        for(let i=0;i<7;i++) {
          const f=rand(350,785)*(soup ? .69 : 1);
          this.ping(t+i*rand(.105,.146),f,.2,.061,'sine',rand(-.17,.17),f*1.63,this.effects,.028);
        }
        break;
      }
      case 'chomp':
        for(const i of [0,.16]) {
          this.hiss(t+i,2100,.15,.106);
          this.ping(t+i,rand(210,270),.13,.08,'hollow',0,121);
        }
        break;
      case 'sleep':
        tune([74,71,67],.259,.057);
        this.hiss(t,460,1.53,.041,0,.48);
        break;
      case 'letter': case 'rustle':
        this.hiss(t,1860,.36,.082,-.1,.075);
        this.hiss(t+.18,1260,.44,.064,.13,.08);
        if(name==='letter') note(.27,76,.71,.055);
        break;
      case 'chime':
        tune([79,86,90],.146,.068,'sine');
        break;
    }
  }
}
