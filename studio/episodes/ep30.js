import * as K from '../engine/era.js';
const { A, W, H, GY, PI, seg, ease, eOut, lerp } = K;
export default {
  series: '1857 KI KRANTI', n: 1, of: 18, name: 'Mangal Pandey', next: 'Meerut: 10 May Ki Raat',
  scenes: [
    { title: 'EK *GOLI*', mood: 'tense', sfx: [['heart', null, .1], ['shot', 1, 1.4], ['boom', 1, 1.5]],
      lines: [['उनतीस मार्च, अठारह सौ सत्तावन। बैरकपुर छावनी।', 'Unattis March, 1857. Barrackpore chhaavni.'], ['एक अकेला सिपाही, और पूरी कंपनी सरकार के ख़िलाफ़, पहली गोली।', 'Ek akela sipahi, aur poori Company sarkaar ke khilaaf, pehli goli.']],
      draw(g, t, d, L) { A.bg(g, 'dusk', {}); K.barracks(g, 620, 1130, 1, { lit: 1 }); A.floor(g, '#2a1a10', '#b98a4e'); K.shoot(g, 'mangal', 300, 1340, 1.55, t - L[1] - 1.4, t); A.flash(g, .5 * (1 - seg(t, L[1] + 1.4, L[1] + 1.7)) * (t > L[1] + 1.4 ? 1 : 0)); } },
    { title: 'WO *KAARTOOS*', mood: 'tense', sfx: [['whoosh', 0, .2], ['heart', 1, .4]],
      lines: [['नई राइफ़ल आई थी। कारतूस, दाँत से काटना पड़ता था।', 'Nayi rifle aayi thi. Kaartoos, daant se kaatna padta tha.'], ['ख़बर फैली, इसमें गाय और सुअर की चर्बी है। हिंदू और मुसलमान, दोनों भड़क उठे।', 'Khabar phaili, isme gaay aur suar ki charbi hai. Hindu aur Musalman, dono bhadak uthe.']],
      draw(g, t, d, L) { if (t < L[1] - .1) { A.bg(g, 'warm', { gy: 850, glow: .8 }); const u = eOut(seg(t, .1, .8)); A.at(g, 540, 880, 2.6 * u, -.35, () => { A.WPN.musket(g); }); A.at(g, 540, 1130, 3.4 * u, .1, () => { A.shape(g, '#e6d2a4', c => c.roundRect(-70, -20, 120, 40, 6)); A.shape(g, '#8a7a5a', c => { c.moveTo(50, -20); c.quadraticCurveTo(92, 0, 50, 20); c.closePath(); }); }); } else { A.bg(g, 'fire', {}); K.crowd(g, ['sipahi', 'baaghi'], 190, 890, 1310, 4, 1.35, t, { aF: [1.3 + Math.sin(t * 5) * .3, 2], sad: true }); } } },
    { title: '*AKELA* MAIDAN MEIN', mood: 'battle', sfx: [['nagada', null, .1], ['clash', 1, .3], ['clash', 1, 1.1]],
      lines: [['मंगल पांडे परेड मैदान में उतरा, और साथियों को पुकारा।', 'Mangal Pandey parade maidan mein utra, aur saathiyon ko pukaara.'], ['अंग्रेज़ अफ़सर बॉ घोड़े पर आया। गोली चली, फिर तलवारें।', 'Angrez afsar Baugh ghode par aaya. Goli chali, phir talwarein.']],
      draw(g, t, d, L) { K.land(g, 'dusk', 21, '#4a3a24', '#2a1c12', { a1: 60, a2: 40 }); if (t < L[1] - .1) { A.army(g, 'stand', 'gora', 540, 1130, 1, 1, .01, t); K.rows(g, 'sipahi', 170, 910, 1120, 6, .8, t, { sad: true }); A.fig(g, 'mangal', 540, 1345, 1.6, { wF: 'musket', waF: -1.3, aF: [2.3, 2.8], aB: [2.2 + Math.sin(t * 5) * .3, 2.7] }, t); } else K.duel(g, t, 'mangal', 'afsar', { oa: { wB: null }, ob: { wB: null } }); } },
    { title: 'KOI *NAHI HILA*', mood: 'tense', sfx: [['heart', null, .2], ['whoosh', 1, .2]],
      lines: [['जमादार ईश्वरी प्रसाद को हुक्म मिला, इसे पकड़ो। उसने मना कर दिया।', 'Jamadar Ishwari Prasad ko hukm mila, ise pakdo. Usne mana kar diya.'], ['सिर्फ़ एक सिपाही, शेख़ पल्टू ने, मंगल को पीछे से जकड़ लिया।', 'Sirf ek sipahi, Shaikh Paltu ne, Mangal ko peeche se jakad liya.']],
      draw(g, t, d, L) { A.bg(g, 'yellow', { gy: 820, glow: .5 }); K.barracks(g, 540, 1090, .9); A.floor(g, '#2a1c10', '#b98a4e'); if (t < L[1] - .1) { A.fig(g, 'afsar', 290, 1340, 1.5, { aF: [1.5, 1.6], nod: .1 }, t); A.fig(g, 'sipahi', 780, 1340, 1.5, { dir: -1, aF: [.3, 1.8], aB: [.3, 1.7], nod: -.05 }, t); } else { A.fig(g, 'sipahi', 440, 1340, 1.5, { aF: [1.4, 1.7], aB: [1.4, 1.7] }, t); A.fig(g, 'mangal', 560 + Math.sin(t * 9) * 8, 1340, 1.5, { aF: [2 + Math.sin(t * 8) * .3, 2.5], sad: true }, t); } } },
    { title: '*8 APRIL*', mood: 'sad', sfx: [['bell', null, .2], ['wind', 0, .4], ['boom', 1, .3]],
      lines: [['आठ अप्रैल को, मंगल पांडे को फाँसी दे दी गई।', 'Aath April ko, Mangal Pandey ko phaansi de di gayi.'], ['रेजिमेंट तोड़ दी गई। अंग्रेज़ों ने सोचा, बात ख़त्म।', 'Regiment tod di gayi. Angrezon ne socha, baat khatm.']],
      draw(g, t, d, L) { A.bg(g, 'dawn', { gy: 760 }); A.sunMoon(g, 700, 780, 60, '#ffcf87', 1, t); A.floor(g, '#1c120c', '#b98a4e'); if (t < L[1] - .1) { K.gallows(g, 640, 1330, 1.15); A.fig(g, 'mangal', 270, 1335, 1.35, { nod: -.1, aF: [.2, .1] }, t); } else { K.rows(g, 'sipahi', 180, 900, 1330, 5, 1.15, t, { sad: true, nod: .25, dir: -1 }); } } },
    { title: 'AB AAG *MEERUT* MEIN', mood: 'battle', sfx: [['fire', null, .1], ['nagada', 1, .1], ['boom', 1, 1.2]],
      lines: [['पर बात ख़त्म नहीं हुई थी। वो आग, अब मेरठ पहुँच चुकी थी।', 'Par baat khatm nahi hui thi. Wo aag, ab Meerut pahunch chuki thi.'], ['वहाँ पचासी सिपाहियों ने, एक साथ कहा, नहीं।', 'Wahan pachaasi sipahiyon ne, ek saath kaha, nahi.']],
      draw(g, t, d, L) { if (t < L[1] - .1) K.map(g, t, d, { region: 'north', show: { Barrackpore: 1, Meerut: seg(t, 1.6, 2) }, routes: [{ pts: ['Barrackpore', 'Patna', 'Kanpur', 'Meerut'], u: seg(t, .3, 2.2), col: '#c8431c' }] }); else { A.bg(g, 'fire', {}); A.army(g, 'stand', 'baaghi', 540, 1350, 7, 4, .85, t, { gap: 140, dy: 48 }); A.big(g, '85', 540, 700, 190, '#ffb04a', A.back(seg(t, L[1] + .1, L[1] + .5))); A.embers(g, t, 40); } } },
  ],
};
