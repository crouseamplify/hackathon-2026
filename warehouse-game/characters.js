/*
 * Playable characters. Each is a 12×14 pixel map of head and torso, facing right (it mirrors when walking left).
 * Letters are colors from the character's palette; "." is transparent. The game draws the two walking legs below.
 * To add someone: copy an entry, redraw the map, and pick their colors.
 */
(function () {
  window.CHARACTERS = [
    {
      id: 'worker',
      name: 'WORKER',
      legs: '#3355ff',
      palette: { H: '#5a3a1a', S: '#ffcc99', O: '#ff8c1a', Y: '#ffd23f' },
      map: [
        '...HHHHHH...',
        '...HHHHHH...',
        '...SSSSSS...',
        '...SSSSSS...',
        '...SSSSSS...',
        '...SSSSSS...',
        '..OOOOOOOO..',
        '..OOOOOOOO..',
        '..YYYYYYYY..',
        '..OOOOOOOO..',
        '..OOOOOOOO..',
        '..OOOOOOOO..',
        '..OOOOOOOO..',
        '..OOOOOOOO..'
      ]
    },
    {
      // Long brown hair, center part, caramel ends past the shoulders; big smile; white collared blouse.
      id: 'angela',
      name: 'ANGELA',
      legs: '#4058a0',
      palette: { H: '#6b4026', L: '#c8913f', S: '#f3c09d', E: '#2a1a10', T: '#ffffff', W: '#f4f4f4', w: '#c9c9d6' },
      map: [
        '...HHHHHH...',
        '..HHHHSHHH..',
        '..HHSSSSHH..',
        '.HHSSSSSSHH.',
        '.HHSESSESHH.',
        '.HHSSSSSSHH.',
        '.HHSTTTTSHH.',
        '.HHHSSSSHHH.',
        '.HLWWSSWWLH.',
        '.LLWwWWwWLL.',
        '.LLWWWwWWLL.',
        '..LWWWWWWL..',
        '..SWWWwWWS..',
        '..WWWWWWWW..'
      ]
    },
    {
      // Short dark-brown hair, big smile; blue button-down with a white tee at the collar.
      id: 'kevin',
      name: 'KEVIN',
      legs: '#6b6b88',
      palette: { H: '#3d2a1c', S: '#f2b89a', E: '#2a1a10', T: '#ffffff', B: '#5b7fc4', D: '#3f5f9e' },
      map: [
        '............',
        '...HHHHHH...',
        '..HHHHHHHH..',
        '..HSSSSSSH..',
        '..SSESSESS..',
        '..SSSSSSSS..',
        '...STTTTS...',
        '...SSSSSS...',
        '..BBDTTDBB..',
        '.BBBBTTBBBB.',
        '.BBBBBDBBBB.',
        '.BBBBBBBBBB.',
        '.SBBBBDBBBS.',
        '..BBBBBBBB..'
      ]
    },
    {
      // Shaved head, blue eyes, slight smile; blue hoodie with the hood down around the neck.
      id: 'chris',
      name: 'CHRIS',
      legs: '#5a6378',
      palette: { S: '#f2b8a0', h: '#ffd9c6', E: '#4a7ab8', M: '#c0706a', N: '#3f6fd8', n: '#2b4fa8', w: '#e4e4ee' },
      map: [
        '............',
        '............',
        '...SSSSSS...',
        '...ShSSSS...',
        '..SSESSESS..',
        '...SSSSSS...',
        '...SSMMSS...',
        '....SSSS....',
        '.nnnnSSnnnn.',
        '.NnnnnnnnnN.',
        '.NNNwNNwNNN.',
        '.NNNwNNwNNN.',
        '.SNNNNNNNNS.',
        '..NNnnnnNN..'
      ]
    },
    {
      // Spiky dark-brown hair, blue eyes, full brown beard and a smile; white button-down shirt.
      id: 'greg',
      name: 'GREG',
      legs: '#4a5068',
      palette: { H: '#3a2618', S: '#f0b49a', E: '#4a7ab8', B: '#6b4a2e', T: '#ffffff', W: '#f6f6f8', w: '#c9c9d6', k: '#8a8aa0' },
      map: [
        '..H.HHH.HH..',
        '..HHHHHHHH..',
        '..HSSSSSSH..',
        '..SSESSESS..',
        '..SSSSSSSS..',
        '..BSBBBBSB..',
        '..BBTTTTBB..',
        '...BBBBBB...',
        '.WWwWBBWwWW.',
        '.WWWWWwWWWW.',
        '.WWWWWkWWWW.',
        '.WWWWWwWWWW.',
        '.SWWWWkWWWS.',
        '..WWWWwWWW..'
      ]
    },
    {
      // Buzzed dark hair, navy-framed sunglasses, calm look; white shirt with a black-and-gray floral print.
      id: 'romer',
      name: 'ROMER',
      legs: '#3a4152',
      palette: { h: '#2a2622', S: '#d9a27a', F: '#1e2a4a', G: '#2c3138', l: '#8fa4c4', M: '#a8685a', W: '#eef0f4', D: '#3a3a44', g: '#8a8c96' },
      map: [
        '............',
        '...hhhhhh...',
        '..hSSSSSSh..',
        '..FlGFlGFS..',
        '..SSSSSSSS..',
        '..SSSSSSSS..',
        '...SSMMSS...',
        '....SSSS....',
        '.WDWWSSWWgW.',
        '.WWDWgWWDWg.',
        '.gWWDWWgWWD.',
        '.WDWWgDWWWW.',
        '.SWgWWWDWgS.',
        '..WDWWgWWD..'
      ]
    }
  ];
})();
