import { GPU } from '../vendor/tidewater/src/engine/gpu/GPU.js';
import { G } from '../vendor/tidewater/src/core/Globals.js';
import { FrameTimer } from './FrameTimer.js';
import {installRouteInput, takeRouteInput} from './RouteInput.js';
import {VisitorGuide} from '../creek/VisitorGuide.js';
import {RegionMap} from '../creek/RegionMap.js';
import buildInfo from './build-info.json';
import {bindSceneReport} from './SceneReport.js';
import {bindSampleInspection,sampleState} from './SampleInspection.js';
import {bindRevisionRoutes,prepareRevisionRoute,applyRevisionTick} from './RevisionRoutes.js';
import {setPteranodonReview} from '../museum/PteranodonReview.js';

const quantile = (a, q) => { const v = a.slice().sort((a, b) => a - b); return v.length ? v[Math.floor((v.length - 1) * q)] : null; };
const pause = ms => new Promise(r => setTimeout(r, ms));
export class NativeRuntime {
  constructor(app, kind) {
    this.app = app; this.kind = kind; this.phase = 'loading'; this.running = false;
    this.events = []; this.callbacks = []; this.frames = []; this.errors = []; this.recording = false;
    this.timer = new FrameTimer(); this.loadedAt = null; this.lastCallback = null; this.lastSubmit = null;
    this.inFlight = 0; this.maximumInFlight = 2; this.targetFps = 60;
    this.cpu = {}; this.lastFrame = null; this.cancelled = false; this.lost = false;
    this.loaderStarted = performance.now();
    if (kind === 'museum-creek' && new URLSearchParams(location.search).get('debug') === '1') {
      document.body.classList.add('debug-ui');
    }
    installRouteInput(this);
    bindSceneReport(this,buildInfo);
    bindSampleInspection(this,buildInfo);
    bindRevisionRoutes(this);
    const reportError = console.error.bind(console);
    console.error = (...args) => { reportError(...args); this.fail(args.map(x => x?.message ?? String(x)).join(' ')); };
    const hudToggle=document.querySelector('#hud-toggle');if(hudToggle)hudToggle.onclick=()=>{const collapsed=document.body.classList.toggle('hud-collapsed');hudToggle.textContent=collapsed?'展开导览':'收起导览';hudToggle.setAttribute('aria-expanded',String(!collapsed));hudToggle.setAttribute('aria-label',collapsed?'展开导览面板':'收起导览面板');};
    const envPill=document.querySelector('#env-pill');
    if(envPill)envPill.onclick=()=>{
      if(document.body.classList.contains('hud-collapsed'))hudToggle?.click();
      const panel=document.querySelector('.env-panel');
      if(panel){
        panel.scrollIntoView({block:'nearest',behavior:'smooth'});
        panel.classList.remove('env-highlight');
        void panel.offsetWidth;
        panel.classList.add('env-highlight');
        clearTimeout(this._envHighlightTimer);
        this._envHighlightTimer=setTimeout(()=>panel.classList.remove('env-highlight'),1400);
      }
      document.querySelector('#weather-mode')?.focus({preventScroll:true});
    };
    for(const id of ['inspection','raw-diagnostics'])document.querySelector('#'+id)?.addEventListener('toggle',()=>this.publish());
    document.querySelector('#pause').onclick = () => { if (this.running) this.stop('user'); else if (!this.routeOwnsInput) this.resume(); };
    document.querySelector('#capture').onclick = () => this.saveObservation();
    document.querySelector('#measure').onclick = () => this.measure().catch(e => { if (!e.timingSaveFailed) this.fail(e); });
    const video=document.querySelector('#record-video');if(video)video.onclick=()=>this.recordVideo().catch(error=>{this.videoResult={status:'failed',message:String(error)};this.event('video-unavailable',{message:String(error)});this.publish();document.querySelector('#status').textContent='本次录像未保存 · '+error.message;});
    document.querySelector('#cancel').onclick = () => { this.cancelled = true; this.stop('loading cancelled'); this.app.disposeFauna?.(); GPU.device?.destroy(); };
    document.querySelector('#scale').onchange = event => {
      if (this.phase !== 'ready' || this.recording || this.measuring || this.walkingSample || this.recordingVideo) return;
      if (this.app.waterBudget) this.app.waterBudget.setQuality(event.target.value);
      else this.app.setRenderScale(Number(event.target.value));
      this.resetHistory();
      this.event('scale', { value: this.app.settings.renderScale }); this.publish();
    };
    const density=document.querySelector('#output-density');if(density)density.onchange=()=>{if(this.phase!=='ready'||this.measuring||this.recordingVideo||this.recordingAudio)return;const value=Number(density.value);if(this.app.waterBudget)this.app.waterBudget.setOutputDensity(value);else this.app.engine.setRenderScale(value);this.resetHistory();this.event('output-density',{value});this.resume();this.publish();};
    for (const button of document.querySelectorAll('[data-animal]')) button.onclick = () => { if (this.recording || this.measuring || this.walkingSample) return; app.animals?.lookAt(button.dataset.animal); this.resetHistory(); if (this.phase === 'ready') this.resume(); };
    document.querySelector('#walk').onclick = () => { if (this.phase !== 'ready' || this.recording || this.measuring || this.walkingSample) return; app.freeCam = false; app.dropPlayerAtCamera(); this.resetHistory(); this.event('native-ground-walk'); this.resume(); };
    const fly=document.querySelector('#fly');if(fly)fly.onclick=()=>{if(this.phase!=='ready'||this.recording||this.measuring||this.walkingSample)return;app.setFreeCam(!app.freeCam);this.event('free-flight',{enabled:app.freeCam});this.resume();};
    const region=document.querySelector('#region-place');if(region)region.onchange=()=>{if(this.phase!=='ready'||this.measuring||this.recordingVideo)return;app.showLandmark(region.value);this.syncEnvironmentUI();this.clearInput();this.resetHistory();this.resume();};
    const light=document.querySelector('#light-time');if(light)light.onchange=()=>{if(this.phase!=='ready'||this.measuring||this.recordingVideo||light.value==='custom')return;if(app.worldEnv)app.worldEnv.setTimeMode(light.value==='auto'?'auto':'manual',light.value==='auto'?null:Number(light.value),{immediate:true});else{app.settings.timeOfDay=light.value==='auto'?(app.islandVisits?.[app.currentLandmark]?.time??12.6):Number(light.value);app.updateSun();}this.syncEnvironmentUI();this.resetHistory();this.event('light-time',{mode:light.value,hour:app.settings.timeOfDay});this.resume();};
    const timeSlider=document.querySelector('#time-slider');
    if(timeSlider){
      const startScrub=()=>{if(this.phase!=='ready'||this.measuring||this.recordingVideo)return;app.worldEnv?.beginTimeScrub?.();if(!this.running)this.resume();};
      const endScrub=()=>{if(this.phase!=='ready'||this.measuring||this.recordingVideo)return;if(!app.worldEnv?.timeScrubbing&&!app.worldEnv?._pendingHillSettle)return;app.worldEnv?.endTimeScrub?.();this.syncEnvironmentUI();this.event('time-slider',{hour:app.settings.timeOfDay});};
      timeSlider.addEventListener('pointerdown',startScrub);
      timeSlider.addEventListener('input',()=>{
        if(this.phase!=='ready'||this.measuring||this.recordingVideo)return;
        const hour=Number(timeSlider.value);
        if(app.worldEnv)app.worldEnv.setTimeOfDay(hour,{scrubbing:true});
        else{app.settings.timeOfDay=hour;app.updateSun();}
        this.syncEnvironmentUI({skipSlider:true});
        if(!this.running)this.resume();
      });
      timeSlider.addEventListener('change',endScrub);
      timeSlider.addEventListener('pointerup',endScrub);
      timeSlider.addEventListener('pointercancel',endScrub);
      timeSlider.addEventListener('keyup',endScrub);
      const endWindowScrub=()=>{if(app.worldEnv?.timeScrubbing)endScrub();};
      timeSlider.addEventListener('blur',endWindowScrub);
      window.addEventListener('pointerup',endWindowScrub);
      window.addEventListener('pointercancel',endWindowScrub);
      window.addEventListener('blur',endWindowScrub);
    }
    const weatherSelect=document.querySelector('#weather-mode');
    if(weatherSelect)weatherSelect.onchange=()=>{
      if(this.phase!=='ready'||this.measuring||this.recordingVideo)return;
      app.worldEnv?.setWeather?.(weatherSelect.value,{immediate:false});
      this.syncEnvironmentUI();
      this.event('weather-mode',{mode:weatherSelect.value,resolved:app.worldEnv?.resolvedWeatherId??null});
      if(!this.running)this.resume();
      this.publish();
    };
    const timeAdvance=document.querySelector('#time-advance');
    if(timeAdvance)timeAdvance.onclick=()=>{
      if(this.phase!=='ready'||this.measuring||this.recordingVideo)return;
      const playing=app.worldEnv?.toggleTimePlaying?.()??false;
      this.syncEnvironmentUI();
      this.event('time-advance',{playing});
      if(playing&&!this.running)this.resume();
      this.publish();
    };
    const speed=document.querySelector('#flight-speed');if(speed)speed.onchange=()=>{app.fly.speed=Number(speed.value);app.fly.velocity.set(0,0,0);this.event('flight-speed',{metresPerSecond:app.fly.speed,shiftMultiplier:6});this.publish();};
    const duration=document.querySelector('#duration');if(duration)duration.onchange=()=>{if(this.running){this.deadline=Number(duration.value)>0?performance.now()+Number(duration.value)*1000:Infinity;}this.event('observation-duration',{seconds:Number(duration.value)});this.publish();};
    const waterDebug=document.querySelector('#water-debug');if(waterDebug)waterDebug.onchange=()=>{if(this.phase!=='ready'||this.recording||this.measuring||this.walkingSample)return;for(const m of [app.water?.material,app.oceanMaterial])if(m?.debugMode)m.debugMode.value=Number(waterDebug.value);this.resetHistory();this.event('water-debug',{mode:Number(waterDebug.value)});this.publish();};
    const wingReview=document.querySelector('#pteranodon-review');if(wingReview)wingReview.onchange=()=>{if(this.phase!=='ready'||this.recording||this.measuring||this.walkingSample||this.recordingVideo)return;this.pteranodonReview=setPteranodonReview(app,wingReview.value);this.resetHistory();this.resume();this.event('pteranodon-review',this.pteranodonReview);this.publish();};
    for(const [id,apply] of [['grass-reuse',v=>{app.vegetation.grass.review.fields.enabled.value=v;}],['sample-ground-cover',v=>{app.creekData.appearance.review.fields.patchCover.value=v;}],['water-reuse',v=>{for(const m of [app.water?.material,app.oceanMaterial])m.depthReview.fields.skyReuse.value=v;}]]){const e=document.querySelector('#'+id);if(e)e.onchange=()=>{if(this.phase!=='ready'||this.measuring||this.recordingVideo)return;apply(e.checked?1:0);this.resetHistory();this.resume();this.event('work-reuse',{id,enabled:e.checked});this.publish();};}
    const grassDistance=document.querySelector('#grass-distance');if(grassDistance)grassDistance.onchange=()=>{if(this.phase!=='ready'||this.measuring||this.recordingVideo||this.recordingAudio||this.walkingSample)return;app.vegetation?.grass?.setFarRange(Number(grassDistance.value));this.resetHistory();this.event('grass-distance',{metres:Number(grassDistance.value)});this.resume();this.publish();};
    const grassVisible=document.querySelector('#grass-visible');if(grassVisible)grassVisible.onchange=()=>{app.vegetation?.grass?.setVisible(grassVisible.checked);this.resetHistory();this.publish();};
    const boundsAudit=document.querySelector('#grass-bounds-audit');if(boundsAudit)boundsAudit.onchange=()=>{app.vegetation?.grass?.setBoundsAudit(boundsAudit.checked);this.publish();};
    const oldBounds=document.querySelector('#grass-legacy-bounds');if(oldBounds)oldBounds.onchange=()=>{app.vegetation?.grass?.setLegacyBounds(oldBounds.checked);this.resetHistory();this.publish();};
    const oldCloudShadow=document.querySelector('#cloud-legacy-centre');if(oldCloudShadow)oldCloudShadow.onchange=()=>{app.clouds?.setLegacyShadowRecentre(oldCloudShadow.checked);this.resetHistory();this.publish();};
    const cloudShadow=document.querySelector('#cloud-shadow-visible');if(cloudShadow)cloudShadow.onchange=()=>{if(app.worldEnv)app.worldEnv.setCloudShadowUserEnabled(cloudShadow.checked);else if(app.clouds?.shadowStrength)app.clouds.shadowStrength.value=cloudShadow.checked ? .85 : 0;this.resetHistory();this.publish();};
    const inlandBedLegacy=document.querySelector('#inland-bed-legacy');if(inlandBedLegacy)inlandBedLegacy.onchange=()=>{app.terrain.review.fields.inlandBedLegacy.value=inlandBedLegacy.checked?1:0;this.resetHistory();this.resume();this.publish();};
    const bedDebug=document.querySelector('#bed-debug');if(bedDebug)bedDebug.onchange=()=>{app.terrain.review.fields.bedDebug.value=Number(bedDebug.value);this.resetHistory();this.resume();this.publish();};
    const hillShadow=document.querySelector('#hill-shadow-visible');if(hillShadow)hillShadow.onchange=()=>{app.terrainGPU.hillShadowEnabled=hillShadow.checked;app.terrainGPU.uSunBaked.value=hillShadow.checked?1:0;this.resetHistory();this.resume();this.publish();};
    for(const id of ['review-terrain-visible','review-sample-landmarks','review-breaker-lips']){const e=document.querySelector('#'+id);if(e)e.onchange=()=>{const object=id==='review-terrain-visible'?app.terrain?.mesh:id==='review-sample-landmarks'?app.sampleDetails:app.breakers?.mesh;if(object){if(id==='review-sample-landmarks')object.reviewVisible=e.checked;else if(id==='review-breaker-lips')app.reviewBreakerLips=e.checked;else object.visible=e.checked;}this.resetHistory();this.resume();this.event('geometry-isolation',{id,visible:e.checked});this.publish();};}
    const terrainShadow=document.querySelector('#terrain-shadow-cast');if(terrainShadow)terrainShadow.onchange=()=>{app.terrain.mesh.castShadow=terrainShadow.checked;this.resetHistory();this.resume();this.publish();};
    const habitatLegacy=document.querySelector('#habitat-legacy-water');if(habitatLegacy)habitatLegacy.onchange=()=>{app.creekData.appearance.review.fields.legacyWater.value=habitatLegacy.checked?1:0;this.resetHistory();this.resume();this.publish();};
    for(const id of ['ground-snow','ground-bump','ground-filtered']){const e=document.querySelector('#'+id);if(e)e.onchange=()=>{const key=id.slice(7);if(app.terrain?.review)app.terrain.review.fields[key].value=e.checked?1:0;this.resetHistory();this.resume();this.publish();};}
    const reefVisible=document.querySelector('#reef-visible');if(reefVisible)reefVisible.onchange=()=>{app.shelfReef.enabled=reefVisible.checked;this.resetHistory();this.resume();this.publish();};
    const seabedLegacy=document.querySelector('#seabed-legacy');if(seabedLegacy)seabedLegacy.onchange=()=>{if(app.terrain?.review)app.terrain.review.fields.seabedLegacy.value=seabedLegacy.checked?1:0;this.resetHistory();this.resume();this.publish();};
    const surfWindowLegacy=document.querySelector('#surf-window-legacy');if(surfWindowLegacy)surfWindowLegacy.onchange=()=>{app.shoreSim.presentation.fields.legacy.value=surfWindowLegacy.checked?1:0;this.resetHistory();this.resume();this.publish();};
    const shoreLegacy=document.querySelector('#shore-legacy');if(shoreLegacy)shoreLegacy.onchange=()=>{app.oceanSurface.shoreReview.fields.legacy.value=shoreLegacy.checked?1:0;this.resetHistory();this.resume();this.publish();};
    const caustics=document.querySelector('#caustics-visible');if(caustics)caustics.onchange=()=>{if(app.caustics)app.caustics.params.fields.strength.value=caustics.checked ? .75 : 0;this.resetHistory();this.resume();this.publish();};
    for(const [id,key] of [['ocean-visible','reviewOcean'],['inland-visible','reviewInland']]){const e=document.querySelector('#'+id);if(e)e.onchange=()=>{app[key]=e.checked;this.resetHistory();this.publish();};}
    const medium=document.querySelector('#medium-visible');if(medium)medium.onchange=()=>{if(app.underwater)app.underwater.enabled.value=medium.checked?1:0;this.resetHistory();this.publish();};
    const riverRipples=document.querySelector('#river-ripples');if(riverRipples)riverRipples.onchange=()=>{app.water.surface.params.fields.rippleScale.value=riverRipples.checked?1:0;this.resetHistory();this.resume();this.publish();};
    const riverSSR=document.querySelector('#river-ssr');if(riverSSR)riverSSR.onchange=()=>{if(this.phase!=='ready')return;app.water.material.params.ssr.value=riverSSR.checked?1:0;this.resetHistory();this.publish();};
    const inlandPathLegacy=document.querySelector('#inland-path-legacy');if(inlandPathLegacy)inlandPathLegacy.onchange=()=>{app.water.material.depthReview.fields.pathLegacy.value=inlandPathLegacy.checked?1:0;this.resetHistory();this.resume();this.publish();};
    const legacyDepth=document.querySelector('#legacy-ocean-depth');if(legacyDepth)legacyDepth.onchange=()=>{if(this.measuring||this.recording)return;app.oceanMaterial.depthReview.fields.pixelDepth.value=legacyDepth.checked?0:1;this.resetHistory();this.event('sea-depth-review',{pixelDepth:!legacyDepth.checked});this.publish();};
    const aaReview=document.querySelector('#aa-review');if(aaReview)aaReview.onchange=()=>{if(this.phase!=='ready'||this.recordingVideo||this.measuring)return;app.post.aaMode=aaReview.value;this.resetHistory();this.resume();this.event('aa-review',{mode:aaReview.value});this.publish();};
    const sharpenReview=document.querySelector('#sharpen-review');if(sharpenReview)sharpenReview.onchange=()=>{if(this.phase!=='ready'||this.recordingVideo||this.measuring)return;app.post.params.sharpen.value=Number(sharpenReview.value);this.resetHistory();this.resume();this.event('sharpen-review',{value:app.post.params.sharpen.value});this.publish();};
    const fixedPost=document.querySelector('#fixed-post');if(fixedPost)fixedPost.onchange=()=>{if(this.phase!=='ready'||this.recordingVideo||this.measuring)return;app.post.autoExposure.enabled.value=fixedPost.checked?0:1;app.post.params.grain.value=fixedPost.checked?0:.012;this.resetHistory();this.resume();this.event('post-review',{fixed:fixedPost.checked});this.publish();};
    const canopyReview=()=>{if(this.phase!=='ready'||this.recording||this.measuring||this.walkingSample||this.recordingVideo)return;app.vegetation?.setReview?.({coverage:document.querySelector('#canopy-coverage')?.value??.5,shade:document.querySelector('#canopy-shade')?.value??0,mode:document.querySelector('#canopy-mode')?.value??0,wind:document.querySelector('#canopy-wind')?.checked??true,parallax:document.querySelector('#canopy-parallax')?.checked??false,thinning:document.querySelector('#canopy-thinning')?.checked??false,solo:document.querySelector('#canopy-solo')?.checked??false,shadows:document.querySelector('#canopy-shadows')?.checked??true});this.resetHistory();this.event('canopy-review');this.publish();};
    for(const id of ['canopy-coverage','canopy-shade','canopy-mode','canopy-parallax','canopy-wind','canopy-thinning','canopy-solo','canopy-shadows']){const element=document.querySelector('#'+id);if(element)element.onchange=canopyReview;}
    document.querySelector('#walk-sample').onclick = () => this.walkSample().catch(e => this.fail(e));
    for (const button of document.querySelectorAll('[data-place], [data-water-view]')) button.onclick = () => {
      if (this.phase !== 'ready' || this.recording || this.measuring || this.walkingSample) return;
      try {
        if (button.dataset.place) app.showLandmark?.(button.dataset.place);
        else app.waterView?.(button.dataset.waterView);
        this.syncEnvironmentUI();
        this.resetHistory(); this.event('viewpoint', { place: button.dataset.place ?? button.dataset.waterView }); this.resume();
      } catch (error) { this.fail(error); }
    };
    const shelfReport=document.querySelector('#shelf-report');if(shelfReport)shelfReport.onclick=async()=>{if(this.phase!=='ready'||this.recording||this.measuring||this.recordingVideo)return;await this.save('acceptance',{kind:'continuous-shelf-depth-audit',build:buildInfo,coast:app.creekData.cove.continuous.audit,state:this.state()});document.querySelector('#status').textContent='环岛岸线与水深剖面已保存';};
    const coastPlace=document.querySelector('#coast-place');if(coastPlace)coastPlace.onchange=()=>{if(this.phase!=='ready'||this.recording||this.measuring||this.recordingVideo)return;app.showLandmark(coastPlace.value);this.syncEnvironmentUI();this.resetHistory();this.resume();};
    const sound=document.querySelector('#sea-sound');if(sound)sound.onclick=async()=>{if(this.phase!=='ready'||this.measuring||this.recording)return;if(!this.running)this.resume();await app.audio.toggle();this.event('sea-sound',{requested:app.audio.choice});this.publish();};
    const forestAir=document.querySelector('#forest-air');if(forestAir)forestAir.onchange=()=>{app.haze?.setLocalEnabled(forestAir.checked);if(app.airMotes)app.airMotes.active=forestAir.checked;this.resetHistory();this.resume();};
    const lifeVisible=document.querySelector('#life-visible');if(lifeVisible)lifeVisible.onchange=()=>{if(app.life){app.life.enabled=lifeVisible.checked;this.resetHistory();this.resume();}};
    const volume=document.querySelector('#sound-volume');if(volume)volume.oninput=()=>{app.audio?.setMasterVolume(Number(volume.value));this.publish();};
    const audioRecord=document.querySelector('#record-audio');if(audioRecord)audioRecord.onclick=async()=>{if(this.recordingAudio||this.recording||this.measuring||this.recordingVideo||this.walkingSample)return;this.recordingAudio=true;audioRecord.disabled=true;document.querySelector('#inspection')?.removeAttribute('open');try{const data=await app.audio.record(Number(document.querySelector('#audio-length')?.value??20),document.querySelector('#audio-scope')?.value??'mix');await this.save('audio',{...data,build:buildInfo,scene:this.state()});}catch(error){document.querySelector('#status').textContent=error.message;}finally{this.recordingAudio=false;audioRecord.disabled=false;}};
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.stop('hidden'); });
    window.addEventListener('blur', () => { if (this.phase === 'ready') this.stop('blur'); });
    window.addEventListener('keydown', event => {
      if (this.phase !== 'ready' || document.querySelector('#wildlife-directory[open]')) return;
      if (event.code === 'Escape' && this.running) this.stop('escape');
      if (event.code === 'KeyD' && event.shiftKey && !event.repeat && !event.isComposing && !event.ctrlKey && !event.metaKey && !event.altKey
          && !event.target?.closest?.('input, select, textarea, [contenteditable="true"]')) {
        event.preventDefault();
        this.app.input?.keys.delete('KeyD');
        document.body.classList.toggle('debug-ui');
        this.publish();
        return;
      }
      if (event.code !== 'KeyG' || event.repeat || event.isComposing || event.ctrlKey || event.metaKey || event.altKey
          || event.target?.closest?.('input, select, textarea, [contenteditable="true"]') || this.routeOwnsInput) return;
      const open = document.querySelector('#wildlife-open');
      if (open && !open.disabled) { event.preventDefault(); open.click(); }
    });
    window.addEventListener('pagehide', event => { this.stop('pagehide'); if (!event.persisted) this.app.disposeFauna?.(); });
    document.addEventListener('pointerlockchange', () => {
      const locked = document.pointerLockElement === this.app.engine?.domElement;
      const released = this.wasLocked && !locked;
      this.wasLocked = locked && !this.routeOwnsInput;
      const hint=document.querySelector('#pointer-note');if(locked&&hint)hint.hidden=true;
      this.event('pointer-lock', { locked });
      // A lock requested by the visitor before a timed route may arrive during its warmup.
      if (locked && this.routeOwnsInput) document.exitPointerLock();
      else if (released && this.running && !this.routeOwnsInput && !document.querySelector('#wildlife-directory[open]')) this.stop('pointer-unlocked');
      else this.publish();
    });
    document.addEventListener('pointerlockerror', () => {
      // A browser can briefly reject re-locking immediately after Esc. Keep
      // rendering and allow another explicit click or the native drag gesture.
      this.event('pointer-lock-rejected');
      const hint = document.querySelector('#pointer-note');
      if (hint) {
        hint.textContent = '按住画面拖动即可环顾，稍后也可再点击锁定鼠标。';
        hint.hidden = false;
        clearTimeout(this.pointerHintTimeout);
        this.pointerHintTimeout = setTimeout(() => { hint.hidden = true; }, 6500);
      }
    });
    window.addEventListener('error', event => this.fail(event.error ?? event.message));
    window.addEventListener('unhandledrejection', event => this.fail(event.reason));
    this._loop = t => this.loop(t);
    this.raf = requestAnimationFrame(this._loop);
  }
  event(kind, detail = {}) { this.events.push({ at: performance.now(), kind, ...detail }); }
  renderSceneStill(){
    const start=performance.now();this.app.frame(0);this.inFlight++;
    GPU.queue.onSubmittedWorkDone().then(()=>this.inFlight--,error=>{this.inFlight--;this.fail(error);});
    this.lastFrame={t:start,frame:GPU.frame,interval:0,dt:0,worldTime:G.time.value,camera:this.app.camera.position.toArray(),quaternion:this.app.camera.quaternion.toArray(),cpuFrameMs:performance.now()-start,captureOnly:true};
  }
  progress(p, text) {
    this.event('load-stage',{progress:p, label:text});
    if (this.cancelled || this.lost || this.errors.length) throw Error('Native scene loading cancelled or failed');
    if (performance.now() - this.loaderStarted > 180000) throw Error('Native scene loading exceeded 180 seconds');
    document.querySelector('#status').textContent = `${Math.round(p * 100)}% · ${text}`;
    const progress = document.querySelector('#arrival-progress');
    if (progress) {
      progress.value = Math.round(p * 100);
      document.querySelector('#arrival-status').textContent = text;
    }
    this.attachDevice();
  }
  attachDevice() {
    if (!GPU.device || this.observedDevice) return;
    this.observedDevice = GPU.device;
    GPU.device.addEventListener('uncapturederror', event => this.fail(event.error?.message ?? 'WebGPU validation error'));
    GPU.device.lost.then(info => { this.lost = true; this.fail(`WebGPU device lost: ${info.message}`); });
  }
  track(object, method, label) {
    if (!object || typeof object[method] !== 'function') return;
    const original = object[method];
    object[method] = (...args) => {
      const start = performance.now();
      try { return original.apply(object, args); }
      finally { this.cpu[label] = (this.cpu[label] ?? 0) + performance.now() - start; }
    };
  }
  ready() {
    if (this.errors.length || this.cancelled) throw Error('Native initialization failed; inspect saved errors');
    if(this.kind==='museum-creek')document.body.dataset.visitPhase='ready';
    this.phase = 'ready'; this.loadedAt = performance.now(); this.attachDevice();
    this.restoreSampleComparison?.();
    this.app.engine.domElement.addEventListener('click', () => {
      if (this.recording || this.measuring || this.walkingSample) return;
      if (!this.running) { this.clearInput(); this.event('canvas-reenter'); this.resume(); }
    });
    const enter = document.querySelector('#enter-scene');
    if (enter) enter.onclick = () => {
      if (this.recording || this.measuring || this.walkingSample) return;
      this.clearInput(); this.resume(); this.app.input.requestLock();
    };
    for (const [key, method, label] of [
      ['animals', 'update', 'animals'], ['player', 'update', 'navigation'], ['fly', 'update', 'flyCamera'],
      ['terrain', 'update', 'terrain'], ['vegetation', 'update', 'vegetation'], ['debris', 'update', 'debris'],
      ['islandFauna','update','islandFauna'],['sampleMuseumLife','update','museumLife'],['life','update','smallLife'],['habitatEnrichment','update','habitatPlants'],['landscapeDetails','update','benthicDetails'],['airMotes','update','airMotes'],['rain','update','rain'],['worldEnv','update','worldEnv'],
      ['clouds', 'update', 'clouds'], ['environment', 'update', 'environment'], ['fft', 'update', 'oceanFFT'],
      ['shoreSim', 'update', 'shoreSimulation'], ['sceneRenderer', 'render', 'sceneRenderInclusive'],
      ['shadows', 'render', 'shadows'], ['post', 'render', 'post'],
    ]) this.track(this.app[key], method, label);
    this.animalPassVisits = {};
    for (const animal of this.app.animals?.state() ?? []) this.animalPassVisits[animal.id] = {};
    const renderer = this.app.engine.meshRenderer, render = renderer.render.bind(renderer);
    renderer.render = (scene, pass) => { const before = this.currentPass; this.currentPass = pass.kind; try { return render(scene, pass); } finally { this.currentPass = before; } };
    this.app.animals?.instrumentPassVisits(id => { const pass = this.currentPass ?? 'unknown'; const counts = this.animalPassVisits[id]; counts[pass] = (counts[pass] ?? 0) + 1; });
    if(this.app.audio)this.app.audio.onStateChange=()=>this.publish();
    if (this.kind==='museum-creek') {
      const travel = place => {
        if (this.phase!=='ready' || this.recording || this.measuring || this.walkingSample || this.recordingVideo || this.recordingAudio) return false;
        this.clearInput();
        this.app.showLandmark(place);
        this.syncEnvironmentUI();
        this.event('map-travel', {place});
        this.resume();
        return true;
      };
      this.visitorGuide = new VisitorGuide(this.app, travel, point => {
        if (this.measuring || this.routeOwnsInput || this.recording || this.recordingVideo || this.recordingAudio) return;
        this.app.watchedSubject = null;
        if (!this.app.aimAtPoint?.(point)) {
          const {camera, player, fly, freeCam} = this.app;
          const dx = point[0] - camera.position.x, dy = point[1] - camera.position.y, dz = point[2] - camera.position.z;
          if (Math.hypot(dx, dy, dz) < .05) return;
          const controller = freeCam ? fly : player;
          controller.yaw = Math.atan2(-dx, -dz);
          controller.pitch = Math.atan2(dy, Math.hypot(dx, dz));
          if (freeCam) fly.apply(); else player.update(0);
        }
        this.clearInput();
        this.resume();
      });
      this.app.regionMap = new RegionMap(this.app, travel, this.visitorGuide);
      document.querySelector('#wildlife-open').addEventListener('click', () => this.clearInput(), true);
      // Native gameplay input consumes Tab and Space on window. Keep the
      // browser's focus traversal and button activation while using the HUD.
      document.addEventListener('keydown', event => {
        if (document.pointerLockElement || this.routeOwnsInput) return;
        if (event.code === 'Tab' || (event.code === 'Space' && event.target?.closest?.('button, summary'))) {
          event.stopPropagation();
        }
      });
      if (!document.body.classList.contains('hud-collapsed')) document.querySelector('#hud-toggle')?.click();
    }
    this.event('ready', { loadMs: this.loadedAt - this.loaderStarted });
    document.querySelector('#cancel').hidden = true;
    for (const button of document.querySelectorAll('[data-ready]')) button.disabled = false;
    this.syncEnvironmentUI();
    this.resume();
  }
  syncEnvironmentUI({ skipSlider = false } = {}) {
    const env = this.app.worldEnv?.stats?.();
    if (!env) return;
    const slider = document.querySelector('#time-slider');
    if (slider && !skipSlider && !env.timeScrubbing) {
      slider.value = String(Number(env.timeOfDay).toFixed(2));
    }
    const readout = document.querySelector('#time-readout');
    if (readout) readout.textContent = `${env.timeFormatted} · ${env.timePeriod}`;
    const weather = document.querySelector('#weather-mode');
    if (weather && document.activeElement !== weather && [...weather.options].some(o => o.value === env.weatherMode)) {
      weather.value = env.weatherMode;
    }
    const light = document.querySelector('#light-time');
    if (light && document.activeElement !== light) {
      if (env.timeMode === 'auto') light.value = 'auto';
      else {
        const match = [...light.options].find(o => o.value !== 'auto' && o.value !== 'custom' && Math.abs(Number(o.value) - env.timeOfDay) < 0.08);
        if (match) light.value = match.value;
        else if ([...light.options].some(o => o.value === 'custom')) light.value = 'custom';
      }
    }
    const adv = document.querySelector('#time-advance');
    if (adv) {
      adv.setAttribute('aria-pressed', String(!!env.timePlaying));
      adv.textContent = env.timePlaying ? '流逝中 · 暂停' : '时间流逝';
    }
    const envPill = document.querySelector('#env-pill');
    if (envPill) {
      const summary = `${env.timeFormatted} · ${env.weatherLabel}`;
      if (envPill.textContent !== summary) envPill.textContent = summary;
      envPill.setAttribute('aria-label', `当前 ${summary}，点击展开并调节时间与天气`);
    }
  }
  resetHistory() {
    this.app.animals?.hold();
    this.app.sampleMuseumLife?.hold();
    this.app.islandFauna?.hold();
    this.app.life?.hold();
    if(this.app.haze)this.app.haze._histValid=false;
    this.app.clouds?.resetHistory?.();
    const temporal = this.app.post?.taau;
    if (temporal) temporal._needsRestart = true;
    if (this.app.post) { this.app.post._hasPrev = false; this.app.post.motionBlur._hasPrev = false; }
    this.app.scene?.traverse(o => { if (o.isMesh) o.resetVelocity = true; });
    this.lastSubmit = null;
  }
  resume() {
    if (this.phase !== 'ready' || this.lost || this.errors.length) return;
    if (this.recording) this.interruptedDuringTiming = true;
    this.resetHistory(); this.running = true; this.app.audio?.setPaused?.(false).catch(e=>this.event('audio-state-error',{message:String(e)})); this.deadline = Number(document.querySelector('#duration')?.value??45)>0?performance.now()+Number(document.querySelector('#duration')?.value??45)*1000:Infinity;
    this.event('resume'); document.querySelector('#pause').textContent = '暂停'; this.publish();
  }
  stop(reason) {
    if (this.recording) this.interruptedDuringTiming = true;
    if (this.app.worldEnv?.timeScrubbing) this.app.worldEnv.endTimeScrub();
    this.running = false; this.app.audio?.setPaused?.(true).catch(e=>this.event('audio-state-error',{message:String(e)})); if (!this.lost && this.phase !== 'error') this.app.animals?.hold();
    if (!this.lost && this.phase !== 'error') { this.app.sampleMuseumLife?.hold(); this.app.islandFauna?.hold(); this.app.life?.hold(); }
    this.clearInput();
    if (document.pointerLockElement) document.exitPointerLock();
    this.event('pause', { reason, gpuFrame: GPU.frame, worldTime: G.time.value });
    document.querySelector('#pause').textContent = this.kind==='museum-creek'?'继续观察':'继续观察 45 秒';
    if (this.phase === 'ready') document.querySelector('#status').textContent = `已暂停 · ${reason}`;
    this.publish();
  }
  clearInput() {
    const input = this.app.input;
    if (!input) return;
    input.keys.clear(); input.pressed.clear(); input.look.x = input.look.y = 0;
    input.wheel = 0; input.mouseDown = input.rightDown = false;
    this.app.fly?.velocity.set(0,0,0);
  }
  fail(error) {
    const message = String(error?.message ?? error);
    if (this.cancelled && message.includes('destroy')) return;
    if (this.errors.at(-1)?.message === message) return;
    if (this.kind==='museum-creek' && !this.errors.length) {
      document.body.dataset.visitPhase='error';
      document.querySelector('#arrival-status').textContent = !navigator.gpu ? '当前浏览器无法使用 WebGPU。请用支持 WebGPU 的桌面浏览器进入。' : '三维场景未能启动。可以重新进入，或返回地图选择观察点。';
      document.querySelector('#arrival-progress').hidden = true;
      document.querySelector('#arrival-retry').hidden = false;
    }
    this.errors.push({ at: performance.now(), message }); this.running = false; this.phase = 'error';
    this.app.disposeFauna?.();
    this.event('error', { message }); document.querySelector('#status').textContent = message;
    this.publish();
  }
  loop(t) {
    const callbackStart = performance.now();
    this.raf = requestAnimationFrame(this._loop);
    const callbackInterval = this.lastCallback === null ? null : t - this.lastCallback;
    this.lastCallback = t;
    // Follow Tidewater's display-driven loop. A second 60 Hz clock rejects
    // valid refreshes when their timestamps jitter; keep the GPU queue bound.
    const reason = this.phase !== 'ready' ? this.phase : document.hidden ? 'hidden' : !this.running ? 'paused' : this.lost ? 'device-lost' : t >= this.deadline ? 'observation-deadline' : this.inFlight >= this.maximumInFlight ? 'gpu-backpressure' : null;
    if (reason===null || reason==='gpu-backpressure') this.app.waterBudget?.observe(t, reason==='gpu-backpressure');
    const callback = { t, interval: callbackInterval, callbackStart, latenessMs: callbackStart - t, attempted: !reason, submitted: false, reason };
    if (this.recording) this.callbacks.push(callback);
    if (reason) { if (reason === 'observation-deadline' && this.running) this.stop(reason); return; }
    const interval = this.lastSubmit === null ? null : t - this.lastSubmit;
    const dt = this.lastSubmit === null ? 1 / 60 : Math.min(.1, Math.max(0, interval / 1000));
    this.lastSubmit = t; this.cpu = {};
    const start = performance.now();
    try {
      this.videoMotion?.(callbackStart);
      this.app.frame(dt);
      this.visitorGuide?.nearby.update(t);
    }
    catch (error) { this.fail(error); return; }
    this.inFlight++;
    // Asynchronous resource/backpressure bound, not a GPU timing measurement.
    const completion=GPU.queue.onSubmittedWorkDone();
    callback.submitted = true;
    const row = { t, frame: GPU.frame, interval, dt, worldTime: G.time.value, camera: this.app.camera.position.toArray(), quaternion: this.app.camera.quaternion.toArray(), cpuFrameMs: performance.now() - start, cpu: { ...this.cpu } };
    row.outstandingAtSubmission=this.inFlight;
    completion.then(()=>{this.inFlight--;row.gpuCompletedAt=performance.now();row.queueCompletionDelayMs=row.gpuCompletedAt-start;this.app.waterBudget?.completed(row.queueCompletionDelayMs);},error=>{this.inFlight--;this.lost=true;this.fail(error);});
    this.lastFrame = row;
    if(this.videoRouteFrames)this.videoRouteFrames.push({elapsedMs:this.videoRouteTick*1000/30,tick:this.videoRouteTick,frame:GPU.frame,camera:row.camera,quaternion:row.quaternion,ground:this.app.terrainData?.heightAt(row.camera[0],row.camera[2])??null});
    if (this.recording) {
      this.frames.push(row);
      const {engine,sceneRenderer,post,waterBudget}=this.app;
      const rt=sceneRenderer.sceneRT, previous=this.bufferChanges.at(-1);
      if (!previous || previous.output[0]!==engine.width || previous.output[1]!==engine.height ||
          previous.internal[0]!==rt.width || previous.internal[1]!==rt.height || previous.scale!==post.scale ||
          previous.minimumScale!==waterBudget?.viewMinimumScale) {
        const budget = waterBudget?.state();
        this.bufferChanges.push({frame:row.frame,t,output:[engine.width,engine.height],internal:[rt.width,rt.height],
          viewport:budget?.viewport,density:budget?.density,minimumDensity:budget?.minimumDensity,sceneFloor:budget?.minimumScale,
          scale:post.scale,automatic:waterBudget?.automatic===true,minimumScale:waterBudget?.viewMinimumScale});
      }
    }
    if (!this.lastHUD || t - this.lastHUD > 500) { this.lastHUD = t; this.publish(); }
    row.cpuCallbackMs = performance.now() - callbackStart;
    row.cpuInstrumentationMs = row.cpuCallbackMs - row.cpuFrameMs;
  }
  state() {
    const a = this.app;
    return {
      schema: 'museum-tidewater-native-observation-v1', kind: this.kind, upstream: '4811ba48d795197de5621985f404e765c0b7c0ef', build: buildInfo,
      phase: this.phase, running: this.running, remainingSeconds: this.running ? Number.isFinite(this.deadline)?Math.max(0,(this.deadline-performance.now())/1000):null : 0,
      flightSpeed:this.app.fly?{metresPerSecond:this.app.fly.speed,shiftMultiplier:6}:null,
      observationDurationSeconds:Number(document.querySelector('#duration')?.value??45),
      deviceLimits:GPU.device?Object.fromEntries(['maxSampledTexturesPerShaderStage','maxSamplersPerShaderStage','maxStorageBuffersPerShaderStage'].map(k=>[k,GPU.device.limits[k]])):null,
      gpuFrame: GPU.frame, worldTime: G.time.value, camera: a.camera ? { position: a.camera.position.toArray(), quaternion: a.camera.quaternion.toArray(), freeCam: a.freeCam } : null,
      output: a.engine?.canvas ? [a.engine.width, a.engine.height] : null,
      internal: a.sceneRenderer?.sceneRT ? [a.sceneRenderer.sceneRT.width, a.sceneRenderer.sceneRT.height] : null,
      inspectionOpen:document.querySelector('#inspection')?.open??false,sceneReport:this.sceneReport??null,
      sceneCapture:this.sceneCapture??null,
      recordingVideo:!!this.recordingVideo,videoResult:this.videoResult??null,
      input: a.input ? { locked:a.input.locked, keys:[...a.input.keys], mouseDown:a.input.mouseDown, rightDown:a.input.rightDown, look:{...a.input.look} } : null,
      interactionEvents:this.events.filter(e=>['pointer-lock','pointer-lock-rejected','canvas-reenter','pause','resume'].includes(e.kind)).slice(-12),
      sceneConditions:{timeOfDay:a.settings.timeOfDay,timeMode:a.worldEnv?.timeMode??null,timePlaying:a.worldEnv?.timePlaying??false,weatherMode:a.worldEnv?.weatherMode??null,weatherResolved:a.worldEnv?.resolvedWeatherId??null,rainIntensity:a.worldEnv?.current?.rainIntensity??0,surfaceWetness:a.worldEnv?.surfaceWetness??0,windSpeed:G.windSpeed.value,exposure:a.settings.exposure,autoExposure:a.post?.autoExposure.enabled.value,filmGrain:a.post?.params.grain.value,sharpen:a.post?.params.sharpen.value,jitterMoving:a.post?.taau?.jitterMoving},
      worldEnvironment: a.worldEnv?.stats?.() ?? null,
      rain: a.rain?.stats?.() ?? null,
      renderScale: a.settings.renderScale, waterQuality:a.waterBudget?.state(), aaMode: a.post?.aaMode,
      dynamicMuseumShadows:a.dynamicMuseumShadows?.stats()??null,
      canopyLightFrustum:a.canopyLightFrustum?.stats()??null,
      grassRootCache:a.vegetation?.grass?.rootCache?.stats()??null,
      antiAlias:a.post?{requested:a.post.aaMode,lookupTexturesReady:!!(a.post.aa.area&&a.post.aa.search),smaaBuilt:!!a.post.aa._smaa,actualPreFilter:a.post.aaMode==='smaataa'?(a.post.aa.area&&a.post.aa.search?'smaa':'fxaa fallback'):'none'}:null,
      systems: Object.fromEntries(['atmosphere', 'sky', 'clouds', 'environment', 'terrain', 'vegetation', 'shadows', 'fft', 'shoreSim', 'refraction', 'underwater', 'haze', 'post', 'game'].map(k => [k, !!a[k]])),
      animals: a.animals?.state() ?? [], lastFrame: this.lastFrame, errors: this.errors,
      animalPassVisits: this.animalPassVisits, historyResetPending: a.post?.taau?._needsRestart,
      pteranodonReview: this.pteranodonReview??{mode:'normal'},
      sampleGroundCover:{...a.creekData?.appearance?.groundCover,weight:a.creekData?.appearance?.review.fields.patchCover.value??null},
      waterReview:Object.fromEntries([['inland',a.water?.material],['ocean',a.oceanMaterial]].map(([k,m])=>[k,m?.depthReview?Object.fromEntries(Object.entries(m.depthReview.fields).map(([n,f])=>[n,f.value])):null])),
      nativeScene: { scannedDebrisReady: a.debris?.scanned?.ready, renderStats: a.engine?.meshRenderer?.stats },
      loadMs: this.loadedAt === null ? null : this.loadedAt - this.loaderStarted,
      adapter: GPU.adapter?.info ? { vendor: GPU.adapter.info.vendor, architecture: GPU.adapter.info.architecture, device: GPU.adapter.info.device, description: GPU.adapter.info.description } : null,
      timestampSupported: GPU.hasTimestamp, pendingQueries: this.timer.pending.size, scheduler: { targetFps: this.targetFps, gate: 'browser-refresh-with-gpu-backpressure', maximumInFlight: this.maximumInFlight, currentInFlight: this.inFlight },
      sample:a.creekData?sampleState(a):null,
      slice: a.sliceState?.() ?? null,
      limitation: a.sliceState ? 'Connected museum island, nine habitats and native ocean/underwater chain. Inland SSR remains screen-limited; species-level palaeobotany, river caustics, marine gameplay and long-duration thermal stability need separate validation.' : 'Reference island with native museum animal compatibility; original museum creek, vegetation and inland water not migrated. Submitted frames do not measure compositor presentation.',
    };
  }
  publish() {
    this.visitorGuide?.update();
    this.syncEnvironmentUI();
    const a=this.app,inspection=document.querySelector('#inspection'),raw=document.querySelector('#raw-diagnostics');
    // Full evidence stays available through state(). Build the large JSON only
    // while it is visible; disclosure events refresh it immediately on opening.
    if((inspection?.open??true)&&(raw?.open??true))document.querySelector('#native-state').textContent=JSON.stringify(this.state(),null,2);
    const capture=document.querySelector('#copy-scene');if(capture)capture.disabled=this.phase!=='ready'||this.lost||this.measuring||this.recording||this.recordingVideo||this.recordingAudio||this.walkingSample||!!this.sceneCapture?.busy;
    const output=a.engine?.canvas?[a.engine.width,a.engine.height]:null,internal=a.sceneRenderer?.sceneRT?[a.sceneRenderer.sceneRT.width,a.sceneRenderer.sceneRT.height]:null;
    document.querySelector('#dimensions').textContent = output ? `输出 ${output.join('×')} · 内部 ${internal?.join('×') ?? '准备中'} · 目标 60 FPS` : '完整原生场景准备中';
    const fly=document.querySelector('#fly');if(fly){fly.textContent=a.freeCam?'退出升空 · F':'自由升空 · F';fly.setAttribute('aria-pressed',String(!!a.freeCam));}
    const sound=document.querySelector('#sea-sound');if(sound&&this.app.audio){const a=this.app.audio;sound.textContent=!a.choice?'开启自然声':a.paused?'自然声已暂停':a.enabled?'关闭自然声':'恢复自然声';sound.setAttribute('aria-pressed',String(a.choice));}
    const entry=document.querySelector('#scene-entry');if(entry)entry.hidden=this.phase!=='ready'||this.running||this.measuring||this.walkingSample||this.recording;
    const remaining=Number.isFinite(this.deadline)?Math.max(0,(this.deadline-performance.now())/1000):null;
    if (this.phase === 'ready' && this.running) document.querySelector('#status').textContent = this.recordingVideo?'正在保存动态画面':remaining===null?'持续观察中 · 可随时暂停':`观察中 · ${Math.ceil(remaining)} 秒后暂停`;
  }
  async measure({warmupMs=3000,durationMs=8000}={}) {
    if(!Number.isFinite(warmupMs)||warmupMs<0||!Number.isFinite(durationMs)||durationMs<1000||durationMs>300000)throw Error('Invalid native timing duration');
    if (this.phase !== 'ready' || this.recording || this.measuring || this.walkingSample || this.recordingVideo || this.recordingAudio || this.lost) return;
    const releaseInput = this.videoMotion ? takeRouteInput(this) : null;
    this.measuring = true;
    try {
      // Repainting the live raw JSON panel changes browser presentation cost.
      // Time the normal visitor view and record this condition explicitly.
      document.querySelector('#inspection')?.removeAttribute('open');
      document.querySelector('#measure').disabled = true;
      this.resume();
      document.querySelector('#status').textContent = `预热 ${warmupMs/1000} 秒后采集 ${durationMs/1000} 秒 · 不录制画面`;
      await pause(warmupMs);
      if (!this.running) { this.event('timing-cancelled-during-warmup'); return; }
      const conditions = this.state();
      this.callbacks = []; this.frames = []; this.bufferChanges=[]; this.interruptedDuringTiming = false; this.recording = true; this.timer.start();
      const start = performance.now();
      await pause(durationMs);
      const elapsedMs = performance.now() - start;
      this.recording = false;
      const interrupted = !this.running || this.interruptedDuringTiming;
      this.stop('timing complete');
      const gpu = await this.timer.stop();
      // Sampling has ended. Finish the last asynchronous completion records
      // before serializing evidence; this drain is outside elapsedMs.
      await GPU.queue.onSubmittedWorkDone();
      const after = this.state();
      const fixedBuffers = this.bufferChanges.length===1 && JSON.stringify(conditions.output) === JSON.stringify(after.output) && JSON.stringify(conditions.internal) === JSON.stringify(after.internal) && conditions.renderScale === after.renderScale;
      const validWaterScaling=conditions.waterQuality?.automatic===true && after.waterQuality?.automatic===true &&
        this.bufferChanges.length>0 && conditions.waterQuality.requestedDensity===after.waterQuality.requestedDensity &&
        this.bufferChanges.every(b=>b.automatic && b.scale>=b.minimumScale && b.minimumScale>=b.sceneFloor && b.sceneFloor>=.5 && b.scale<=1 &&
          b.density>=b.minimumDensity && b.density<=conditions.waterQuality.requestedDensity &&
          (conditions.waterQuality.requestedDensity===1 || b.density===conditions.waterQuality.requestedDensity) &&
          b.output.every((n,i)=>b.viewport[i]===conditions.waterQuality.viewport[i] && b.viewport[i]===after.waterQuality.viewport[i] &&
            n===Math.max(1,Math.floor(b.viewport[i]*b.density)) && b.internal[i]===Math.max(1,Math.round(n*b.scale))));
      const intervals = this.frames.map(f => f.interval).filter(v => v !== null);
      const gpuMs = gpu.rows.filter(r => r.status === 'valid').map(r => r.ms);
      const result = {
        schema: 'museum-native-timing-v1', requested:{warmupMs,durationMs}, passed: !interrupted && (conditions.waterQuality?.automatic ? validWaterScaling : fixedBuffers) && this.frames.length > 10 && !this.errors.length,
        conditions, after, fixedBuffers, validWaterScaling, bufferChanges:this.bufferChanges, interrupted, elapsedMs, submittedFps: this.frames.length / (elapsedMs / 1000),
        intervalP50: quantile(intervals, .5), intervalP95: quantile(intervals, .95), intervalP99: quantile(intervals, .99),
        cpuP50: quantile(this.frames.map(f => f.cpuFrameMs), .5), cpuP95: quantile(this.frames.map(f => f.cpuFrameMs), .95),
        callbackCpuP50: quantile(this.frames.map(f => f.cpuCallbackMs), .5), callbackCpuP95: quantile(this.frames.map(f => f.cpuCallbackMs), .95),
        gpuP50: quantile(gpuMs, .5), gpuP95: quantile(gpuMs, .95), gpu,
        callbacks: this.callbacks, frames: this.frames, events: this.events,
        capture: false, pixelReadback: false, waterCoverageReadback:conditions.waterQuality?.automatic===true, timestampReadback: true,
        caveat: 'Sparse timestamps on actual native passes and asynchronous readbacks add overhead. No causal comparison or long-duration thermal claim from one short run.',
      };
      try { await this.save('timing', result); }
      catch (error) {
        this.event('timing-save-failed', { message: String(error) });
        document.querySelector('#status').textContent = '计时保存失败 · 可重试';
        const failure = new Error('Timing save failed', { cause: error });
        failure.timingSaveFailed = true;
        throw failure;
      }
      document.querySelector('#status').textContent = result.passed ? `计时已保存 · 提交 ${result.submittedFps.toFixed(2)} FPS · GPU pass 区间 p50 ${result.gpuP50?.toFixed(2) ?? '不可用'} ms` : '计时中断或失败 · 原始记录已保存';
      this.publish();
    } finally {
      releaseInput?.();
      this.measuring = false;
      document.querySelector('#measure').disabled = false;
      this.publish();
    }
  }
  async walkSample() {
    if (this.phase !== 'ready' || this.recording || this.measuring || this.walkingSample || this.recordingAudio || this.recordingVideo) return;
    const releaseInput = takeRouteInput(this);
    this.walkingSample = true;
    try {
      if (this.app.showLandmark) this.app.showLandmark(this.app.currentLandmark?.startsWith('sample-')?this.app.currentLandmark:'entrance');
      else { this.app.animals?.lookAt('apatosaurus'); this.app.freeCam = false; this.app.dropPlayerAtCamera(); }
      this.resetHistory(); this.resume();
      const before = this.state(), points = [];
      // Same native player, collision, terrain and input as WASD. No camera rail.
      const start = performance.now();
      while (performance.now() - start < 7000 && this.running && !this.lost) {
        const elapsed = performance.now() - start;
        if (elapsed > 2000 && elapsed < 6000) this.app.input.keys.add('KeyW');
        else this.app.input.keys.delete('KeyW');
        points.push({ elapsed, position: this.app.player.position.toArray(), camera: this.app.camera.position.toArray(), mode: this.app.player.mode });
        await pause(100);
      }
      this.app.input.keys.delete('KeyW');
      const complete = this.running && !this.lost;
      this.stop('ordinary walk saved');
      const after = this.state();
      const travel = points.reduce((sum, p, i) => i ? sum + Math.hypot(p.position[0] - points[i - 1].position[0], p.position[2] - points[i - 1].position[2]) : 0, 0);
      await this.save('observation', { kind: 'ordinary-native-walk', passed: complete && travel > 1, before, after, points, travelMetres: travel, events: this.events });
    } finally { releaseInput(); this.walkingSample = false; this.publish(); }
  }
  async recordVideo() {
    if(this.phase!=='ready'||this.recordingVideo||this.preparingVideo||this.recordingAudio||this.recording||this.measuring||this.walkingSample)return;
    const canvas=this.app.engine.canvas;
    if(!canvas.captureStream||typeof MediaRecorder==='undefined')throw Error('浏览器不支持画布录像');
    const mimeType=['video/webm;codecs=vp9','video/webm;codecs=vp8'].find(t=>MediaRecorder.isTypeSupported(t));
    if(!mimeType)throw Error('浏览器没有可用的 WebM 编码器');
    const motion=document.querySelector('#motion-route')?.value??'none',motionPoints=[];
    this.preparingVideo=true;
    let revisionRoute;
    try { revisionRoute=await prepareRevisionRoute(this,motion); } finally { this.preparingVideo=false; }
    if(this.phase!=='ready')return;
    const durationMs=revisionRoute?.durationMs??12000;
    if(motion==='dive'&&(this.app.freeCam||this.app.player.mode!=='swim'))throw Error('请先进入水下观察，再记录上浮下潜');
    if(motion==='catchment'&&!this.app.creekData.field.continuousSample)throw Error('原版无样板水系航拍路线');
    const captureFps=revisionRoute?.wingFollow?60:30;
    const button=document.querySelector('#record-video'),stream=canvas.captureStream(captureFps),chunks=[];
    const releaseInput=motion==='none'?null:takeRouteInput(this);
    let recorder,motionTimer,turnYaw,turnPitch;
    const onHide=()=>{if(recorder&&recorder.state!=='inactive')recorder.stop();};
    this.recordingVideo=true;
    try {
      this.videoResult={status:'recording'};button.disabled=true;document.querySelector('#inspection')?.removeAttribute('open');
      if(['turn','pitch','aerial','approach','catchment'].includes(motion)&&!this.app.freeCam)this.app.setFreeCam(true);
      if(motion==='walk'&&this.app.freeCam){this.app.freeCam=false;this.app.dropPlayerAtCamera();}
      this.resume();const before=this.state(),start=performance.now();
      this.motionSpeedBefore=this.app.fly?.speed;if(motion==='aerial'||motion==='approach')this.app.fly.speed=this.app.currentLandmark==='review-cove-boundary'?48:12;
      turnYaw=this.app.fly?.yaw;turnPitch=this.app.fly?.pitch;
      if(revisionRoute){this.videoRouteFrames=[];this.videoRouteTick=0;this.videoMotion=now=>applyRevisionTick(this,revisionRoute,now-start);}
      if(motion==='turn'||motion==='pitch'){this.clearInput();this.app.fly.velocity.set(0,0,0);this.videoMotion=now=>{const t=Math.max(0,Math.min(1,(now-start-2000)/8000)),offset=Math.sin(t*Math.PI*2);if(motion==='turn')this.app.fly.yaw=turnYaw+offset*Math.PI/18;else this.app.fly.pitch=Math.max(-1.45,Math.min(1.45,turnPitch+offset*.65));};}
      if(motion==='catchment'){
        const s=this.app.creekData.field.continuousSample,route=s.points;
        this.videoMotion=now=>{const t=Math.max(0,Math.min(1,(now-start-1500)/9000)),distance=t*s.length;let i=1;while(i<route.length-1&&route[i].distance<distance)i++;const a=route[i-1],b=route[i],u=(distance-a.distance)/Math.max(.001,b.distance-a.distance),x=a.x+(b.x-a.x)*u,z=a.z+(b.z-a.z)*u,r=s.nearest(x,z),h=Math.max(this.app.terrainData.heightAt(x,z),s.sample(x,z)[0])+14;this.app.fly.setPose(this.app.camera.position.clone().set(x,h,z),Math.atan2(-r.dir[0],-r.dir[1]),-.48);this.app.fly.velocity.set(0,0,0);};
      }
      motionTimer=setInterval(()=>{
        const t=performance.now()-start,keys=this.app.input.keys;
        if(['walk','approach','aerial'].includes(motion)){keys.delete('KeyA');keys.delete('KeyD');keys.delete('KeyW');keys.delete('KeyS');if(t>2000&&t<10000&&this.running){keys.add(motion==='walk'?'KeyW':motion==='approach'?(t<6000?'KeyW':'KeyS'):t<6000?'KeyD':'KeyA');}}
        if(motion==='dive'){keys.delete('Space');keys.delete('KeyC');if(t>2000&&t<10000&&this.running)keys.add(t<6000?'Space':'KeyC');}
        const life=this.app.life;motionPoints.push({elapsedMs:t,camera:this.app.camera.position.toArray(),quaternion:this.app.camera.quaternion.toArray(),running:this.running,grove:this.app.vegetation?.giantWindow?.(this.app.camera.position),museumActors:this.app.sampleMuseumLife?.stats().actors,life:life?{time:life.time,fish:life.frameSight.fish.length,shrimp:life.frameSight.shrimp.length,birds:life.frameSight.birds.length,examples:Object.fromEntries(Object.entries(life.frameSight).map(([k,v])=>[k,v.slice(0,2)]))}:null});
      },100);
      recorder=new MediaRecorder(stream,{mimeType,videoBitsPerSecond:revisionRoute?6000000:4000000});
      window.addEventListener('pagehide',onHide,{once:true});
      await new Promise((resolve,reject)=>{
        recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
        recorder.onstop=resolve;recorder.onerror=e=>reject(e.error??Error('录像编码失败'));
        recorder.start(1000);this.videoDeadline=setTimeout(onHide,durationMs);
      });
      const blob=new Blob(chunks,{type:mimeType}),bytes=new Uint8Array(await blob.arrayBuffer());
      if(bytes.length>32000000)throw Error('录像超过本地体积限制');
      let binary='';for(let i=0;i<bytes.length;i+=32768)binary+=String.fromCharCode(...bytes.subarray(i,i+32768));
      const saved=await this.save('video',{before,after:this.state(),motion,motionPoints,revisionRoute,routeFrames:this.videoRouteFrames??null,events:this.events,elapsedMs:performance.now()-start,mimeType,videoBase64:btoa(binary),captureFps,performanceEvidence:false});
      this.videoResult={status:'saved',artifact:saved.artifact,bytes:bytes.length,motion};
      document.querySelector('#status').textContent='动态画面已保存 · 性能另行计时';
    } finally {
      releaseInput?.();clearTimeout(this.videoDeadline);clearInterval(motionTimer);this.videoMotion=null;if(motion==='turn'&&turnYaw!==undefined)this.app.fly.yaw=turnYaw;if(motion==='pitch'&&turnPitch!==undefined)this.app.fly.pitch=turnPitch;if((motion==='aerial'||motion==='approach')&&this.motionSpeedBefore!==undefined)this.app.fly.speed=this.motionSpeedBefore;for(const k of ['KeyA','KeyD','KeyW','KeyS','Space','KeyC'])this.app.input.keys.delete(k);window.removeEventListener('pagehide',onHide);
      onHide();stream.getTracks().forEach(t=>t.stop());
      this.recordingVideo=false;button.disabled=false;this.publish();
      this.videoRouteFrames=null;
    }
  }
  async saveObservation() {
    if (this.recording || this.measuring || this.walkingSample) return;
    this.stop('observation saved');
    await this.save('observation', { state: this.state(), events: this.events });
    document.querySelector('#status').textContent = '状态已保存 · 截图与动态观感独立验收';
  }
  async save(kind, data) {
    const response = await fetch('/__native-review', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, app: this.kind, data }) });
    if (!response.ok) throw Error(`Local evidence sink returned ${response.status}`);
    const result = await response.json();
    document.querySelector('#saved').textContent = result.artifact;
    return result;
  }
}
