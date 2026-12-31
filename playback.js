'use strict';
// Native playback and byte ranges first. Recover only if a playing video
// stops advancing even though the browser already has the next frames.
(() => {
  const tracked = new WeakSet();
  function watch(video) {
    if (!(video instanceof HTMLVideoElement) || tracked.has(video)) return;
    const url = new URL(video.getAttribute('src'), document.baseURI);
    if (url.origin !== location.origin || !/\/media\/(?:reel|seminar|jobmarket|jobtransformation)\.mp4$/.test(url.pathname)) return;
    tracked.add(video);
    let timer, pending, objectURL, tried = false, shift = false;
    const active = () => video.isConnected && !video.ended && !video.paused && !video.error &&
        !document.hidden && (!video.closest('dialog') || video.closest('dialog').open);
    function enough(t) {
      for(let i=0; i<video.buffered.length; i++) {
        if(video.buffered.start(i) <= t+.06 && video.buffered.end(i) > Math.min(t+.35, video.duration-.05)) return true;
      }
      return false;
    }
    function stop() {
      clearTimeout(timer);
      if(pending) pending.abort();
      pending = null;
    }
    function dispose() {
      stop();
      if(objectURL) URL.revokeObjectURL(objectURL);
    }
    const dialog=video.closest('dialog');
    if(dialog) dialog.addEventListener('close',dispose,{once:true});
    else window.addEventListener('pagehide',event=>{ if(!event.persisted) dispose(); },{once:true});
    const play=()=>video.play().catch(()=>{/* Keep the native play button available. */});
    async function recover(t) {
      if (tried || !active()) return;
      tried = true;
      pending = new AbortController();
      try {
        const response = await fetch(url, {signal:pending.signal, credentials:'omit'});
        if(response.status !== 200 || !response.headers.get('content-type')?.startsWith('video/mp4')) return;
        const data = await response.blob();
        if(!active() || data.size===0 || Math.abs(video.currentTime-t)>.1) return;
        pending=null;
        objectURL=URL.createObjectURL(data);
        const speed = video.playbackRate;
        video.src=objectURL;
        video.currentTime=t;
        video.playbackRate=speed;
        play();
      } catch {/* The existing player, transcript and MP4 link stay usable. */}
      finally {pending=null;}
    }
    function arm() {
      clearTimeout(timer);
      if (tried || video.paused || video.ended || !video.isConnected) return;
      const mark = video.currentTime;
      timer=setTimeout(()=>{
        if(video.paused || video.ended || !video.isConnected || video.error) return;
        if(!active() || video.seeking || Math.abs(mark-video.currentTime)>.05 || !enough(mark)) {
          if(Math.abs(mark-video.currentTime)>.05) shift=false;
          arm();
          return;
        }
        if (!shift) {
          // A one-frame nudge resolves a stalled decoder without a second download.
          shift = true;
          video.currentTime = Math.min(video.duration,mark+.04);
          arm();
          return;
        }
        recover(mark);
      },2800);
    }
    video.addEventListener('playing',arm);
    video.addEventListener('seeked',arm);
    video.addEventListener('waiting',arm);
    video.addEventListener('pause',stop);
    video.addEventListener('ended',stop);
    arm();
  }
  document.addEventListener('play',e=>watch(e.target),true);
})();
