// Twin Harbors scene data: three hand-painted pictures, each drawn twice.
// Every difference has a centre and radius in panel coordinates (520x430);
// the right-hand picture applies the variant, the left keeps the original.
window.TWIN = {
  panel: { w: 520, h: 430 },
  scenes: [
    {
      id: 'harbor', name: 'Dawn Harbor', blurb: 'Fishing boats, a lighthouse and the first gulls.',
      diffs: [
        { id: 'sun', x: 428, y: 74, r: 34, label: 'the sun changed colour' },
        { id: 'cloud', x: 128, y: 62, r: 30, label: 'a cloud drifted away' },
        { id: 'gull', x: 250, y: 96, r: 24, label: 'one gull is missing' },
        { id: 'flag', x: 92, y: 150, r: 22, label: 'the harbour flag changed colour' },
        { id: 'lamp', x: 468, y: 168, r: 24, label: 'the lighthouse lamp went out' },
        { id: 'window', x: 168, y: 224, r: 20, label: 'a cottage window lit up' },
        { id: 'sail', x: 300, y: 252, r: 30, label: 'the big sail lost its stripe' },
        { id: 'crate', x: 392, y: 300, r: 24, label: 'a crate vanished from the pier' },
        { id: 'buoy', x: 120, y: 356, r: 22, label: 'the buoy changed colour' },
        { id: 'fish', x: 236, y: 386, r: 24, label: 'a fish stopped jumping' },
        { id: 'smoke', x: 206, y: 168, r: 22, label: 'the chimney smoke is gone' },
        { id: 'sign', x: 60, y: 292, r: 24, label: 'the pier sign changed its word' },
      ],
    },
    {
      id: 'market', name: 'Lantern Market', blurb: 'Stalls, lanterns and a very patient cat.',
      diffs: [
        { id: 'moon', x: 70, y: 64, r: 28, label: 'the moon changed phase' },
        { id: 'lantern', x: 196, y: 92, r: 22, label: 'a lantern went dark' },
        { id: 'awning', x: 120, y: 176, r: 32, label: 'the awning stripes changed' },
        { id: 'apples', x: 96, y: 292, r: 26, label: 'the apple pile shrank' },
        { id: 'cat', x: 300, y: 352, r: 26, label: 'the cat changed colour' },
        { id: 'clock', x: 428, y: 120, r: 26, label: 'the clock hands moved' },
        { id: 'banner', x: 330, y: 66, r: 30, label: 'the banner lost a star' },
        { id: 'jars', x: 412, y: 272, r: 26, label: 'a jar changed colour' },
        { id: 'bicycle', x: 452, y: 356, r: 28, label: 'the bicycle bell is missing' },
        { id: 'flowers', x: 216, y: 300, r: 26, label: 'the flower bucket changed' },
        { id: 'window2', x: 356, y: 196, r: 20, label: 'an upstairs window opened' },
        { id: 'sign2', x: 256, y: 200, r: 24, label: 'the stall sign changed its word' },
      ],
    },
    {
      id: 'garden', name: 'Observatory Garden', blurb: 'A telescope, topiary and midnight blooms.',
      diffs: [
        { id: 'star', x: 120, y: 70, r: 24, label: 'a bright star faded' },
        { id: 'dome', x: 380, y: 128, r: 34, label: 'the dome slit closed' },
        { id: 'telescope', x: 300, y: 236, r: 28, label: 'the telescope tilted' },
        { id: 'owl', x: 84, y: 196, r: 24, label: 'the owl flew off' },
        { id: 'roses', x: 140, y: 344, r: 28, label: 'the roses changed colour' },
        { id: 'fountain', x: 260, y: 356, r: 30, label: 'the fountain jet stopped' },
        { id: 'topiary', x: 448, y: 300, r: 28, label: 'the topiary lost its ball' },
        { id: 'bench', x: 356, y: 368, r: 26, label: 'a book appeared on the bench' },
        { id: 'firefly', x: 200, y: 150, r: 22, label: 'the fireflies moved' },
        { id: 'gate', x: 52, y: 320, r: 26, label: 'the garden gate opened' },
        { id: 'planet', x: 452, y: 66, r: 26, label: "the planet's ring vanished" },
        { id: 'path', x: 252, y: 402, r: 24, label: 'a stepping stone cracked' },
      ],
    },
  ],
};
