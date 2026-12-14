// Original illustrations for the twelve keepsakes. Local coordinates and
// flat fills keep each stamp independent wherever it appears in the album.
const ink = '#663922', cream = '#fff3d0', white = '#fffdf4', gold = '#ffca39';
const path = (d, fill, w=3.4, stroke=ink) =>
  `<path d="${d}" fill="${fill}" stroke="${w ? stroke : 'none'}" stroke-width="${w}"/>`;
const glaze = (d, fill=white) => path(d, fill, 0);
const line = (d, stroke=ink, w=2.6) => path(d, 'none', w, stroke);
const oval = (x,y,a,b,fill,w=0,stroke=ink) =>
  `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${fill}" stroke="${w ? stroke : 'none'}" stroke-width="${w}"/>`;
const dot = (x,y,r,fill,w=0) => oval(x,y,r,r,fill,w);
const turn = (degrees,x,y,art) => `<g transform="rotate(${degrees} ${x} ${y})">${art}</g>`;
const sparkle = (x,y,r,fill=gold) =>
  `<g transform="translate(${x} ${y}) scale(${r/10})">`+
  path('M0-11 Q1-2 9 0 Q1 1 0 11 Q-1 2-9 0 Q-1-2 0-11Z',fill,2.1)+ '</g>';
const eyes = (x,y,space) => [-1,1].map(s=>oval(x+s*space,y,2.2,2.9,ink)+dot(x+s*space-.5,y-.9,.8,white)).join('');
const blush = (x,y,space) => [-1,1].map(s=>oval(x+s*space,y,3.7,2.3,'#fa9779')).join('');
const smile = (x,y) => eyes(x,y,8.2)+blush(x,y+4.8,12.2)+line(`M${x-3} ${y+3}q3 4.7 6 0`,ink,2);
const bow = color =>
  path('M47 67C30 55 26 64 30 76Q33 82 46 73L52 73C69 82 71 77 66 63Q62 59 51 67Z',color,2.9)+
  line('M38 69L44 70 M58 69L53 70',ink,1.8)+dot(48,70,5,color,2.4)+dot(46.5,68.5,1.8,white);

const flower = 'M33 20C37 1 59 1 63 20C81 13 93 31 79 44C97 52 88 75 70 71C72 90 52 96 42 81C28 95 9 83 17 65C-2 61 1 39 19 37C9 23 22 11 33 20Z';
const cookie = 'M76 31C73 39 78 48 88 47C93 61 77 83 67 83C56 91 38 90 31 84C15 80 5 65 8 52C4 42 12 24 23 20C29 9 51 3 61 11C57 22 64 32 76 31Z';
const appleShape = 'M40 28C9 13-2 51 21 77Q32 91 47 85Q63 93 76 77C95 51 85 17 54 27Q48 30 40 28Z';
const critter = (fur,inner,nose) =>
  oval(48,68,22,19,fur,3.4)+oval(48,76,12,10,inner)+
  turn(24,29,65,oval(29,65,8,12,fur,3))+turn(-24,67,65,oval(67,65,8,12,fur,3))+
  [-1,1].map(s=>turn(s*20,48+s*17,78,oval(48+s*17,78,11,12,fur,3.2)+oval(48+s*17,79,6.8,7.5,inner))).join('')+
  path('M21 42C20 26 33 19 48 19C64 19 76 27 75 42C80 55 68 65 48 65C29 65 16 55 21 42Z',fur)+
  glaze('M22 47C25 62 62 66 74 47C71 69 21 67 22 47Z',inner)+
  oval(48,51,12,8.5,inner)+eyes(48,41.5,11)+blush(48,49,18)+
  path('M44 47Q48 44 52 47Q53 49 48 52Q43 50 44 47Z',nose,1.4)+
  line('M48 52Q45 56 42 53 M48 52Q51 56 54 53',ink,1.85);

