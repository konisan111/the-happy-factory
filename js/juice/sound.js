(() => {
  let audio = null;

  function unlockAudio() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    audio = audio || new AudioContextClass();
    if (audio.state === 'suspended') audio.resume();
  }

  function playPop(radius) {
    if (!audio) return;

    const now = audio.currentTime;
    const oscillator = audio.createOscillator();
    const volume = audio.createGain();
    const pitch = 420 - radius * 7 + Math.random() * 60;

    oscillator.frequency.setValueAtTime(pitch, now);
    oscillator.frequency.exponentialRampToValueAtTime(pitch * 3.2, now + .07);
    volume.gain.setValueAtTime(.001, now);
    volume.gain.exponentialRampToValueAtTime(.25, now + .008);
    volume.gain.exponentialRampToValueAtTime(.001, now + .11);

    oscillator.connect(volume).connect(audio.destination);
    oscillator.start(now);
    oscillator.stop(now + .12);
  }

  Object.assign(window.HappyFactory, { unlockAudio, playPop });
})();
