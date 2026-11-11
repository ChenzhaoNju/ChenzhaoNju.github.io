(() => {
  'use strict';

  const generation = document.querySelector('#examples');
  const status = generation.querySelector('#generation-status');

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function report(message) {
    status.textContent = message;
    status.hidden = !message;
  }

  function makeButton(label) {
    const button = element('button', '', label);
    button.type = 'button';
    return button;
  }

  function makeClip(model, key) {
    const clip = element('article', 'generation-clip');
    clip.classList.toggle('generation-clip--ssrs', key === 'ssrs');
    clip.append(element('p', '', model.label));

    const video = element('video');
    video.src = model.src;
    video.poster = model.poster;
    video.controls = true;
    video.muted = true;
    video.playsInline = true;
    video.preload = 'none';
    video.setAttribute('aria-label', model.label + ' generated video');

    const links = element('div', 'generation-links');
    const listen = makeButton('Listen');
    listen.setAttribute('aria-label', 'Toggle audio for ' + model.label);
    listen.setAttribute('aria-pressed', 'false');
    listen.addEventListener('click', () => {
      video.muted = !video.muted;
      if (!video.muted) {
        video.volume = 1;
        video.play().catch(() => report('Use the individual video play button to start playback.'));
      }
    });
    video.addEventListener('volumechange', () => {
      const audible = !video.muted && video.volume > 0;
      if (audible) {
        generation.querySelectorAll('video').forEach(other => {
          if (other !== video) other.muted = true;
        });
      }
      listen.textContent = audible ? 'Sound on' : 'Listen';
      listen.setAttribute('aria-pressed', String(audible));
    });

    const prompt = element('a', '', 'Prompt');
    prompt.href = model.prompt;
    prompt.target = '_blank';
    prompt.rel = 'noopener';
    prompt.setAttribute('aria-label', 'Read the exact prompt for ' + model.label);

    const download = element('a', '', 'Video');
    download.href = model.src;
    download.download = '';
    download.setAttribute('aria-label', 'Download ' + model.label + ' video');
    links.append(listen, prompt, download);
    clip.append(video, links);
    return clip;
  }

  function makeCase(item, group, modelKeys, first) {
    const details = element('details', 'generation-case');
    details.id = item.id;
    details.name = group;
    details.open = first;
    details.append(element('summary', '', item.title));

    const panel = element('div', 'generation-panel');
    const meta = item.sample
      ? item.shots + ' requested shots · ' + item.sample
      : item.category + ' (' + item.code + ') · Seed ' + item.seed;
    panel.append(element('p', 'generation-meta', meta));

    if (item.description) {
      const brief = element('details', 'generation-brief');
      brief.append(element('summary', '', 'Generation brief'), element('p', '', item.description));
      panel.append(brief);
    }

    const tools = element('div', 'generation-tools');
    const play = makeButton('Play together');
    const pause = makeButton('Pause all');
    const notice = element('span');
    notice.setAttribute('role', 'status');
    tools.append(play, pause, notice);

    const clips = element('div', 'generation-clips');
    clips.append(...modelKeys.map(key => makeClip(item.models[key], key)));
    const videos = [...clips.querySelectorAll('video')];

    const pauseVideos = () => videos.forEach(video => video.pause());
    pause.addEventListener('click', () => {
      pauseVideos();
      notice.textContent = '';
    });
    play.addEventListener('click', async () => {
      play.disabled = true;
      videos.forEach(video => {
        video.pause();
        video.muted = true;
        video.currentTime = 0;
      });
      const results = await Promise.allSettled(videos.map(video => video.play()));
      notice.textContent = results.some(result => result.status === 'rejected')
        ? 'Some players could not start together. Use their individual controls.'
        : 'Playing together with sound off. Choose Listen to hear a model.';
      play.disabled = false;
    });
    details.addEventListener('toggle', () => {
      if (!details.open) pauseVideos();
    });
    panel.append(tools, clips);
    details.append(panel);
    return details;
  }

  function openLinkedCase() {
    const item = document.getElementById(location.hash.slice(1));
    if (item?.matches('.generation-case')) {
      item.open = true;
      item.scrollIntoView();
    }
  }

  generation.addEventListener('play', event => {
    const playing = event.target.closest('.generation-case');
    generation.querySelectorAll('.generation-case').forEach(item => {
      if (item !== playing) item.querySelectorAll('video').forEach(video => video.pause());
    });
  }, true);

  generation.querySelector('.generation-featured').addEventListener('click', event => {
    const link = event.target.closest('a');
    if (link && link.hash === location.hash) openLinkedCase();
  });
  window.addEventListener('hashchange', openLinkedCase);

  fetch('cases.json')
    .then(response => {
      if (!response.ok) throw new Error('Case data could not load.');
      return response.json();
    })
    .then(data => {
      const groupModels = {
        qualitative: ['ssrs', 'ltx', 'shotstream', 'javis'],
        controlled: ['dense', 'ssrs']
      };
      for (const [group, keys] of Object.entries(groupModels)) {
        generation.querySelector('#generation-' + group).append(
          ...data[group].map((item, index) => makeCase(item, group, keys, index === 0))
        );
      }
      openLinkedCase();
    })
    .catch(() => report('The comparison gallery could not load. Open the case data for the video and prompt links.'));
})();