const art = {
  daisy: path(flower,white)+
    glaze('M12 43Q7 63 32 54Q10 77 33 81L45 70Q54 92 64 78L64 61Q85 73 87 52Q90 72 69 70Q70 94 51 86L42 79Q23 96 18 74L19 64Q0 60 12 43','#f6deb6')+
    line('M33 20Q35 24 35 29 M63 20L60 29M79 44L70 44M70 71L65 64M42 81L43 72M17 65L26 60M19 37L26 40','#c38c55',2.4)+
    dot(48,48,22,gold,3.2)+glaze('M29 52Q48 77 68 47C67 73 34 74 29 52Z','#ffa52a')+
    line('M35 38Q40 32 46 32',cream,3.8)+smile(48,46),
  radio: turn(-5,48,47,
    path('M22 35V26Q22 12 38 12H58Q74 12 74 26V35H67V27Q67 19 58 19H38Q29 19 29 27V35Z','#f8be60')+
    line('M19 75V81H27V75 M69 75V81H77V75',ink,5)+
    path('M8 46Q8 29 27 29H69Q88 29 88 46V60Q88 78 69 78H27Q8 78 8 60Z','#89cea3')+
    glaze('M10 55Q12 68 24 69H70Q85 67 86 52V62Q85 76 70 76H24Q10 76 10 61Z','#54a893')+
    line('M17 39Q20 34 29 34H58','#e0ffcb',3.3)+
    path('M24 41H71C83 41 83 58 71 58H24C13 58 13 41 24 41Z',cream,2.8)+
    line('M24 47H72M24 52H72','#865137',2.4)+
    dot(23,66,5.9,'#f9ae31',2.5)+dot(21.5,64,1.9,cream)+dot(73,66,5.9,'#f9ae31',2.5)+dot(71.5,64,1.9,cream)+
    line('M38 66H58',ink,4.5)+line('M43 64V68','#ffdd6c',2)),
  cookie: path(cookie,'#ffcb76')+
    glaze('M10 45Q14 76 44 78Q69 80 86 52Q84 74 66 81C54 88 41 88 31 82Q5 72 10 45','#dd8138')+
    line('M17 35L24 27M31 21L41 17','#ffe6a0',4)+
    [[22,48],[42,29],[53,68],[65,44],[32,65],[43,48]].map(([x,y],i)=>
      turn(i*68,x,y,path(`M${x-5} ${y+2}q1-12 9-5q6 9-7 8Z`,'#8d4927',2)+dot(x-1,y-2,1.6,'#c97b41'))).join('')+
    dot(75,62,2.2,'#a35429')+dot(54,38,1.9,'#bd6a2e')+dot(29,36,1.7,'#bd6a2e')+
    dot(77,14,5,'#ffbc58',2.7)+dot(88,28,3.3,'#ffbc58',2.2),
  postcard: turn(-10,48,49,
    path('M9 21H87V78H9Z','#eaa864')+
    path('M9 17H87V74H9Z',cream)+path('M16 24H80V67H16Z','#94ddea',2.3)+
    dot(31,37,7.5,'#ffda55',2)+
    path('M17 56Q36 31 56 58L79 45V66H17Z','#85bb69',0)+
    line('M17 56Q36 31 56 58','#558745',2.1)+
    glaze('M17 62Q53 40 79 59V66H17Z','#94cf68')+
    glaze('M45 53L55 43L66 53V64H45Z',white)+line('M45 53V63H66V53',ink,2.2)+
    path('M41 54L55 40L70 54Z','#ef6a46',2.3)+line('M55 63V58',ink,4.5)+
    dot(29,61,2.4,white)+dot(37,56,2,white)+
    turn(18,75,29,path('M61 16H85V41H61Z',white,2.9)+
      path('M65 20H81V37H65Z','#f99871',1.8)+glaze('M73 34C59 25 71 21 73 26C76 20 86 25 73 34',white))),
  soup: line('M27 27C36 20 20 17 29 10 M46 23C55 17 39 12 49 6 M65 27C73 22 60 18 66 13','#b16d42',3.3)+
    path('M21 49C-1 37-1 64 21 62 M75 49C97 37 97 64 75 62','#fb7250')+
    path('M15 45H81L78 69Q77 84 60 84H36Q19 84 18 69Z','#f44730')+
    glaze('M19 55L76 54Q80 81 61 82H34Q22 81 21 70Q30 80 57 75Q68 72 68 58Z','#c32c23')+
    line('M26 60L27 68','#ffab66',5)+line('M36 79H55','#ec533a',2.7)+
    oval(48,32,9.1,5.5,'#90512d',3)+line('M45 30H49','#ffcd75',2.2)+
    path('M15 44Q21 33 48 33Q75 33 81 44Z','#ff7351')+line('M30 39L39 37',cream,2.4)+
    path('M15 44H81Q89 48 81 52H15Q7 48 15 44Z','#ffab56',3.1),
  pancake: oval(48,73,42,14,'#71c9bf',3.2)+oval(48,70,41.4,12.8,white,2.6)+
    [65,54,43].map(y=>path(`M14 ${y-3}C14 ${y-18} 82 ${y-18} 82 ${y-3}v6c0 15-68 15-68 0Z`,'#ffc55a',3)+
      oval(48,y-3,34,10,'#dc802c',2.5)).join('')+
    glaze('M17 39C16 28 81 27 80 39Q69 51 17 39','#ffda67')+
    path('M26 39Q42 28 70 38Q79 42 69 47L69 55C69 64 58 63 59 55Q58 48 51 50Q44 49 45 58C45 71 33 70 34 60V49Q34 45 29 45Q22 44 26 39Z','#e67720',2.6)+
    line('M38 50V56M64 47V51','#ffce53',3)+
    turn(12,47,27,path('M31 23C31 7 65 9 65 23C65 31 53 44 48 44C42 44 31 31 31 23Z','#ff493f',3.2)+
      path('M35 16L43 15L46 6L52 13L62 10L58 17L64 21L51 20L47 25L43 20L32 21Z','#79ba51',2.3)+
      line('M38 25L40 28 M47 32V34 M56 26L55 29',cream,2.7)),
  bunny: path('M28 38C2 31 4 6 18 7C31 7 37 19 40 30 M55 27C56 9 71-2 80 9C89 20 77 36 69 39',cream)+
    glaze('M30 31C5 24 14 4 23 16Q31 25 30 31 M65 29C60 19 74 5 76 16Q77 22 65 29','#ffad93')+
    critter(white,'#ffdfbc','#ae5838')+bow('#65aeeb'),
  moon: turn(-13,46,48,
    path('M56 9C29 6 9 24 9 49C9 78 36 93 59 85C72 81 81 71 84 58C64 74 40 58 40 38Q40 20 56 9Z','#ffce39',3.8)+
    glaze('M12 46C11 71 34 90 58 83Q75 77 80 63C60 87 14 71 12 46','#fa9323')+
    line('M21 35Q26 24 37 20','#fff7b5',5)+
    line('M24 53Q28 58 32 53',ink,2.9)+oval(29,61,4,2.7,'#ff956c'))+
    sparkle(63,28,14)+sparkle(83,44,7,cream)+dot(80,14,2.5,'#e78b24'),
  bear: dot(24,25,14.3,'#c77a40',3.3)+dot(72,25,14.3,'#c77a40',3.3)+
    dot(24,25,7.6,'#804022')+dot(72,25,7.6,'#804022')+
    critter('#ca8044','#ffce8d',ink)+bow('#ffcd2f'),
  letter: turn(8,48,48,
    path('M9 23H87V78H9Z','#f4bc6e')+path('M9 20H87V75H9Z',cream)+
    path('M10 74L47 42L86 74Z','#ffe0a0',2.9)+
    path('M10 21L44 52Q48 55 52 52L86 21Z',white,3.1)+
    line('M17 26L37 44M79 26L59 44','#e7bd80',2)+
    path('M48 42C39 29 23 44 37 56L48 65L59 56C73 43 57 29 48 42Z','#f55b4c',3.1)+
    line('M37 47Q37 43 41 43','#ffb791',3.4))+
    sparkle(17,13,8)+sparkle(79,77,9),
  apple: path('M46 36C46 22 38 13 33 10Q36 5 41 7Q51 18 51 35Z','#925126',3)+
    path('M48 25Q51 3 74 7Q71 26 48 25Z','#87c943',3)+line('M50 23L64 14','#4c802d',2.5)+
    path(appleShape,'#ff5342',3.8)+
    glaze('M13 48Q28 94 62 73Q78 63 82 39C91 57 73 95 48 83C28 92 14 70 13 48','#cf2927')+
    line('M36 30Q47 37 56 30','#a52c17',2.5)+
    line('M24 48Q24 40 31 37','#ffe6b3',6.2)+dot(25,57,2.8,'#ffe6b3')+smile(53,53),
  fish: turn(-19,48,48,
    path('M67 49C73 32 84 30 90 30Q92 43 83 49Q91 57 88 68C79 67 69 61 67 49Z','#ff8850')+
    path('M31 34Q39 16 60 24L54 36 M38 63Q46 81 61 74L54 62','#ffb263',3.1)+
    path('M8 48C13 24 51 19 74 49C54 80 12 73 8 48Z',white,3.6)+
    glaze('M12 46C15 34 31 30 39 30Q46 33 42 39Q34 47 23 41Q17 40 12 46 M49 33C57 36 61 39 65 43Q59 46 65 56Q58 64 46 66Q38 57 47 53Q54 47 49 33','#ff7633')+
    dot(23,47,4,ink)+dot(22,46,1.4,white)+oval(23,55,4,2.5,'#ffad92')+
    line('M13 54Q17 56 18 53 M32 44Q38 52 32 59',ink,2.4)+
    path('M40 49Q51 42 55 51Q49 60 40 54','#ffb960',2.6))+
    dot(16,28,5.4,'#aaece7',2.5)+dot(27,14,3.8,'#dff9ff',2.2),
};

export function sticker(id) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" class="sticker" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round">${Object.hasOwn(art, id) ? art[id] : ''}</svg>`;
}
