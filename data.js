// Spēles dati: ieroči, uzlabojumi, atradumi, varoņi, ienaidnieki.
const svg = s => `<svg viewBox="0 0 24 24" fill="none" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
const P = (d, f, s) => `<path d="${d}" fill="${f || 'none'}"${s ? ` stroke="${s}" stroke-width="2.2"` : ''}/>`;
const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const ICON = {
  missile: svg(P('M12 1l3 7 8 1-6 5 2 8-7-4-7 4 2-8-6-5 8-1z', '#b56bff') + P('M12 6l1.6 4 4 .6-3 2.6.9 4.2-3.5-2-3.5 2 .9-4.2-3-2.6 4-.6z', '#f0d0ff')),
  fireball: svg(P('M3 2c7 1 18 4 18 13 0 10-16 10-16 0 0-3 1-5 0-7 3 1 4 2 4 3 1-4-3-7-6-9z', '#ff6a1f') + C(13, 15.5, 4.5, '#ffd84a') + C(13.5, 16, 2, '#fff')),
  frost: svg(P('M12 1l4 7-1 14-3 1-3-1L8 8z', '#7fd4ff') + P('M12 1v22l-3-1L8 8z', '#d8f6ff') + P('M4 9l3 4v6zM20 9l-3 4v6z', '#4aa3ee')),
  skull: svg(P('M3 10C3-1 21-1 21 10c0 4-2 5-3 6v5H6v-5c-1-1-3-2-3-6z', '#efe6d0') + C(8.5, 11, 2.7, '#2a1226') + C(15.5, 11, 2.7, '#2a1226') + P('M12 13l1.5 3h-3z', '#2a1226') + P('M10 18v3M14 18v3', '', '#2a1226')),
  bat: svg(P('M12 8l2-3 1 4c3-3 6-3 8-2-1 2-1 4-1 7-2-1-4-1-5 1-1-1-3 0-5 4-2-4-4-5-5-4-1-2-3-2-5-1 0-3 0-5-1-7 2-1 5-1 8 2l1-4z', '#6a4a8c') + C(10.4, 11, 1, '#ff4b4b') + C(13.6, 11, 1, '#ff4b4b')),
  potion: svg(P('M9 2h6v2h-1v5c4 2 6 5 6 8 0 7-16 7-16 0 0-3 2-6 6-8V4H9z', '#dff0e8') + P('M5 15h14c2 9-16 9-14 0z', '#6fd83a') + C(10, 17.5, 1.4, '#d4ff9a') + C(14, 19, 1.1, '#d4ff9a') + P('M9 1h6v3H9z', '#a8743c')),
  dia: svg(P('M6 3h12l5 6-11 13L1 9z', '#7fd4ff') + P('M6 3l3 6h6l3-6z', '#e6f8ff') + P('M9 9l3 13L1 9z', '#4aa3ee') + P('M9 9h6l-3 13z', '#b4e8ff')),
  cup: svg(P('M7 2h10v6c0 8-10 8-10 0z', '#ffc233') + P('M7 4H3c0 5 2 6 5 6M17 4h4c0 5-2 6-5 6', '', '#ffc233') + P('M11 13h2v4h4v4H7v-4h4z', '#e09a1c') + P('M9 4h2v6H9z', '#fff0a0')),
  pot: svg(P('M12 14V8', '', '#5f9a3c') + C(12, 3.4, 2.4, '#ff7ab0') + C(8.6, 6, 2.4, '#ff7ab0') + C(15.4, 6, 2.4, '#ff7ab0') + C(10, 9, 2.2, '#ff7ab0') + C(14, 9, 2.2, '#ff7ab0') + C(12, 6.4, 2, '#ffe45c') + P('M5 13h14v3H5zM6.5 17h11L16 23H8z', '#d9733f')),
  pike: svg(P('M23 1L10 6l8 8z', '#ffb01f') + P('M23 1l-9 7 3 3z', '#ffe45c') + C(9, 15, 7.500, '#6a4a42') + C(7, 13, 2, '#ff7a1f') + C(11.500, 17.500, 1.600, '#ff7a1f') + C(6.500, 18.500, 1.200, '#ffb01f')),
  hammer: svg(P('M10 10l4 3-6 10-4-3z', '#c98a4a') + P('M7 4l13 6-3 6L4 9z', '#c9c4d6') + P('M7 4l13 6-1 2L6 6z', '#fff')),
  net: svg(C(12, 12, 10.500, '#4a3a5a') + P('M12 2l8.500 15h-17zM12 22L3.500 7h17z', '', '#c98aff') + P('M6 12c4-5 8-5 12 0-4 5-8 5-12 0z', '#d8ff9a') + C(12, 12, 2.300, '#1c0d18')),
  scythe: svg(P('M19 22L10 5', '', '#c98a4a') + P('M11 7C8 1 1 4 1 13c3-5 7-5 11-3z', '#e6ecf5')),
  peas: svg(P('M3 21L13 11', '', '#8a5a30') + P('M16 1l1.600 5 5 1.600-5 1.600-1.600 5-1.600-5-5-1.600 5-1.600z', '#8fe0ff') + C(5, 7, 1.7, '#ecb0ff') + C(20, 18, 1.7, '#ecb0ff')),
  ember: svg(P('M2 21c0-6 4-6 4-11 4 3 5 7 4 11zM12 21c-1-7 5-8 4-17 6 5 8 12 5 17z', '#ff7a1f') + P('M14 21c0-4 3-5 3-8 2 3 3 6 1 8zM4 21c0-2 1-3 2-5 1 2 2 3 1 5z', '#ffe45c')),
  broom: svg(P('M21 2l1 5L10 18l-3-3z', '#ffe45c') + P('M21 2c-3 0-5 2-6 5-1-2-3-2-4-1 1 2 0 4-2 6 0-1-1-2-2-2 0 3-1 4-1 5l2 2 11-10z', '#ff7a1f') + P('M4 13l7 7M7.5 16.5L3 21', '', '#8a5a30')),
  needle: svg(P('M3 21L15 5l4 4z', '#fff') + P('M15 5l6-3-2 7z', '#ffc233')),
  bee: svg(P('M4 2l5 10-2 1L3 4zM20 2l-5 10 2 1 4-9zM11 6h2v12h-2z', '#a8fff0') + P('M5 14l5-2M19 14l-5-2M8 18h8', '', '#ffc233') + P('M12 18v4', '', '#8a5a30')),
  cone: svg(C(11, 14, 8.5, '#3a3846') + C(8, 11, 2.4, '#8f8ba0') + P('M15 7l3-4', '', '#c98a4a') + P('M19 0l1 2.500 3 .5-2 2 .5 3-2.500-1.500-2 1 .5-2.500-2-2 2.500-.5z', '#ffc233')),
  cheese: svg(P('M12 0l3.500 8.500L24 12l-8.500 3.500L12 24l-3.500-8.500L0 12l8.500-3.500z', '#c4cede') + P('M12 0v12H0l8.500-3.500zM12 24V12h12l-8.500 3.500z', '#7d889c') + C(12, 12, 2.6, '#a3202c')),
  bolt: svg(P('M14 1L4 14h6l-2 9 12-14h-7z', '#ffe45c')),
  steam: svg(C(12, 12, 10.500, '#c8382a') + C(12, 12, 6.500, '#3a1420') + P('M12 0c3 3 3 5 1 7-3-1-3-4-1-7zM24 12c-3 3-5 3-7 1 1-3 4-3 7-1zM12 24c-3-3-3-5-1-7 3 1 3 4 1 7zM0 12c3-3 5-3 7-1-1 3-4 3-7 1z', '#ffb01f')),
  wing: svg(P('M21 2l1 5L10 18l-3-3z', '#e6ecf5') + P('M21 2L8.5 16.5 7 15z', '#a9b4c8') + P('M4 13l7 7M7.5 16.5L3 21', '', '#c98a4a')),
  nut: svg(P('M5 21L16 5', '', '#a8642a') + P('M11 3c5-3 10 1 11 8-4-1-6-1-8 1L9 8c2-1 3-2 2-5z', '#dfe7f2') + P('M22 11c-4-1-6-1-8 1l-2-2c3-2 6-2 10 1z', '#8f9bb0')),
  fire: svg(P('M12 1c1 6 8 8 7 15-1 8-13 8-14 0 0-4 3-5 3-8 2 1 3 2 3 4 2-3 2-7 1-11z', '#ff8a2b') + P('M12 13c4 4 3 8 0 8s-4-4 0-8z', '#ffe45c')),
  mug: svg(P('M4 7h12v14H4z', '#8a4a20') + P('M16 10h5v7h-5', '', '#efd3a4') + C(6, 6, 3, '#fff') + C(10, 5, 3.4, '#fff') + C(14, 6, 3, '#fff')),
  horn: svg(P('M2 10l5-1L20 3v18L7 15l-5-1z', '#ffc233') + P('M7 9v6', '', '#34182b')),
  shoe: svg(P('M3 5h7l2 7c5 1 9 2 9 7H3z', '#c9803f') + P('M3 19h18M7 8l4-1M8 11l4-1', '', '#fff')),
  bread: svg(P('M3 11c-3-7 21-7 18 0v9H3z', '#5b2e18') + P('M8 9l2 4M12 8l2 4M16 9l1 3', '', '#d9a36b')),
  tea: svg([0, 60, 120, 180, 240, 300].map(a => `<ellipse cx="12" cy="5" rx="3" ry="4.4" fill="#fff" transform="rotate(${a} 12 12)"/>`).join('') + C(12, 12, 4, '#ffc233')),
  clover: svg(P('M12 13c2 3 1 7 3 9', '', '#2f7d3a') + C(8, 8, 4.4, '#5fc05a') + C(16, 8, 4.4, '#5fc05a') + C(8, 15, 4.4, '#5fc05a') + C(16, 15, 4.4, '#5fc05a')),
  magnet: svg(P('M4 3v9a8 8 0 0016 0V3h-5v9a3 3 0 01-6 0V3z', '#d8322a') + P('M4 3h5v4H4zM15 3h5v4h-5z', '#fff')),
  globe2: svg(C(12, 8, 7, '#3f8fd8') + P('M7 5c3-2 4 1 6 0 1 3-3 3-3 6-3 0-4-3-3-6zM15 9c2-1 3 1 3 2l-3 3z', '#6fbf4a') + P('M4 12l3 4v7h10v-7l3-4', '', '#e8e2d2') + C(12, 17, 3, '#e8e2d2')),
  pot2: svg(P('M5 13h14l-2 10H7z', '#d8763c') + P('M4 11h16v3H4z', '#e89a5a') + P('M12 12V7', '', '#5f9c3c') + C(9, 5, 2.6, '#ffc233') + C(15, 5, 2.6, '#ffc233') + C(12, 3, 2.6, '#ffc233') + C(12, 7, 2.6, '#ffc233') + C(12, 5, 2, '#fff')),
  chest3: svg(P('M2 11C2 3 22 3 22 11z', '#a82c50') + P('M2 11h20v10H2z', '#7a1f3a') + P('M4 5h3v16H4zM17 5h3v16h-3zM2 10h20v2H2z', '#ffc233') + P('M9 8h6v7H9z', '#ffe45c') + C(12, 11.5, 1.8, '#58e8ff')),
  chest2: svg(P('M2 11C2 3 22 3 22 11z', '#a65c28') + P('M2 11h20v10H2z', '#8a4a20') + P('M5 5h3v16H5zM16 5h3v16h-3z', '#ffc233') + P('M10 9h4v6h-4z', '#ffe45c')),
  swords2: svg(P('M2 2l3 0 13 14-2 2L2 5z', '#dfe6f0') + P('M22 2l-3 0L6 16l2 2L22 5z', '#b8c4d8') + P('M3 14l7 7M21 14l-7 7', '', '#ffc233') + P('M4 21l3-3M20 21l-3-3', '', '#8a4a20')),
  gate2: svg(P('M2 23V9C2-2 22-2 22 9v14h-5V10c0-6-10-6-10 0v13z', '#cfc8b8') + P('M7 23V10c0-6 10-6 10 0v13z', '#5fd8ff') + P('M10 23V12c0-3 4-3 4 0v11z', '#fff')),
  silver: svg(C(12, 12, 10, '#dfe6f0') + C(12, 12, 7, '#9aa6ba') + P('M12 6l1.800 4 4.200.4-3.200 2.800 1 4.200-3.800-2.300-3.800 2.300 1-4.200L6 10.400l4.200-.4z', '#fff')),
  well: svg(P('M2 8L12 1l10 7v2H2z', '#c8452e') + P('M4 10h2v6H4zM18 10h2v6h-2z', '#8a5426') + P('M12 9v4', '', '#e8d8b0') + P('M2 15h20l-2 8H4z', '#a8a294') + C(12, 15.5, 6.5, '#3fb4f0') + C(12, 15, 2.6, '#ffd24a')),
  guard: svg(P('M12 1l10 3c0 10-3 16-10 19C5 20 2 14 2 4z', '#3f8fd6') + P('M12 4v16c-5-3-7-7-7-14z', '#8fd0ff') + C(12, 11, 3, '#ffd24a')),
  feather: svg(P('M21 1C9 2 4 9 5 17L2 23l2 0 3-5c9 0 14-6 14-17z', '#f4f8ff') + P('M5 18C8 12 12 8 18 4', '', '#6a8ab0') + P('M9 12l-3-1M12 9l-2-3M11 15l5 0', '', '#9ab4d0')),
  bounce: svg(P('M2 20L8 8l5 11 4-13', '', '#ffd24a') + C(18, 5, 4.5, '#5fd0ff') + C(16.5, 3.5, 1.5, '#fff')),
  fleece: svg(C(7, 8, 4.5, '#ffd24a') + C(16, 8, 4.5, '#ffe08a') + C(6, 14, 4.5, '#ffe08a') + C(17, 15, 4.5, '#ffd24a') + C(12, 12, 6, '#ffc233') + P('M7 19v4M16 19v4', '', '#8a5426')),
  hour: svg(P('M4 1h16v3H4zM4 20h16v3H4z', '#c98a4a') + P('M6 4h12c0 5-5 6-5 8s5 3 5 8H6c0-5 5-6 5-8S6 9 6 4z', '#d8f6ff') + P('M8 20c0-3 4-3 4-5 0 2 4 2 4 5zM9 7h6l-3 4z', '#ffc233')),
  ram: svg(P('M20 20C8 24 0 16 3 8 6 1 17 1 18 9c0 6-8 7-9 2 0-3 4-3 4-1', '', '#e8d8b0') + P('M17 18l6-1-1 6z', '#b8a273')),
  target: svg(C(12, 12, 10, '#d8322a') + C(12, 12, 7, '#fff') + C(12, 12, 4, '#d8322a') + P('M12 12L23 1M19 1h4v4', '', '#ffd24a')),
  nectar: svg(P('M8 1h8v3l-1 2c6 3 7 16-3 17C2 22 3 9 9 6L8 4z', '#ff9ad0') + P('M7 13c3-2 7 2 11 0 0 5-2 8-6 8s-6-3-5-8z', '#ffd24a')),
  hop: svg(P('M3 17c3-6 6-5 9-2 3 3 7 1 9 1v4c-6 3-14 3-18 1z', '#cfe6ff') + P('M12 13V2M7 6l5-5 5 5', '', '#5fd05a')),
  owl: svg(P('M3 3l5 3h8l5-3c2 12 0 20-9 20S1 15 3 3z', '#a8763a') + C(8, 10, 4, '#fff1d6') + C(16, 10, 4, '#fff1d6') + C(8, 10, 1.8, '#34182b') + C(16, 10, 1.8, '#34182b') + P('M10 13h4l-2 4z', '#ffb01f')),
  scroll: svg(P('M3 3h16v18H5z', '#ecd8a4') + P('M7 8c3 2 2 5 5 5s2 3 4 4', '', '#a8642a') + P('M14 15l4 4M18 15l-4 4', '', '#d8322a') + P('M1 2h20v3H1zM3 20h20v3H3z', '#c9a25a')),
  horse: svg(P('M3 22V12l5-3 3-7 3 3 6 3-1 4-5-1v3h4v8h-3v-4H7v4z', '#b87a3f') + C(14, 6.5, 1, '#34182b') + P('M8 9l4 5', '', '#7a4a24')),
  apple: svg(P('M12 7c4-4 11-1 10 6-1 6-5 10-10 9C7 23 3 19 2 13 1 6 8 3 12 7z', '#ffc233') + P('M12 7c0-3 1-5 4-6', '', '#7a4a24') + C(7, 11, 2, '#fff6c8')),
  boulder: svg(P('M4 6l8-4 9 5 1 9-6 6H7l-5-7z', '#8f939c') + P('M4 6l8 4 9-3M12 10l-1 12', '', '#5a5e68')),
  question: svg(C(12, 12, 10, '#5b3f9a') + P('M8 9c0-6 9-5 8 0-1 3-4 2-4 6', '', '#ffd24a') + C(12, 19, 1.6, '#ffd24a')),
  crown2: svg(P('M2 6l5 5 5-9 5 9 5-5-2 14H4z', '#ffc233') + C(12, 14, 2.2, '#d8322a') + P('M4 18h16v3H4z', '#d89a1c')),
  shell: svg(P('M2 17C2 1 22 1 22 17z', '#3f9a5d') + P('M8 17l2-7h4l2 7M10 10L8 6M14 10l2-4', '', '#1c5233')),
  book: svg(P('M3 4c4-1 7 0 9 2 2-2 5-3 9-2v15c-4-1-7 0-9 2-2-2-5-3-9-2z', '#fff') + P('M12 6v14M6 9h3M15 9h3M6 13h3M15 13h3', '', '#58a')),
  eggs: svg('<ellipse cx="8" cy="13" rx="6" ry="8" fill="#fff"/><ellipse cx="16" cy="14" rx="6" ry="8" fill="#ffd9a0"/>'),
  spring: svg(P('M5 21h14M6 17l12-3M6 13l12-3M6 9l12-3M5 3h14', '', '#fff')),
  thorn: svg(C(12, 12, 6, '#8a4fc0') + P('M12 1v5M12 18v5M1 12h5M18 12h5M4 4l4 4M16 16l4 4M20 4l-4 4M8 16l-4 4', '', '#cfa4ff')),
  berry: svg(C(8, 16, 6, '#d8322a') + C(17, 15, 5, '#b41f2c') + P('M8 10c1-5 5-7 9-8M17 10V2', '', '#5fc05a')),
  honey: svg(P('M5 8h14l1 5-2 8H6l-2-8z', '#ffb01f') + P('M5 3h14v4H5z', '#8a4a20') + P('M9 12v4', '', '#fff')),
  acorn: svg(C(12, 12, 10, '#ffc233') + C(12, 12, 7, '#e89a1c') + P('M12 6l1.800 4 4.200.4-3.200 2.800 1 4.200-3.800-2.300-3.800 2.300 1-4.200L6 10.400l4.200-.4z', '#fff0a0')),
  ice: svg(P('M12 1v22M2 6l20 12M22 6L2 18', '', '#bdf0ff')),
  heart: svg(P('M12 21C-4 10 6-1 12 7c6-8 16 3 0 14z', '#ff5a50')),
  eye: svg(P('M1 12C6 3 18 3 23 12 18 21 6 21 1 12z', '#efe6d0') + C(12, 12, 5.4, '#b03ae0') + P('M12 7c2 3 2 7 0 10-2-3-2-7 0-10z', '#1a0a20') + P('M4 5l2 3M12 2v3M20 5l-2 3', '', '#b03ae0')),
  coins: svg('<ellipse cx="9" cy="18" rx="8" ry="4" fill="#d18a14"/><ellipse cx="9" cy="16" rx="8" ry="4" fill="#ffc233"/><ellipse cx="15" cy="11" rx="8" ry="4" fill="#d18a14"/><ellipse cx="15" cy="9" rx="8" ry="4" fill="#ffd65c"/><ellipse cx="15" cy="9" rx="4.4" ry="2" fill="#fff0a0"/>'),
  echo: svg(P('M5 4l9 8-9 8z', '#7fd4ff') + P('M12 4l9 8-9 8z', '#fff') + P('M1 8l3 4-3 4', '', '#4aa3ee')),
  drop: svg(P('M12 1c5 8 8 11 8 15 0 9-16 9-16 0 0-4 3-7 8-15z', '#d8122a') + P('M8 15c0 3 2 4 4 4', '', '#ff9aa0')),
  crown: svg(P('M2 7l5 5 5-9 5 9 5-5-2 13H4z', '#ffc233') + C(12, 14, 2, '#d8322a') + P('M4 18h16v3H4z', '#d18a14')),
  shard: svg(P('M9 1l7 6-3 8 6 8-11-5-5-9z', '#bfe9ff') + P('M9 1l1 9-2 8M10 10l6-3', '', '#5aa8d8') + P('M19 3l3 3-3 3-2-3z', '#ff6a7a')),
  clock: svg(C(12, 12, 10, '#8a5426') + C(12, 12, 7.8, '#fff1d6') + P('M12 7v5l4 2', '', '#34182b')),
  swords: svg(P('M3 2l3 0 12 13-3 3L3 5z', '#e6ecf5') + P('M21 2l-3 0L6 15l3 3L21 5z', '#b4c0d4') + P('M4 14l6 6M20 14l-6 6M5 19l-3 3M19 19l3 3', '', '#ffc233')),
  up: svg(P('M12 1l10 11h-6v10H8V12H2z', '#ffd65c') + P('M12 5l5 6h-3v8h-4', '#fff0a0')),
  holy: svg(P('M10 7L3 23h18L14 7z', '#ffb81f') + P('M11 7l-3 16h8L13 7z', '#fff6c8') + P('M12 1c5 0 9 2 9 5s-4 5-9 5-9-2-9-5 4-5 9-5zm0 3C9 4 6 5 6 6s3 2 6 2 6-1 6-2-3-2-6-2z', '#ffe45c')),
  lava: svg(P('M1 21l4-6 3 2 3-5 4 5 3-3 5 7z', '#4a2a2a') + P('M12 1c4 5 5 8 3 12 3-1 3-3 3-5 3 6 1 11-6 12-7-1-9-6-5-12 0 2 1 3 2 4 0-5 1-7 3-11z', '#ff6a1f') + P('M12 9c2 3 3 5 1 8-4 0-4-4-1-8z', '#ffe45c')),
  jav: svg(P('M2 22L11 11 8 10 22 1 14 12l3 1z', '#ffe45c') + P('M22 1l-8 7 1 1z', '#fff')),
  bow: svg(P('M6 2c12 3 14 14 12 18', '', '#a8642a') + P('M6 2l12 18', '', '#fff1d6') + P('M2 20L16 7', '', '#c98a4a') + P('M20 3l-1 7-6-5z', '#e6ecf5') + P('M1 17l3 1 1 4-3-1z', '#d8322a')),
  breath: svg(P('M1 4h9l3 4-2 3H5l6 3-2 5H1z', '#c8382a') + P('M7 11l1.500-2.500L10 11zM6 11l1 3 1.500-1z', '#fff') + C(6, 7, 1.3, '#ffe45c') + P('M11 12c5-6 8-3 12-6-1 4 1 6-1 9s-7 4-11 0z', '#ff7a1f') + P('M12 12c4-2 5-1 8-2-1 3-4 5-8 2z', '#ffe45c')),
  punch: svg(P('M4 8h15v9l-4 5H8l-4-5z', '#6fae7a') + P('M4 9V5h4v5M8 6V3h4v7M12 6V3h4v7M16 7V5h4v6', '#8fcf95', '#2f5f42') + P('M8 18h8v4H8z', '#efe6d0')),
  fist: svg(P('M5 9h14v8l-4 5H9l-4-5z', '#ffb98a') + P('M5 9V6h4v5M9 6V4h4v7M13 5h4v6', '#ffb98a', '#8a3d20'))
};
const RAR = [['Common', '#8c6a57'], ['Uncommon', '#2f8f5b'], ['Rare', '#7a45c9'], ['Legendary', '#e08a00']];

const WEAPONS = {
  holy: { n: "Heaven's Light", d: 'Pillars of light fall from the sky. From Heaven', dmg: 26, cd: 1.5, count: 2, area: 2, ups: { dmg: .27, rate: .15, count: 1, area: .17 } },
  lava: { n: 'Hellfire', d: 'The ground cracks open and burns. From Hell', dmg: 11, cd: 1.7, count: 2, area: 2, ups: { dmg: .28, rate: .14, count: 1, area: .16 } },
  jav: { n: 'Thunder Javelin', d: 'Pierces the horde, lightning strikes what it hits', dmg: 20, cd: 1.15, count: 1, area: 1.7, ups: { dmg: .27, rate: .15, count: 1, area: .16 } },
  bow: { n: 'Hunting Bow', d: 'Fast arrows that pierce the first enemy they hit', dmg: 17, cd: .8, count: 1, area: 1, ups: { dmg: .26, rate: .16, count: 1 } },
  punch: { n: 'Ogre Fists', d: 'Giant punches knock whole rows flying', dmg: 26, cd: .95, count: 1, area: 1.5, ups: { dmg: .28, area: .16, rate: .15, count: 1 } },
  breath: { n: 'Fire Breath', d: 'Roaring flames straight from the mouth', dmg: 7, cd: 1.5, count: 1, area: 7, ups: { dmg: .27, area: .13, rate: .14, count: 1 } },
  missile: { n: 'Magic Missiles', d: 'Homing stars that never lose their target', dmg: 16, cd: 1.05, count: 2, area: .55, g: { v: 17, home: 9, pier: 0 }, ups: { dmg: .26, count: 1, rate: .15 } },
  fireball: { n: 'Fireball', d: 'Explodes on the first enemy it hits', dmg: 24, cd: 1.35, count: 1, area: 3, g: { v: 20, pier: 0, boom: [1, .5, .12] }, ups: { dmg: .27, area: .16, rate: .15, count: 1 } },
  frost: { n: 'Frost Shards', d: 'Cut through several enemies and slow them', dmg: 14, cd: 1, count: 2, area: .6, g: { v: 23, pier: 3, sl: 1.8 }, ups: { dmg: .26, count: 1, rate: .15, area: .15 } },
  skull: { n: 'Cursed Skull', d: 'A slow skull that hunts and passes through foes', dmg: 22, cd: 1.7, count: 1, area: 1, g: { v: 10, home: 5, pier: 7, t: 4 }, ups: { dmg: .27, count: 1, area: .17, rate: .14 } },
  bat: { n: 'Blood Bats', d: 'Bats bite the horde and bring you health', dmg: 11, cd: 1.5, count: 2, area: .6, g: { v: 14, home: 7, pier: 4, t: 3.5, leech: .35 }, ups: { dmg: .26, count: 1, rate: .15 } },
  potion: { n: 'Witch Brew', d: 'The flask leaves a bubbling poison puddle', dmg: 9, cd: 2.1, count: 1, area: 3, ups: { dmg: .28, area: .17, rate: .15, count: 1 } },
  pike: { n: 'Meteor', d: 'A burning rock bounces through the horde', dmg: 20, cd: 1.6, count: 1, area: 2.6, ups: { dmg: .26, area: .16, rate: .15, count: 1 } },
  hammer: { n: "War Hammer", d: "Drops from the sky and stuns", dmg: 38, cd: 1.9, count: 1, area: 3.3, ups: { dmg: .28, area: .15, rate: .14, count: 1 } },
  net: { n: 'Stone Curse', d: 'A gorgon rune turns monsters to stone', dmg: 8, cd: 2.8, count: 1, area: 3.4, ups: { dmg: .3, area: .18, rate: .15, count: 1 } },
  scythe: { n: 'Scythe', d: "Spins outward in a growing spiral", dmg: 18, cd: 2.3, count: 1, area: 1.5, ups: { dmg: .27, count: 1, area: .16, rate: .15 } },
  peas: { n: 'Magic Wand', d: 'A rapid stream of magic sparks', dmg: 6, cd: .2, count: 1, area: 1, ups: { dmg: .27, rate: .16, count: 1 } },
  ember: { n: 'Blazing Trail', d: "Leaves burning footprints as you run", dmg: 9, cd: .34, count: 1, area: 1.5, ups: { dmg: .3, area: .17, rate: .1 } },
  broom: { n: 'Flaming Sword', d: 'A burning blade spins around you', dmg: 22, cd: 1, count: 1, area: 4.3, ups: { dmg: .27, area: .14, rate: .16 } },
  needle: { n: 'Light Spears', d: "Throws spears of light at the nearest enemy", dmg: 14, cd: .75, count: 2, area: 1, ups: { dmg: .25, rate: .16, count: 1 } },
  cone: { n: 'Cannonballs', d: "Lobs a cannonball that explodes in the crowd", dmg: 24, cd: 1.7, count: 1, area: 3.4, ups: { dmg: .25, area: .16, rate: .14, count: 1 } },
  wing: { n: 'Sword Slash', d: "A wide slash in front that knocks back", dmg: 24, cd: 1.05, count: 1, area: 5, ups: { dmg: .28, area: .14, rate: .15 } },
  bolt: { n: 'Thunder', d: "Lightning strikes random enemies", dmg: 27, cd: 1.5, count: 2, area: 1.8, ups: { dmg: .25, rate: .15, count: 1, area: .18 } },
  bee: { n: 'Spirit Swords', d: 'Glowing swords circle you and cut', dmg: 10, cd: .4, count: 2, area: 3.4, ups: { dmg: .25, count: 1, area: .12 } },
  cheese: { n: 'Giant Shuriken', d: "Spins through the horde and flies back", dmg: 17, cd: 2.2, count: 1, area: 1.3, ups: { dmg: .25, count: 1, area: .2, rate: .14 } },
  steam: { n: 'Ring of Fire', d: 'Flames burn everything close by', dmg: 6, cd: .5, count: 1, area: 3.8, ups: { dmg: .3, area: .14, rate: .14 } },
  nut: { n: 'Throwing Axe', d: 'Jumps from one enemy to the next', dmg: 15, cd: 1.3, count: 1, area: 4, ups: { dmg: .25, count: 1, rate: .16, area: .25 } }
};
const UPN = { dmg: 'damage', rate: 'speed', count: 'count', area: 'size' };

// k: statistikas atslēga, v: parastā uzlabojuma vērtība
const PASSIVES = {
  dmg: { n: 'Spark', b: 'Book of Fire', i: 'fire', k: 'dmg', v: .1, t: 'damage' },
  rate: { n: 'Battle Ale', b: 'Book of Wind', i: 'mug', k: 'rate', v: .08, t: 'attack speed' },
  area: { n: 'Horn', b: 'Book of Sound', i: 'horn', k: 'area', v: .09, t: 'attack size' },
  spd: { n: 'Swift Boots', b: 'Book of Steps', i: 'shoe', k: 'spd', v: .08, t: 'run speed' },
  hp: { n: 'Hearty Bread', b: 'Book of Bread', i: 'bread', k: 'hp', v: 20, t: 'health', flat: 1 },
  regen: { n: 'Healing Tea', b: 'Book of Herbs', i: 'tea', k: 'regen', v: .6, t: 'health per second', flat: 1 },
  crit: { n: 'Sharp Tooth', b: 'Book of Teeth', i: 'needle', k: 'crit', v: .07, t: 'crit chance' },
  luck: { n: 'Four-leaf Clover', b: 'Book of Luck', i: 'clover', k: 'luck', v: .12, t: 'luck' },
  pick: { n: 'Horseshoe', b: 'Book of Magnets', i: 'magnet', k: 'pick', v: .3, t: 'pickup range' },
  armor: { n: 'Shell', b: 'Book of Armor', i: 'shell', k: 'armor', v: .06, t: 'armor' },
  xp: { n: 'Old Tome', b: 'Book of Wisdom', i: 'book', k: 'xp', v: .12, t: 'experience' },
  gold: { n: 'Coin Purse', b: 'Book of Greed', i: 'coins', k: 'gold', v: .15, t: 'gold' },
  thorns: { n: 'Bramble', b: 'Book of Thorns', i: 'thorn', k: 'thorns', v: 14, t: 'damage to attackers', flat: 1 },
  leech: { n: 'Red Drop', b: 'Book of Blood', i: 'drop', k: 'leech', v: .012, t: 'chance to heal on hit' },
  boom: { n: 'Hot Berry', b: 'Book of Bangs', i: 'berry', k: 'boom', v: .035, t: 'chance that kills explode' },
  cool: { n: 'Pocket Watch', b: 'Book of Hours', i: 'clock', k: 'cool', v: .06, t: 'faster power' },
  echo: { n: 'Echo', b: 'Book of Echoes', i: 'echo', k: 'count', v: .34, t: 'extra projectile' },
  ward: { n: 'Ward', b: 'Book of Shields', i: 'guard', k: 'shield', v: 10, t: 'shield', flat: 1 },
  dodge: { n: 'Feather', b: 'Book of Shadows', i: 'feather', k: 'eva', v: .05, t: 'evasion' },
  slayer: { n: 'Slayer', b: 'Book of Monsters', i: 'crown2', k: 'elite', v: .12, t: 'damage to elites' },
  last: { n: 'Sand', b: 'Book of Time', i: 'hour', k: 'dur', v: .12, t: 'duration' },
  // nolādētās: dod daudz, bet kaut ko atņem
  curse: { n: 'Evil Eye', b: 'Book of Curses', i: 'eye', k: 'curse', v: .15, t: 'more monsters', cur: 1, x: ['xp', .06, 'experience'] },
  giant: { n: 'Rusty Crown', b: 'Book of Giants', i: 'crown', k: 'giant', v: .012, t: 'giants among monsters', cur: 1, x: ['luck', .06, 'luck'] },
  glass: { n: 'Glass Shard', b: 'Book of Glass', i: 'shard', k: 'dmg', v: .22, t: 'damage', cur: 1, x: ['hp', -7, 'health', 1] }
};
/* visi varoņa skaitļi: atslēga, nosaukums, veids (n skaitlis, d desmitdaļa, x reizinātājs, p procenti, c kā 1+), vēlēšanās vērtība, retums, no kura to piedāvā, skaidrojums */
const STATS = [
  ['hp', 'Max Health', 'n', 14, 0, 'How much damage you can take'], ['regen', 'Health Regen', 'd', .5, 0, 'Health you get back every second'], ['over', 'Overheal', 'p', .2, 0, 'Healing can go above your max health'], ['shield', 'Shield', 'n', 12, 0, 'Takes hits before health. Refills after 5 s without a hit'],
  ['armor', 'Armor', 'r', .05, 0, 'Every hit hurts less'], ['eva', 'Evasion', 'r', .05, 0, 'Chance to dodge a hit'], ['leech', 'Lifesteal', 'p', .01, 0, 'Chance to heal when you hit'], ['thorns', 'Thorns', 'n', 14, 0, 'Damage to anyone who hits you'],
  ['dmg', 'Damage', 'x', .09, 0, 'All attacks hit harder'], ['crit', 'Crit Chance', 'p', .05, 0, 'Chance of a big yellow hit'], ['critd', 'Crit Damage', 'x', .2, 0, 'How strong a crit is'], ['rate', 'Attack Speed', 'x', .07, 0, 'You attack more often'],
  ['count', 'Extra Projectiles', 'f', 0, 9, 'More shots from every weapon'], ['bounce', 'Projectile Bounces', 'f', 1, 2, 'Shots jump to one more enemy'], ['area', 'Size', 'x', .08, 0, 'Bigger attacks'], ['pspd', 'Projectile Speed', 'x', .15, 0, 'Shots fly faster and farther'],
  ['dur', 'Duration', 'x', .14, 0, 'Pools, flames and boosts last longer'], ['elite', 'Damage to Elites', 'x', .14, 0, 'More damage to giants, mini bosses and bosses'], ['kb', 'Knockback', 'x', .25, 0, 'Pushes enemies farther away'], ['spd', 'Movement Speed', 'x', .05, 0, 'You run faster'],
  ['jumps', 'Extra Jumps', 'n', 1, 1, 'Jumps in the air'], ['jumph', 'Jump Height', 'x', .12, 0, 'You jump higher'], ['luck', 'Luck', 'p', .1, 0, 'Better upgrades and items'], ['curse', 'Difficulty', 'p', 0, 9, 'More and tougher monsters'],
  ['pick', 'Pickup Range', 'x', .25, 0, 'You collect things from farther away'], ['xp', 'XP Gain', 'x', .1, 0, 'You level up faster'], ['gold', 'Gold Gain', 'x', .12, 0, 'More gold for chests'], ['silver', 'Silver Gain', 'x', .15, 0, 'More silver for the shop after the run'],
  ['giant', 'Elite Spawn Increase', 'e', 0, 9, 'More giants among the monsters'], ['pmul', 'Powerup Multiplier', 'x', .2, 0, 'Powerups are stronger and last longer'], ['pdrop', 'Powerup Drop Chance', 'x', .25, 0, 'Monsters drop powerups more often'],
  ['slow', 'Freeze Chance', 'p', .04, 1, 'Chance to slow an enemy you hit'], ['boom', 'Explosion Chance', 'p', .03, 1, 'Chance that a kill explodes'], ['cool', 'Power Recharge', 'p', .06, 0, 'Your power comes back faster'], ['revive', 'Extra Lives', 'n', 0, 9, 'Get back up after dying']
];
const BASE = { dmg: 1, rate: 1, area: 1, spd: 1, hp: 100, regen: .1, crit: .05, luck: 0, pick: 1, armor: 0, xp: 1, count: 0, jumps: 1, gold: 1, leech: 0, thorns: 0, boom: 0, slow: 0, revive: 0, curse: 0, giant: 0, cool: 0, over: 0, shield: 0, eva: 0, critd: 2, bounce: 0, pspd: 1, dur: 1, elite: 1, kb: 1, jumph: 1, silver: 1, pmul: 1, pdrop: 1 };
const statF = { n: v => String(Math.round(v)), d: v => String(Math.round(v * 10) / 10), x: v => (Math.round(v * 100) / 100).toFixed(2).replace(/0$/, '') + 'x', p: v => Math.round(v * 1000) / 10 + '%', r: v => Math.round(v / (1 + Math.max(0, v)) * 100) + '%', f: v => String(Math.floor(v + .001)), e: v => (1 + v / .025).toFixed(1) + 'x' };
const ITEMS = [
  { n: 'Twin Rune', i: 'echo', d: '+1 projectile for all weapons', r: 3, f: S => S.count++ },
  { n: 'Big Fist', i: 'fist', d: '+30% damage', r: 2, f: S => S.dmg += .3 },
  { n: 'Spring', i: 'spring', d: '+1 air jump', r: 1, f: S => S.jumps++ },
  { n: 'Thistle', i: 'thorn', d: 'Anything that touches you takes 25 damage', r: 0, f: S => S.thorns += 25 },
  { n: 'Fire Berry', i: 'berry', d: '12% chance that a kill explodes', r: 2, f: S => S.boom += .12 },
  { n: 'Honey Pot', i: 'honey', d: '4% chance to heal on hit', r: 1, f: S => S.leech += .04 },
  { n: 'Golden Idol', i: 'acorn', d: '+30% gold', r: 0, f: S => S.gold += .3 },
  { n: 'Icicle', i: 'ice', d: '12% chance to freeze', r: 1, f: S => S.slow += .12 },
  { n: 'Second Heart', i: 'heart', d: 'Get back up once after dying', r: 3, f: S => S.revive++ },
  { n: 'Winged Boots', i: 'shoe', d: '+12% speed', r: 0, f: S => S.spd += .12 },
  { n: 'Ale Barrel', i: 'mug', d: '+15% attack speed', r: 1, f: S => S.rate += .15 },
  { n: 'Fresh Bread', i: 'bread', d: '+30 health and a full heal', r: 0, f: S => { S.hp += 30; S.heal = 1; } },
  { n: 'Aegis', i: 'guard', d: 'A shield that takes 25 damage and refills', r: 1, f: S => S.shield += 25 },
  { n: 'Feather of Hermes', i: 'feather', d: 'You dodge some hits completely', r: 1, f: S => S.eva += .12 },
  { n: 'Golden Fleece', i: 'fleece', d: 'Healing goes above your max health', r: 2, f: S => { S.over += .5; S.regen += .6; } },
  { n: 'Skipping Stone', i: 'bounce', d: 'Shots jump to one more enemy', r: 2, f: S => S.bounce++ },
  { n: 'Ring of Apollo', i: 'target', d: 'Shots fly 30% faster and farther', r: 0, f: S => S.pspd += .3 },
  { n: 'Hourglass of Cronus', i: 'hour', d: 'Pools, flames and boosts last 25% longer', r: 0, f: S => S.dur += .25 },
  { n: 'Slayer Medal', i: 'crown2', d: '+30% damage to giants and bosses', r: 1, f: S => S.elite += .3 },
  { n: 'Ram Horn', i: 'ram', d: 'Pushes enemies much farther away', r: 0, f: S => S.kb += .5 },
  { n: 'Cloud Sandals', i: 'hop', d: 'You jump 20% higher', r: 0, f: S => S.jumph += .2 },
  { n: 'Silver Drachma', i: 'silver', d: '+30% silver for the shop', r: 0, f: S => S.silver += .3 },
  { n: 'Nectar', i: 'nectar', d: 'Powerups are stronger and drop more often', r: 1, f: S => { S.pmul += .3; S.pdrop += .4; } },
  { n: 'Eye of the Hawk', i: 'eye', d: 'Crits hit 50% harder', r: 2, f: S => { S.critd += .5; S.crit += .04; } }
];
// f: sākuma īpašības, t un lv: kas aug ar katru līmeni
// cost: cena dimantos, kad izpildīts varoņa uzdevums; 0: pieejams uzreiz
const HEROES = [
  { id: 'raider', n: 'Raven the Treasure Hunter', w: 'bow', cost: 0, t: '+0.5% crit chance', lv: S => S.crit += .005, f: S => { S.pspd += .15; S.critd += .15; S.crit += .08; S.spd += .06; S.gold += .1; } },
  { id: 'ogre', n: 'Grumm the Ogre', w: 'punch', cost: 0, t: '+3 health', lv: S => S.hp += 3, f: S => { S.kb += .4; S.thorns += 6; S.hp += 45; S.armor += .04; S.spd -= .05; } },
  { id: 'dragon', n: 'Ignis the Fire Dragon', w: 'breath', cost: 60, t: '+1.2% damage', lv: S => S.dmg += .012, f: S => { S.dur += .15; S.jumph += .1; S.dmg += .1; S.hp += 20; S.jumps++; } },
  { id: 'wizard', n: 'Alaric the Wizard', w: 'missile', cost: 25, t: '+1% attack speed', lv: S => S.rate += .01, f: S => { S.pspd += .2; S.dur += .15; S.pmul += .15; S.rate += .1; S.hp -= 10; } },
  { id: 'witch', n: 'Hazel the Witch', w: 'potion', cost: 35, t: '+1% attack size', lv: S => S.area += .01, f: S => { S.dur += .2; S.pdrop += .3; S.area += .15; S.luck += .05; } },
  { id: 'knight', n: 'Rowan the Knight', w: 'wing', cost: 30, t: '+0.5% armor', lv: S => S.armor += .005, f: S => { S.shield += 20; S.kb += .2; S.hp += 40; S.armor += .1; S.dmg += .14; S.area += .1; S.spd -= .02; } },
  { id: 'pirate', n: 'Barnaby the Pirate', w: 'cone', cost: 40, t: '+1.5% gold', lv: S => S.gold += .015, f: S => { S.silver += .25; S.kb += .15; S.hp += 15; S.gold += .3; S.pick += .4; } },
  { id: 'ninja', n: 'Kage the Ninja', w: 'cheese', cost: 45, t: '+0.6% run speed', lv: S => S.spd += .006, f: S => { S.eva += .14; S.critd += .25; S.jumph += .1; S.spd += .14; S.jumps++; S.hp -= 10; } },
  { id: 'barbarian', n: 'Brakk the Barbarian', w: 'hammer', cost: 45, t: '+1% damage', lv: S => S.dmg += .01, f: S => { S.elite += .15; S.critd += .2; S.dmg += .15; S.hp += 35; S.spd -= .06; } },
  { id: 'valkyrie', n: 'Sigrid the Valkyrie', w: 'needle', cost: 50, t: '+0.04 health per second', lv: S => S.regen += .04, f: S => { S.shield += 12; S.jumph += .15; S.regen += .8; S.jumps++; S.hp += 10; } },
  { id: 'frost', n: 'Isolde the Frost Mage', w: 'frost', cost: 50, t: '+0.4% freeze chance', lv: S => S.slow += .004, f: S => { S.dur += .2; S.shield += 8; S.slow += .06; S.spd += .06; } },
  { id: 'necro', n: 'Morrow the Necromancer', w: 'skull', cost: 65, t: '+0.3% chance that kills explode', lv: S => S.boom += .003, f: S => { S.dur += .25; S.pdrop += .2; S.boom += .05; S.dmg += .06; S.spd -= .03; } },
  { id: 'vampire', n: 'Vesper the Vampire', w: 'bat', cost: 70, t: '+0.2% life steal', lv: S => S.leech += .002, f: S => { S.over += .4; S.eva += .06; S.leech += .02; S.spd += .1; S.regen -= .1; } },
  { id: 'storm', n: 'Voltan the Storm Dragon', w: 'bolt', cost: 90, t: '+0.6% crit chance', lv: S => S.crit += .006, f: S => { S.pspd += .2; S.jumph += .15; S.crit += .08; S.spd += .08; S.jumps++; } },
  { id: 'medusa', n: 'Medusa the Gorgon', w: 'net', cost: 55, t: '+0.4% freeze chance', lv: S => S.slow += .004, f: S => { S.elite += .1; S.armor += .03; S.slow += .05; S.thorns += 12; S.dmg += .06; } },
  { id: 'anubis', n: 'Anubis the Soul Keeper', w: 'bee', cost: 75, t: '+1% damage', lv: S => S.dmg += .01, f: S => { S.elite += .15; S.silver += .15; S.dmg += .1; S.leech += .012; S.luck += .1; } },
  { id: 'angel', n: 'Seraphina the Angel', w: 'holy', cost: 80, t: '+0.05 health per second', lv: S => S.regen += .05, f: S => { S.over += .3; S.shield += 10; S.jumph += .2; S.regen += .6; S.jumps += 2; S.spd += .08; } },
  { id: 'hades', n: 'Hades the Lord of Hell', w: 'lava', cost: 90, t: '+1.2% damage', lv: S => S.dmg += .012, f: S => { S.dur += .2; S.pmul += .15; S.dmg += .1; S.armor += .06; S.boom += .04; } },
  { id: 'zeus', n: 'Zeus the Thunder God', w: 'jav', cost: 100, t: '+1% attack speed', lv: S => S.rate += .01, f: S => { S.bounce++; S.pspd += .15; S.rate += .12; S.crit += .06; S.hp += 20; } }
];
const SHOP = [
  { id: 'dmg', n: 'Stronger Arms', i: 'fist', d: '+6% damage', c: 90, f: (S, l) => S.dmg += .06 * l },
  { id: 'hp', n: 'Thick Coat', i: 'heart', d: '+12 health', c: 80, f: (S, l) => S.hp += 12 * l },
  { id: 'spd', n: 'Light Feet', i: 'shoe', d: '+3% speed', c: 100, f: (S, l) => S.spd += .03 * l },
  { id: 'gold', n: 'Gold Fever', i: 'acorn', d: '+12% gold', c: 90, f: (S, l) => S.gold += .12 * l },
  { id: 'luck', n: 'Lucky Star', i: 'clover', d: '+6% luck', c: 110, f: (S, l) => S.luck += .06 * l }
];
// hp, ātrums, bojājumi, rādiuss, xp, no kuras sekundes
// bow: šauj no attāluma, bomb: uzspridzinās, hop: lec, heavy: grūti atgrūst
const FOES = {
  goblin: { a: 'k_small', c: [.4, .7, .2], hp: 18, v: 3.6, dmg: 8, r: .65, xp: 1, from: 0, w: 9 },
  skeleton: { a: 'k_bone', c: [.95, .9, .8], hp: 22, v: 3.3, dmg: 9, r: .6, xp: 1, from: 20, w: 5 },
  gremlin: { a: 'k_small', c: [.2, .6, .55], hp: 13, v: 6, dmg: 6, r: .55, xp: 1, from: 45, w: 5, hop: .7 },
  scorpion: { a: 'k_small', c: [.6, .15, .1], hp: 28, v: 4.4, dmg: 11, r: .8, xp: 2, from: 70, w: 4 },
  mummy: { a: 'k_bone', c: [.85, .78, .6], hp: 60, v: 2.4, dmg: 14, r: .7, xp: 3, from: 95, w: 3 },
  harpy: { a: 'k_goose', c: [.75, .5, .35], hp: 26, v: 6, dmg: 10, r: .7, xp: 2, from: 110, w: 3.5, hop: 1.5 },
  gorgon: { a: 'k_beast', c: [.4, .7, .35], hp: 55, v: 3.2, dmg: 11, r: .8, xp: 4, from: 175, w: 2.5, bow: 1 },
  minotaur: { a: 'k_beast', c: [.5, .3, .2], hp: 95, v: 4.7, dmg: 18, r: .95, xp: 5, from: 215, w: 2.6, heavy: 1 },
  cerberus: { a: 'k_beast', c: [.35, .12, .12], hp: 80, v: 5.8, dmg: 16, r: .95, xp: 5, from: 275, w: 2.4, heavy: 1 },
  cyclops: { a: 'k_rock', c: [.8, .6, .45], hp: 160, v: 2.9, dmg: 24, r: 1.15, xp: 7, from: 330, w: 1.8, heavy: 1 },
  hydra: { a: 'k_beast', c: [.2, .5, .45], hp: 200, v: 3, dmg: 20, r: 1, xp: 8, from: 1e9, w: 0, heavy: 1 },
  wraith: { a: 'k_wraith', c: [.6, .9, 1], hp: 26, v: 7.4, dmg: 13, r: .7, xp: 1, from: 1e9, w: 0, fly: 1 }, // gari pēc bosa: ar katru sekundi stiprāki
  boar: { a: 'k_beast', c: [.45, .3, .2], hp: 48, v: 3.4, dmg: 14, r: .8, xp: 3, from: 60, w: 2.6, rush: 1 },
  satyr: { a: 'k_goat', c: [.7, .5, .3], hp: 30, v: 3.6, dmg: 9, r: .65, xp: 3, from: 130, w: 2.2, bow: 1 },
  stymph: { a: 'k_metal', c: [.7, .75, .85], hp: 24, v: 6.6, dmg: 10, r: .65, xp: 2, from: 150, w: 2.4, fly: 1 },
  treant: { a: 'k_wood', c: [.45, .32, .18], hp: 140, v: 2.4, dmg: 20, r: 1.1, xp: 6, from: 240, w: 1.8, heavy: 1 },
  storm: { a: 'k_wraith', c: [.7, .8, 1], hp: 34, v: 4.2, dmg: 11, r: .75, xp: 3, from: 1e9, w: 0, bow: 1, fly: 1 },
  sphinx: { a: 'k_beast', c: [.95, .8, .45], hp: 120, v: 4.2, dmg: 18, r: 1, xp: 6, from: 1e9, w: 0, rush: 1, heavy: 1 },
  hellbat: { a: 'k_metal', c: [.8, .2, .1], hp: 22, v: 7, dmg: 9, r: .6, xp: 2, from: 1e9, w: 0, fly: 1 },
  ghoul: { a: 'k_bone', c: [.5, .65, .5], hp: 40, v: 5.4, dmg: 12, r: .65, xp: 3, from: 1e9, w: 0 },
  statue: { a: 'k_rock', c: [.92, .9, .84], hp: 20, v: 3.6, dmg: 8, r: .65, xp: 1, from: 1e9, w: 0 },
  cupid: { a: 'k_small', c: [1, .8, .75], hp: 24, v: 4, dmg: 9, r: .6, xp: 2, from: 1e9, w: 0, bow: 1, hop: 1 },
  griffin: { a: 'k_beast', c: [.9, .75, .45], hp: 62, v: 5.6, dmg: 14, r: .95, xp: 4, from: 1e9, w: 0, heavy: 1 },
  titan: { a: 'k_rock', c: [.8, .55, .25], hp: 170, v: 2.8, dmg: 23, r: 1.15, xp: 7, from: 1e9, w: 0, heavy: 1 },
  cronus: { a: 'k_rock', c: [.6, .7, .95], hp: 200, v: 3, dmg: 24, r: 1.1, xp: 8, from: 1e9, w: 0, heavy: 1 },
  imp: { a: 'k_small', c: [.9, .25, .15], hp: 18, v: 4.1, dmg: 8, r: .6, xp: 1, from: 1e9, w: 0 },
  demon: { a: 'k_beast', c: [.7, .12, .12], hp: 95, v: 4.6, dmg: 18, r: .95, xp: 5, from: 1e9, w: 0, heavy: 1 },
  magma: { a: 'k_rock', c: [1, .45, .1], hp: 170, v: 2.7, dmg: 24, r: 1.15, xp: 7, from: 1e9, w: 0, heavy: 1 },
  goose: { a: 'k_goose', c: [1, 1, .95], hp: 20, v: 6.4, dmg: 9, r: .6, xp: 2, from: 120, w: 1.2, hop: .5 },
  bomber: { a: 'k_small', c: [1, .5, .15], hp: 24, v: 4.8, dmg: 24, r: .7, xp: 2, from: 140, w: 2.5, bomb: 1 },
  wolf: { a: 'k_beast', c: [.42, .45, .55], hp: 34, v: 6.2, dmg: 11, r: .75, xp: 2, from: 165, w: 3 },
  archer: { a: 'k_bone', c: [.95, .9, .8], hp: 30, v: 3, dmg: 9, r: .6, xp: 3, from: 190, w: 2.5, bow: 1 },
  lion: { a: 'k_beast', c: [.9, .6, .2], hp: 70, v: 5.2, dmg: 16, r: .95, xp: 4, from: 225, w: 2.5, heavy: 1 },
  dolphin: { a: 'k_dolphin', c: [.3, .55, .8], hp: 36, v: 5.6, dmg: 12, r: .8, xp: 3, from: 260, w: 1, hop: 1.9 },
  golem: { a: 'k_rock', c: [.5, .52, .56], hp: 150, v: 2.3, dmg: 22, r: 1.15, xp: 6, from: 310, w: 1.6, heavy: 1 },
  drake: { a: 'k_beast', c: [.45, .28, .7], hp: 60, v: 3.6, dmg: 13, r: .95, xp: 5, from: 350, w: 1.8, bow: 1, heavy: 1 },
  calendar: { a: 'k_paper', c: [1, .95, .85], hp: 90, v: 4, dmg: 18, r: .95, xp: 6, from: 395, w: .6, heavy: 1 }
};
const BOSSES = [{ hp: 15000, v: 4.2, dmg: 24 }, { hp: 34000, v: 4.6, dmg: 30 }, { hp: 70000, v: 5, dmg: 38 }]; // vārdi un modeļi: WORLDS

// īpašie spēki: nosaukums, atjaunošanās sekundēs
const POWERS = {
  raider: ['Arrow Storm', 20, 'arrows fly in every direction'], ogre: ['Ground Pound', 24, 'stuns everyone around'], pirate: ['Broadside', 22, 'cannonballs rain down and loot flies to you'], ninja: ['Shadow Strike', 20, 'slashes twenty foes in a blink'], barbarian: ['Berserk', 26, 'double damage and speed for 8 seconds'], valkyrie: ['Wings of Light', 28, 'heals you and burns foes'],
  angel: ['Guardian Wings', 28, 'heals you, no harm for 5 seconds, burns foes'], hades: ['Gates of Hell', 24, 'the ground around you bursts into flames'],
  medusa: ['Petrify', 24, 'turns every foe to stone, stone foes shatter'], anubis: ['Judgement', 26, 'weak souls die at once, the rest are hurt'], zeus: ['Wrath of Olympus', 24, 'lightning rains for 5 seconds'],
  wizard: ['Meteor Shower', 22, 'burning rocks hit the horde'], knight: ['Royal Charge', 18, 'run through foes unharmed'], witch: ['Toxic Cauldron', 24, 'a huge poison pool'], frost: ['Blizzard', 24, 'freezes everything in sight'], necro: ['Raise Dead', 26, 'skeletons fight for you'], vampire: ['Blood Feast', 24, 'drains health from all nearby'], dragon: ['Inferno', 20, 'spins and burns everything around'], storm: ['Thunderstorm', 22, 'lightning strikes everywhere']
};

// puķu podi: laupījums (puķes krāsa) un spēki (poda krāsa)
const POTS = { loot: { n: 'Gold or XP', c: [1, .8, .15], css: '#ffd24a' }, dia: { n: 'Diamonds', c: [.7, .92, 1.15], css: '#bfe9ff' } };
// spēki krīt no monstriem; i: ikona virs tā
const POWS = {
  magnet: { n: 'Magnet', i: 'magnet', d: 'everything flies to you', c: [.25, .5, 1], css: '#7ba4ff' }, heart: { n: 'Health', i: 'heart', d: 'heals you', c: [1, .25, .32], css: '#ff6a82' }, fast: { n: 'Speed', i: 'shoe', d: 'run faster', c: [.4, .95, .35], css: '#7bea66', t: 10 },
  rage: { n: 'Double Damage', i: 'fist', d: 'hit twice as hard', c: [1, .6, .1], css: '#ffa23a', t: 10 }, safe: { n: 'No Damage', i: 'guard', d: 'nothing can hurt you', c: [.78, .45, 1], css: '#c79aff', t: 7 }, ice: { n: 'Freeze', i: 'ice', d: 'all monsters slow down', c: [.65, .97, 1.1], css: '#b8f4ff' }, bomb: { n: 'Bomb', i: 'berry', d: 'a big explosion', c: [1, .35, .2], css: '#ff8a5a' }
};
const START = { w: ['bow', 'punch'], b: ['dmg', 'hp'] }, SLOT = [0, 0, 60, 200]; // no sākuma atvērtie ieroči un grāmatas; 3. un 4. vietas cena dimantos
// kad uzdevums izpildīts, lietu vēl jānopērk: cena dimantos
const PRICE = {
  w: { jav: 32, holy: 32, lava: 32, broom: 10, nut: 12, missile: 15, potion: 15, needle: 15, cone: 15, peas: 15, steam: 15, wing: 18, cheese: 18, bee: 18, net: 18, frost: 20, ember: 20, skull: 20, pike: 22, bat: 22, hammer: 24, fireball: 24, breath: 28, scythe: 30, bolt: 30 },
  b: { ward: 16, dodge: 20, slayer: 20, last: 14, regen: 10, spd: 10, pick: 10, area: 14, luck: 14, armor: 16, rate: 18, crit: 18, xp: 18, gold: 18, thorns: 15, giant: 20, curse: 20, cool: 20, glass: 24, boom: 24, leech: 28, echo: 40 }
};
// c: skaitītājs pa visām spēlēm, m: labākais vienā spēlē; balva: h varonis, w ierocis, b grāmata (tos pēc tam pērk), g dimanti, z zelts
const ACH = [
  { id: 'h_wizard', n: 'Magic Exists', d: 'Survive 4 minutes', m: 't', t: 240, h: 'wizard' },
  { id: 'h_knight', n: 'Call to Arms', d: 'Defeat 1500 monsters', c: 'kills', t: 1500, h: 'knight' },
  { id: 'h_witch', n: 'Strange Garden', d: 'Smash 120 flower pots', c: 'pots', t: 120, h: 'witch' },
  { id: 'h_pirate', n: 'X Marks the Spot', d: 'Open 60 chests', c: 'chests', t: 60, h: 'pirate' },
  { id: 'h_ninja', n: 'Never on the Ground', d: 'Jump 1200 times', c: 'jumps', t: 1200, h: 'ninja' },
  { id: 'h_barbarian', n: 'Bigger They Are', d: 'Defeat 50 giant monsters', c: 'el', t: 50, h: 'barbarian' },
  { id: 'h_valkyrie', n: 'Worthy', d: 'Win 8 Arenas of Ares', c: 'arena', t: 8, h: 'valkyrie' },
  { id: 'h_frost', n: 'Pilgrim', d: 'Use 40 wells, hands or arenas', c: 'camps', t: 40, h: 'frost' },
  { id: 'h_dragon', n: 'Dragon Egg', d: 'Defeat 6 bosses', c: 'boss', t: 6, h: 'dragon' },
  { id: 'h_necro', n: 'Death Toll', d: 'Defeat 12,000 monsters', c: 'kills', t: 12000, h: 'necro' },
  { id: 'h_vampire', n: 'After Dark', d: 'Survive 7 and a half minutes', m: 't', t: 450, h: 'vampire' },
  { id: 'h_storm', n: 'Storm Caller', d: 'Clear 8 stages', c: 'wins', t: 8, h: 'storm' },
  { id: 'h_medusa', n: 'Do Not Look', d: 'Let your power fire 120 times', c: 'power', t: 120, h: 'medusa' },
  { id: 'h_anubis', n: 'Weigh the Heart', d: 'Clear stage 1 of Hell', m: 'w2', t: 1, h: 'anubis' },
  { id: 'h_angel', n: 'Pearly Gates', d: 'Clear stage 1 of Heaven', m: 'w1', t: 1, h: 'angel' },
  { id: 'h_zeus', n: 'Mount Olympus', d: 'Clear stage 2 of Heaven', m: 'w1', t: 2, h: 'zeus' },
  { id: 'h_hades', n: 'River Styx', d: 'Clear stage 2 of Hell', m: 'w2', t: 2, h: 'hades' },
  { id: 'q_angel', n: 'Halo', d: 'Survive 7 minutes as the Angel', m: 'as_angel', t: 420, w: 'holy' },
  { id: 'q_hades', n: 'Underworld', d: 'Survive 7 minutes as Hades', m: 'as_hades', t: 420, w: 'lava' },
  { id: 'q_medusa', n: 'Garden of Statues', d: 'Survive 7 minutes as Medusa', m: 'as_medusa', t: 420, g: 20 },
  { id: 'q_anubis', n: 'Lord of the Sands', d: 'Survive 7 minutes as Anubis', m: 'as_anubis', t: 420, g: 20 },
  { id: 'q_zeus', n: 'King of the Gods', d: 'Survive 7 minutes as Zeus', m: 'as_zeus', t: 420, w: 'jav' },
  { id: 'q_raider', n: 'Bullseye', d: 'Survive 7 minutes as the Treasure Hunter', m: 'as_raider', t: 420, g: 15 },
  { id: 'q_ogre', n: 'Swamp Boss', d: 'Survive 7 minutes as the Ogre', m: 'as_ogre', t: 420, g: 15 },
  { id: 'q_wizard', n: "Wizard's Apprentice", d: 'Survive 6 minutes as the Wizard', m: 'as_wizard', t: 360, w: 'missile' },
  { id: 'q_witch', n: 'Secret Recipe', d: 'Survive 6 minutes as the Witch', m: 'as_witch', t: 360, w: 'potion' },
  { id: 'q_knight', n: 'Sharp Edge', d: 'Survive 6 minutes as the Knight', m: 'as_knight', t: 360, w: 'wing' },
  { id: 'q_pirate', n: 'Fire at Will', d: 'Survive 6 minutes as the Pirate', m: 'as_pirate', t: 360, w: 'cone' },
  { id: 'q_ninja', n: 'Silent Steel', d: 'Survive 6 minutes as the Ninja', m: 'as_ninja', t: 360, w: 'cheese' },
  { id: 'q_barbarian', n: 'Heavy Hitter', d: 'Survive 6 minutes as the Barbarian', m: 'as_barbarian', t: 360, w: 'hammer' },
  { id: 'q_valkyrie', n: 'Chosen One', d: 'Survive 6 minutes as the Valkyrie', m: 'as_valkyrie', t: 360, w: 'needle' },
  { id: 'q_frost', n: 'Cold Heart', d: 'Survive 6 minutes as the Frost Mage', m: 'as_frost', t: 360, w: 'frost' },
  { id: 'q_necro', n: 'Grave Friends', d: 'Survive 6 minutes as the Necromancer', m: 'as_necro', t: 360, w: 'skull' },
  { id: 'q_vampire', n: 'Night Shift', d: 'Survive 6 minutes as the Vampire', m: 'as_vampire', t: 360, w: 'bat' },
  { id: 'q_dragon', n: 'Fire in the Belly', d: 'Survive 7 minutes as the Fire Dragon', m: 'as_dragon', t: 420, w: 'breath' },
  { id: 'q_storm', n: 'Child of Storms', d: 'Survive 7 minutes as the Storm Dragon', m: 'as_storm', t: 420, w: 'bolt' },
  { id: 'k1', n: 'Monster Hunter', d: 'Defeat 600 monsters', c: 'kills', t: 600, w: 'nut' },
  { id: 'p1', n: 'Garden Wrecker', d: 'Smash 50 flower pots', c: 'pots', t: 50, w: 'broom' },
  { id: 'l1', n: 'Curious Mind', d: 'Reach level 25', m: 'lvl', t: 25, w: 'peas' },
  { id: 'c1', n: 'Fire Starter', d: 'Use 15 wells, hands or arenas', c: 'camps', t: 15, w: 'steam' },
  { id: 'f1', n: 'Patient Gardener', d: 'Smash 50 fully grown flowers', c: 'big', t: 50, w: 'bee' },
  { id: 'u1', n: 'Power Hungry', d: 'Pick up 80 powerups', c: 'pow', t: 80, w: 'net' },
  { id: 'r1', n: 'Trail Runner', d: 'Run 50,000 meters', c: 'dist', t: 50000, w: 'ember' },
  { id: 'b1', n: 'Boss Breaker', d: 'Defeat 5 bosses', c: 'boss', t: 5, w: 'pike' },
  { id: 't3', n: 'Playing with Fire', d: 'Survive 6 and a half minutes', m: 't', t: 390, w: 'fireball' },
  { id: 'k2', n: 'Reaper', d: 'Defeat 15,000 monsters', c: 'kills', t: 15000, w: 'scythe' },
  { id: 't1', n: 'First Cup of Tea', d: 'Survive 3 and a half minutes', m: 't', t: 210, b: 'regen' },
  { id: 's1', n: 'Slippery Slope', d: 'Slide for 5 minutes in total', c: 'slide', t: 300, b: 'spd' },
  { id: 'g1', n: 'Attractive', d: 'Pick up 12 magnets', c: 'mag', t: 12, b: 'pick' },
  { id: 'x1', n: 'Hero Call', d: 'Let your power fire 60 times', c: 'power', t: 60, b: 'area' },
  { id: 'd1', n: 'Sparkle', d: 'Find 100 diamonds', c: 'gems', t: 100, b: 'luck' },
  { id: 't2', n: 'Endurance', d: 'Survive 6 minutes', m: 't', t: 360, b: 'armor' },
  { id: 'k3', n: 'Whirlwind', d: 'Defeat 900 monsters in one run', m: 'rk', t: 900, b: 'rate' },
  { id: 'e1', n: 'Big Game Hunter', d: 'Defeat 80 giant monsters', c: 'el', t: 80, b: 'crit' },
  { id: 'l2', n: 'Wise One', d: 'Reach level 38', m: 'lvl', t: 38, b: 'xp' },
  { id: 'y1', n: 'Fed Up', d: 'Take 800 hits', c: 'hits', t: 800, b: 'thorns' },
  { id: 'y2', n: 'Greedy Hands', d: 'Collect 4000 gold in one run', m: 'rg', t: 4000, b: 'gold' },
  { id: 'y3', n: 'Cursed Page', d: 'Pray at 12 Hands of Midas', c: 'greed', t: 12, b: 'curse' },
  { id: 'y4', n: 'Giant Slayer', d: 'Defeat 150 giant monsters', c: 'el', t: 150, b: 'giant' },
  { id: 'y5', n: 'Made of Glass', d: 'Take no hits for the first 3 minutes', m: 'clean', t: 180, b: 'glass' },
  { id: 'y6', n: 'Good Timing', d: 'Let your power fire 200 times', c: 'power', t: 200, b: 'cool' },
  { id: 'y7', n: 'Taste of Blood', d: 'Defeat 25,000 monsters', c: 'kills', t: 25000, b: 'leech' },
  { id: 'y8', n: 'Arena Champion', d: 'Win 20 Arenas of Ares', c: 'arena', t: 20, b: 'boom' },
  { id: 'y9', n: 'Hear It Twice', d: 'Defeat 3 bosses in one run', m: 'rb', t: 3, b: 'echo' },
  { id: 'e1a', n: 'Down to Earth', d: 'Clear all 3 stages of Earth', m: 'w0', t: 3, g: 30 },
  { id: 'e2a', n: 'Stairway Up', d: 'Clear all 3 stages of Heaven', m: 'w1', t: 3, g: 80 },
  { id: 'e3a', n: 'Highway Down', d: 'Clear all 3 stages of Hell', m: 'w2', t: 3, g: 80 },
  { id: 'a1', n: 'First Step', d: 'Finish your first run', c: 'ends', t: 1, g: 5 },
  { id: 'a2', n: 'Regular', d: 'Finish 20 runs', c: 'ends', t: 20, g: 15 },
  { id: 'a3', n: 'Living Legend', d: 'Finish 100 runs', c: 'ends', t: 100, g: 50 },
  { id: 'n1', n: 'Untouchable', d: 'Take no hits for the first 2 minutes', m: 'clean', t: 120, g: 12 },
  { id: 'w1', n: 'First Victory', d: 'Clear a stage', c: 'wins', t: 1, g: 25 },
  { id: 'w2', n: 'Circle of Friends', d: 'Win with 5 different heroes', m: 'wh', t: 5, g: 40 },
  { id: 'w3', n: 'One for All', d: 'Win with all 19 heroes', m: 'wh', t: 19, g: 150 },
  { id: 'v1', n: 'Endless', d: 'Survive 14 minutes', m: 't', t: 840, g: 50 },
  { id: 'k4', n: 'Monster Rain', d: 'Defeat 40,000 monsters', c: 'kills', t: 40000, g: 30 },
  { id: 'k5', n: 'Monster Storm', d: 'Defeat 150,000 monsters', c: 'kills', t: 150000, g: 120 },
  { id: 'k6', n: 'Thousander', d: 'Defeat 3000 monsters in one run', m: 'rk', t: 3000, g: 25 },
  { id: 'p2', n: "Potter's Nightmare", d: 'Smash 600 flower pots', c: 'pots', t: 600, g: 20 },
  { id: 'p3', n: 'Shards Everywhere', d: 'Smash 2500 flower pots', c: 'pots', t: 2500, g: 60 },
  { id: 'p4', n: 'Pot Rush', d: 'Smash 80 pots in one run', m: 'rp', t: 80, g: 15 },
  { id: 'd2', n: 'Diamond Hoarder', d: 'Find 600 diamonds', c: 'gems', t: 600, z: 1000 },
  { id: 'm1', n: 'Master', d: 'Upgrade a weapon to level 40', m: 'wl', t: 40, g: 15 },
  { id: 'o1', n: 'Friendly', d: 'Own 6 heroes', m: 'own', t: 6, g: 20 },
  { id: 'o2', n: 'The Whole Family', d: 'Own every hero', m: 'own', t: 19, g: 80 },
  { id: 'z1', n: 'Gold Rush', d: 'Collect 12,000 gold in one run', m: 'rg', t: 12000, z: 500 },
  { id: 'h2', n: 'Treasure Map', d: 'Open 18 chests in one run', m: 'rc', t: 18, g: 15 },
  { id: 'nb1', n: 'Small Crowns', d: 'Defeat 8 mini bosses', c: 'mini', t: 8, b: 'slayer' },
  { id: 'nb2', n: 'Crown Collector', d: 'Defeat 60 mini bosses', c: 'mini', t: 60, g: 40 },
  { id: 'nw1', n: 'Be Careful What You Wish For', d: 'Make 12 wishes', c: 'wish', t: 12, b: 'ward' },
  { id: 'nw2', n: 'Three More Wishes', d: 'Make 5 wishes in one run', m: 'rw', t: 5, b: 'last' },
  { id: 'nd1', n: 'Can Not Touch This', d: 'Dodge 40 hits', c: 'dodge', t: 40, g: 15 },
  { id: 'np1', n: 'High Jumper', d: 'Jump 300 times in the air', c: 'air', t: 300, b: 'dodge' },
  { id: 'x_owl', n: 'Night Watch', d: 'Find the 3 owls hidden in one world', m: 'owl1', t: 3, g: 25, s: 'Someone is watching you from far away from the trail' },
  { id: 'x_owl9', n: 'Friend of Athena', d: 'Find all 9 owls', m: 'owls', t: 9, g: 80, s: 'Every world has its watchers' },
  { id: 'x_map', n: 'Dig Here', d: 'Follow an old map and dig up the treasure', c: 'dig', t: 1, g: 15, s: 'Somebody lost a map' },
  { id: 'x_horse', n: 'Never Trust a Gift', d: 'Open the wooden horse', c: 'horse', t: 1, g: 15, s: 'A present waits on Earth' },
  { id: 'x_apple', n: 'Forbidden Fruit', d: 'Take the golden apple', c: 'apple', t: 1, g: 15, s: 'Something sweet grows in Heaven' },
  { id: 'x_rock', n: 'One More Time', d: 'Push the boulder of Sisyphus', c: 'rock', t: 1, g: 15, s: 'Someone in Hell needs a hand' },
  { id: 'x_logo', n: 'Knock Knock', d: 'Tap the game name 7 times', c: 'logo', t: 1, g: 5, s: 'The home screen hides something' },
  { id: 'x_still', n: 'Living Statue', d: 'Stand still for 15 seconds in a run', c: 'still', t: 1, g: 5, s: 'Do nothing at all' }
];
// kas piederēja pēc vecajiem noteikumiem: paliek spēlētājam bez maksas
const OLD = { w: { missile: 'q_wizard', potion: 'q_witch', frost: 'q_frost', skull: 'q_necro', bat: 'q_vampire', fireball: 'q_dragon', needle: 'k1', cone: 'p1', steam: 'c1', peas: 'l1', bee: 'f1', wing: 'j1', ember: 'r1', cheese: 'h1', net: 'u1', pike: 'b1', scythe: 'k2', hammer: 'b2', bolt: 't3' }, b: { regen: 't1', spd: 's1', pick: 'g1', area: 'x1', rate: 'k3', luck: 'd1', crit: 'e1', armor: 't2', xp: 'l2', thorns: 'y1', gold: 'y2', curse: 'y3', giant: 'y4', glass: 'y5', cool: 'y6', leech: 'y7', boom: 'y8', echo: 'y9' } };
const RENAMED = { hedgehog: 'knight', beaver: 'dragon', stork: 'wizard', lynx: 'storm', made: 'raider', jurgis: 'ogre', kriss: 'pirate', anna: 'valkyrie', oskars: 'ninja', varis: 'barbarian' };

// svētnīcas: katrai skaidrs nosaukums un ko tā dara
const SHRINES = {
  well: { n: 'Well of Wishes', d: 'Pick 1 of 3 stats', c: [.3, .85, 1], css: '#7fe6ff' },
  fight: { n: 'Arena of Ares', d: '4 giants, 1 item', c: [1, .25, .2], css: '#ff7a68' },
  greed: { n: 'Hand of Midas', d: 'More XP and gold, more monsters', c: [.8, .45, 1], css: '#d79aff' }
};
// grūtības pakāpes: monstru dzīvība, sitiens, skaits; g: zelta un m: punktu reizinātājs
// trīs pasaules, katrā trīs posmi: 1. īss, 2. garāks, 3. pilns. w: pasaule, b: kurā sekundē nāk katrs boss (pēdējais noslēdz posmu)
const TIMES = [600, 600, 600], MIDS = [[110, 250, 390], [100, 200, 300, 410], [90, 180, 270, 360, 440]]; // TIMES: kad sāk lidot gari, ja posms nav pabeigts; MIDS: mini bosi pa ceļam
const TIERS = [[1, 1, 1, 1, 1], [1.08, 1.04, 1.03, 1.2, 1.3], [1.18, 1.08, 1.06, 1.4, 1.7], [1.35, 1.15, 1.08, 1.7, 2.1], [1.6, 1.26, 1.12, 1.9, 2.5], [1.85, 1.38, 1.16, 2.2, 3], [1.35, 1.15, 1.08, 1.7, 2.1], [1.6, 1.26, 1.12, 1.9, 2.5], [1.85, 1.38, 1.16, 2.2, 3]]
  .map(([hp, dmg, q, g, m], i) => ({ w: floor3(i), s: i % 3, n: `${['Earth', 'Heaven', 'Hell'][floor3(i)]} ${i % 3 + 1}`, hp, dmg, q, g, m, b: MIDS[i % 3], end: TIMES[i % 3] }));
function floor3(i) { return Math.floor(i / 3); }
// cast: monstrs: [no kuras sekundes, cik bieži]; Zemei paliek FOES noklusējumi
// alas saimnieki: vārds, modelis, izmērs, palīgi
const DENS = [['Polyphemus of the Cave', 'cyclops', 3, 'goblin'], ['Ladon the Hundred Heads', 'hydra', 3.7, 'harpy'], ['Cacus the Cave Fire', 'magma', 3.3, 'imp']];
const WORLDS = [
  { n: 'Earth', d: 'A forest with a winding trail', css: '#7fd05a', arena: [['goblin', 'skeleton'], ['scorpion', 'mummy'], ['lion', 'wolf']],
    mini: [['Snaggle the Goblin King', 'goblin', 2.5], ['The Calydonian Boar', 'boar', 2.1], ['The Nemean Lion', 'lion', 1.8], ['Pan the Trickster', 'satyr', 2.4], ['Old Father Oak', 'treant', 1.8]],
    boss: [['Asterion the Minotaur', 'minotaur', 3.3, 'goblin'], ['Brontes the Cyclops', 'cyclops', 3.8, 'skeleton'], ['The Hydra', 'hydra', 4.6, 'wolf']] },
  { n: 'Heaven', d: 'Marble, clouds and angry gods', css: '#ffe28a', cast: { statue: [0, 9], harpy: [15, 5], goose: [45, 1.5], cupid: [60, 3], storm: [80, 2.5], griffin: [105, 3], sphinx: [165, 2], gorgon: [140, 2], cyclops: [190, 1.6], lion: [230, 2], titan: [270, 1.8] }, arena: [['statue', 'harpy'], ['griffin', 'statue'], ['griffin', 'lion']],
    mini: [['The Marble Champion', 'statue', 2.5], ['Eros the Spoiled', 'cupid', 2.5], ['Boreas the North Wind', 'storm', 2.3], ['The Sphinx', 'sphinx', 1.8], ['Bronze Sentinel', 'titan', 1.7]],
    boss: [['The Griffin King', 'griffin', 4.2, 'harpy'], ['Talos the Bronze Giant', 'titan', 4, 'statue'], ['Cronus the Titan', 'cronus', 4.3, 'griffin']] },
  { n: 'Hell', d: 'Lava, demons and lost souls', css: '#ff6a3a', cast: { imp: [0, 9], skeleton: [10, 5], hellbat: [35, 3], scorpion: [45, 4], ghoul: [75, 3.5], bomber: [60, 2.5], mummy: [85, 2.5], cerberus: [110, 3], demon: [150, 2.5], archer: [180, 2], drake: [220, 1.8], magma: [260, 1.8] }, arena: [['imp', 'skeleton'], ['cerberus', 'mummy'], ['demon', 'cerberus']],
    mini: [['Skrix the Imp King', 'imp', 2.6], ['Night Wing', 'hellbat', 2.6], ['The Hungry Ghoul', 'ghoul', 2.4], ['The Bone Archer', 'archer', 2.4], ['The Molten Brute', 'magma', 1.7]],
    boss: [['Cerberus', 'cerberus', 4.2, 'imp'], ['Surtr the Fire Giant', 'magma', 4.1, 'skeleton'], ['Baal the Demon King', 'demon', 4.6, 'cerberus']] }
];

/* stāsts: [posma sākumā, ko saka Atlass, kad statuja pamostas, posma beigās] */
const STORY = [
  ['Nine gates are open. The first one is somewhere in this forest.', 'You came! Take one. My arms are full.', 'Gate one is closed. Behind it someone whispered: sleep, old man.'],
  ['The monsters know your name now. They are not happy about it.', 'I heard that whisper too. The night I fell asleep.', 'Gate two is closed. The whisper laughed and moved on.'],
  ['The Hydra sleeps on the last gate on Earth. It has bad mornings.', 'Whoever put me to sleep sent this one. Be careful.', 'Earth is safe. In the mud lies a golden feather. It is not from Earth.'],
  ['The feather came from up here. Heaven is far too quiet.', 'The gods locked their doors. They are afraid of him.', 'The griffins bow to you. One of them says a name: Cronus.'],
  ['Talos the bronze giant guards the road to Cronus.', 'Cronus is time itself. He can make anyone tired.', 'Talos stops. On his back it says: made by order of Time.'],
  ['Cronus is waiting. He has all the time in the world.', 'He whispered to me. Now make some noise for him!', 'Cronus falls. I only whispered, he says. The idea came from below.'],
  ['Down here it is warm, loud and full of teeth.', 'Six gates closed. I can feel my left arm again.', 'Good dog. It leads you deeper, tail wagging.'],
  ['Surtr will burn the whole world, just to see it from below.', 'Almost there. Please do not drop anything.', 'The fire is out. Behind it stands one last door.'],
  ['Baal sits on the last gate. He planned all of this.', 'The last one. After this I would love a nap.', 'Baal is beaten. We only wanted to see the sky, he says. The ninth gate closes.']
];
/* intro un beigas: [teksts, sekundes] */
/* filmas: teksts, kadra ilgums, stāstītāja balss ilgums (voice/) */
const INTRO = [['Atlas has carried the world for ten thousand years.', 5.6, 3.7], ['He never slept. Until one night, a voice whispered: close your eyes. Just for a second.', 8.6, 7.3], ['And he did.', 3.6, 0.8], ['The world cracked in nine places. They had been waiting down there for a very long time.', 7.2, 5.7], ['Atlas turned himself to stone to hold the nine gates. But even stone gets tired.', 6.8, 5.4], ['Somebody has to close them. Somebody small, brave and a little bit crazy.', 7.2, 5.9], ['', 4.4, 1.2]];
const OUTRO = [['Nine gates are closed. For the first time in years, it is quiet.', 6.2, 4.7], ['Atlas opened one eye. Thank you, he said. Could you hold this for a minute?', 7, 5.1], ['That was three weeks ago.', 6, 1.5], ['', 5]];
/* pamācību kartītes: parādās, kad lietu satiec pirmo reizi, un visas ir izlasāmas pie Help */
const TUTS = {
  move: ['shoe', 'Moving', matchMedia('(pointer:coarse)').matches ? 'Drag on the left side to run and on the right side to look around. Jump again in the air. Slide downhill to go fast.' : 'W A S D to run, drag with the mouse to look around. Space jumps, press it again in the air. Hold Shift to slide downhill.'],
  fight: ['bow', 'Fighting', 'You attack on your own, there is no attack button. Your job is to move, dodge and collect. Your hero power also fires by itself when enemies are close.'],
  pot: ['pot2', 'Flower pots', 'Run into them. A yellow flower drops gold or XP, an icy blue flower drops diamonds. Taller flowers give more.'],
  level: ['book', 'Weapon and book XP', 'Every crystal also gives XP to all your weapons and books. When the bar under one is full, it levels up by itself, up to level 99.'],
  chest: ['chest2', 'Chests', 'A chest holds one item that helps for the whole run. The first is free, then each costs more gold.'],
  well: ['well', 'Well of Wishes', 'Stand in the circle for 3 seconds. Then pick one of 3 wishes. Each makes one of your stats better.'],
  greed: ['coins', 'Hand of Midas', 'More XP and gold, but also more monsters and one more boss at the statue. Only for the brave.'],
  fight2: ['swords2', 'Arena of Ares', 'Stand in the circle and 4 giants appear. Beat them all to win a good item.'],
  pow: ['magnet', 'Powerups', 'Monsters drop these glowing balls. Run over one to use it at once. The picture shows what it does.'],
  mini: ['crown2', 'Mini boss', 'Look for the crown. A red circle on the ground means a charge: step aside. Beat it and it drops a red chest with an item.'],
  trove: ['chest3', 'Boss chest', 'Bosses leave a red chest. Walk up to it and it opens by itself. A big boss gives 3 items, a mini boss gives 1.'],
  idol: ['globe2', 'Statue of Atlas', 'It wakes after 8 minutes. Stand in the circle. First you pick 1 of 3 items, then the big boss comes. Fast flyers join the fight, first 10x stronger, then 100x. Beat the boss and they are gone.'],
  gate: ['gate2', 'The gate is open', 'Walk between the legs of the statue to finish the stage. Ghosts keep coming, stronger every second, until you leave or die.'],
  cave: ['skull', 'Cave', 'Every map hides one cave. Walk in and its master wakes up. It cannot leave the cave, so you can run out and rest. Beat it for a chest with 3 items.'],
  map: ['scroll', 'Map', 'Dark places are not explored yet. Tap the small map to open the big one.'],
  secret: ['question', 'Secrets', 'Every map hides owls, an old map and something strange. Leave the trail and listen for a soft chime. Secrets count as quests.']
};
