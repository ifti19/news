    const CODE = "19713";
    const HINT = "Hint: {Mix the days that we called us bff before everyone on July} and {your favourites}.";
    const INTRO_TRACK = "audio/intro.mp3";
    const LETTER_TRACK = "audio/letter.MP3";
    const PHOTOS = [
      {src: "", text: "Our first photo"},
      {src: "", text: "That silly day"},
      {src: "photos/paruu_white_selfie.jpg", text: "Paruu’s smile"},
      {src: "", text: "Partners in crime"},
      {src: "", text: "Best day ever"},
      {src: "", text: "Forever friends"}
    ];
    const BACKGROUND_PHOTOS = ["background-photos/paruu_mirror.jpg", "background-photos/paruu_pnk_drs.jpg", "background-photos/paruu_child.jpg", "background-photos/paruu_vintage.jpg"];

    const $ = id => document.getElementById(id);
    const all = q => document.querySelectorAll(q);
    const pages = all("section");
    const still = matchMedia("(prefers-reduced-motion:reduce)").matches;
    const introAudio = new Audio(INTRO_TRACK);
    const letterAudio = new Audio(LETTER_TRACK);
    introAudio.loop = true;
    letterAudio.loop = true;
    introAudio.preload = "none";
    letterAudio.preload = "none";

    function playAudio(audio, track) {
      try {
        const playback = audio.play();
        if (playback) playback.catch(error => console.error(`Could not play ${track}`, error));
      } catch (error) {
        console.error(`Could not play ${track}`, error);
      }
    }

    function go(n) {
      pages.forEach((s, i) => {s.classList.toggle("on", i === n); s.inert = i !== n;});
      if (n === 0) {$("env").classList.remove("open"); $("letter").classList.remove("show");}
    }
    go(0);

    const backgroundPhotos = [...new Set(BACKGROUND_PHOTOS.filter(Boolean))];
    const backgroundLayers = [$("background-photo-a"), $("background-photo-b")];
    let activeBackgroundLayer = 0, lastBackgroundPhoto = "", photoDeck = [];
    function showNextBackgroundPhoto() {
      if (!photoDeck.length) {
        photoDeck = backgroundPhotos.slice();
        for (let i = photoDeck.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [photoDeck[i], photoDeck[j]] = [photoDeck[j], photoDeck[i]];
        }
        if (photoDeck.length > 1 && photoDeck[0] === lastBackgroundPhoto) {
          [photoDeck[0], photoDeck[1]] = [photoDeck[1], photoDeck[0]];
        }
      }

      const src = photoDeck.shift();
      const preload = new Image();
      preload.onload = () => {
        const nextLayer = 1 - activeBackgroundLayer;
        backgroundLayers[nextLayer].style.backgroundImage = `url("${src}")`;
        backgroundLayers[nextLayer].classList.add("active");
        backgroundLayers[activeBackgroundLayer].classList.remove("active");
        activeBackgroundLayer = nextLayer;
        lastBackgroundPhoto = src;
      };
      preload.onerror = () => console.error(`Could not load background photo ${src}`);
      preload.src = src;
    }
    if (backgroundPhotos.length) {
      showNextBackgroundPhoto();
      if (backgroundPhotos.length > 1 && !still) setInterval(showNextBackgroundPhoto, 5000);
    }

    all("[data-go]").forEach(b => b.onclick = () => {
      const target = +b.dataset.go;
      const isAnswer = b.closest("section") === pages[0] && (target === 1 || target === 2);
      if (isAnswer) {
        letterAudio.pause();
        letterAudio.currentTime = 0;
        playAudio(introAudio, INTRO_TRACK);
      }
      go(target);
    });
    $("hint").textContent = HINT;
    let letterOpening = false;
    $("env").onclick = () => {
      if (letterOpening || $("letter").classList.contains("show")) return;
      letterOpening = true;
      playAudio(letterAudio, LETTER_TRACK);
      introAudio.pause();
      introAudio.currentTime = 0;
      $("env").classList.add("open");
      setTimeout(() => {
        $("letter").classList.add("show");
        letterOpening = false;
      }, 600);
    };

    let typed = "";
    [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].forEach(n => {
      const b = document.createElement("button");
      b.textContent = n;
      if (n === 0) b.style.gridColumn = 2;
      b.onclick = () => {
        if (typed.length >= CODE.length) return;
        typed += n;
        $("dots").textContent = "💗".repeat(typed.length);
        if (typed.length < CODE.length) return;
        setTimeout(() => {
          const ok = typed === CODE;
          typed = "";
          $("dots").textContent = "";
          $("hint").textContent = ok ? HINT : "Oops, try again. " + HINT;
          if (ok) go(3);
        }, 450);
      };
      $("pad").append(b);
    });

    PHOTOS.forEach((p, i) => {
      const f = document.createElement("figure"), d = document.createElement("div"), c = document.createElement("figcaption");
      f.style.setProperty("--i", i);
      if (p.src) d.style.backgroundImage = `url("${p.src}")`; else d.textContent = ["💗", "😙", "💋", "😗"][i % 4];
      c.textContent = p.text;
      f.append(d, c);
      $("ring").append(f);
    });

    // 3D photo ring: spins by itself, or by drag and arrows
    let angle = 0, x = null, wait = 0;
    const draw = () => $("ring").style.transform = `translateZ(-190px) rotateY(${angle}deg)`;
    (function tick() {if (!still && x === null && Date.now() > wait) angle -= .25; draw(); requestAnimationFrame(tick);})();
    all("[data-turn]").forEach(b => b.onclick = () => {angle = Math.round(angle / 60 + +b.dataset.turn) * 60; wait = Date.now() + 3000;});
    $("stage").onpointerdown = e => x = e.clientX;
    addEventListener("pointermove", e => {if (x !== null) {angle += (e.clientX - x) * .5; x = e.clientX;} });
    addEventListener("pointerup", () => x = null);
    addEventListener("pointercancel", () => x = null);

    // 3D tilt on glass cards
    all(".glass").forEach(g => {
      g.onpointermove = e => {if (still) return; const r = g.getBoundingClientRect(); g.style.transform = `perspective(700px) rotateY(${((e.clientX - r.left) / r.width - .5) * 10}deg) rotateX(${(.5 - (e.clientY - r.top) / r.height) * 10}deg)`;};
      g.onpointerleave = () => g.style.transform = "";
    });

    for (let i = 0; i < 16; i++) {
      const e = document.createElement("span");
      e.className = "fx";
      e.textContent = ["💗", "💋", "😙", "😗"][i % 4];
      e.style.cssText = `left:${Math.random() * 95}%;font-size:${1 + Math.random()}rem;animation-duration:${9 + Math.random() * 9}s;animation-delay:-${Math.random() * 15}s`;
      document.body.append(e);
    }