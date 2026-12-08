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
    }
  ];
})();
