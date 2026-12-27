import * as K from '../engine/era.js';
const { A, W, H, GY, PI, seg, ease, eOut, lerp } = K;
export default {
  series: '1857 KI KRANTI', n: 3, of: 18, name: 'Dilli Chalo', next: 'Badli Ki Sarai',
  scenes: [
    { title: 'SHAYAR *BAADSHAH*', mood: 'calm', sfx: [['whoosh', null, .3], ['heart', 1, .4]],
      lines: [['बहादुर शाह ज़फ़र। नाम का बादशाह, दिल से शायर।', 'Bahadur Shah Zafar. Naam ka baadshah, dil se shayar.'], ['हुकूमत, सिर्फ़ लाल क़िले तक। और ख़र्चा, कंपनी की पेंशन से।', 'Hukoomat, sirf Laal Qile tak. Aur kharcha, Company ki pension se.']],
      draw(g, t, d, L) { K.court(g, t, .6); A.throne(g, W / 2, 1300, 1.6, '#6a4a7a'); A.fig(g, 'zafar', W / 2 - 20, 1300, 1.6, { sit: true, wF: 'scroll', waF: 0, aF: [1.1, 1.8], nod: .12 }, t); if (t > L[1]) A.fig(g, 'afsar', lerp(1200, 880, eOut(seg(t, L[1], L[1] + .8))), 1340, 1.4, { dir: -1, wF: 'bag', waF: 0, aF: [1.2, 1.5] }, t); } },
    { title: 'JHAROKHE KE *NEECHE*', mood: 'tense', sfx: [['hooves', null, .1], ['crowd', 0, .8], ['crowd', 1, .1]],
      lines: [['सिपाही महल तक पहुँच गए। हमारी अगुवाई कीजिए!', 'Sipahi mahal tak pahunch gaye. Hamari aguvaai kijiye!'], ['ज़फ़र हिचके। न पैसा था, न फ़ौज। पर अब पीछे हटना भी मुश्किल था।', 'Zafar hichke. Na paisa tha, na fauj. Par ab peeche hatna bhi mushkil tha.']],
      draw(g, t, d, L) { A.bg(g, 'yellow', { gy: 760 }); A.wallLine(g, [[-30, 1000], [540, 990], [1110, 1000]], '#b0432e', 300); A.chhatri(g, 540, 990, 2.1, '#e0b080', '#b0432e'); A.fig(g, 'zafar', 540, 990, .85, { sad: t > L[1], aF: t > L[1] ? [.7, 2.5] : [.3, .5] }, t); A.floor(g, '#2a160e', '#c98a4e'); K.crowd(g, 'baaghi', 130, 950, 1330, 6, 1.15, t, { wF: 'musket', waF: -1.5 }); } },
    { title: '*HINDUSTAN* KA BAADSHAH', mood: 'triumph', sfx: [['nagada', null, .1], ['trumpet', 0, .6], ['crowd', 1, .2]],
      lines: [['और फिर ऐलान हुआ। ज़फ़र, हिंदुस्तान के बादशाह!', 'Aur phir ailaan hua. Zafar, Hindustan ke baadshah!'], ['हिंदू और मुसलमान सिपाही, एक झंडे के नीचे।', 'Hindu aur Musalman sipahi, ek jhande ke neeche.']],
      draw(g, t, d, L) { A.bg(g, 'dawn', { gy: 800, glow: .8 }); A.fort(g, 540, 1080, .85, { col: '#b0432e', lit: 1 }); A.floor(g, '#24140c', '#e0a04e'); K.banner(g, 540, 1240, 1.3, t); if (t < L[1] - .1) { A.fig(g, 'zafar', 540, 1340, 1.7, { aF: [2.1, 2.5], aB: [.4, .8] }, t); } else K.crowd(g, ['baaghi', 'moulvi', 'kunwar', 'baaghi', 'gaon'], 150, 930, 1325, 5, 1.25, t); K.petals(g, t); } },
    { title: 'BAAROOD KA *DHAMAKA*', mood: 'battle', sfx: [['heart', 0, .3], ['boom', 1, .3], ['boom', 1, .7], ['fire', 1, .8]],
      lines: [['शहर में बारूदख़ाना था। नौ अंग्रेज़ उसे बचा रहे थे।', 'Sheher mein baaroodkhaana tha. Nau angrez use bacha rahe the.'], ['जब घिर गए, तो उन्होंने उसे ख़ुद ही उड़ा दिया!', 'Jab ghir gaye, toh unhone use khud hi uda diya!']],
      draw(g, t, d, L) { const u = seg(t, L[1] + .2, L[1] + .5), s = A.shake(t, seg(t, L[1] + .2, L[1] + 1.2), 26); g.save(); g.translate(...s); A.bg(g, u ? 'fire' : 'dusk', {}); K.barracks(g, 540, 1130, 1.15, { burn: u * 1.6, t }); A.floor(g, '#1c100a', '#b9743e'); if (!u) K.rows(g, 'gora', 260, 820, 1340, 3, 1.3, t, { wF: 'musket', waF: -.6, aF: [1, 1.6] }); else { A.sparks(g, 540, 940, seg(t, L[1] + .2, L[1] + 1.4), 4); A.smoke(g, 540, 900, 1.5, t); A.embers(g, t, 80); } g.restore(); A.flash(g, u ? 1 - seg(t, L[1] + .2, L[1] + .8) : 0); } },
    { title: 'CHINGAARI *PHAILI*', mood: 'battle', sfx: [['nagada', null, .1], ['fire', 0, .4], ['whoosh', 1, .3]],
      lines: [['ख़बर हवा की तरह फैली। कानपुर, लखनऊ, झाँसी, बरेली।', 'Khabar hawa ki tarah phaili. Kanpur, Lucknow, Jhansi, Bareilly.'], ['कुछ ही हफ़्तों में, उत्तर भारत जल उठा।', 'Kuch hi hafton mein, Uttar Bharat jal utha.']],
      draw(g, t, d, L) { K.map(g, t, d, { show: { Dilli: 1, Bareilly: seg(t, 1, 1.3), Kanpur: seg(t, 1.6, 1.9), Lucknow: seg(t, 2.1, 2.4), Jhansi: seg(t, 2.6, 2.9), Jagdishpur: seg(t, L[1], L[1] + .4) }, routes: [['Bareilly', 1], ['Kanpur', 1.5], ['Jhansi', 2.4]].map(([p, a]) => ({ pts: ['Dilli', p], u: seg(t, a - .7, a), col: '#c8431c' })) }); if (t > L[1]) A.embers(g, t, 60); } },
    { title: 'ANGREZ *LAUT RAHE HAIN*', mood: 'tense', sfx: [['heart', null, .1], ['trumpet', 1, .2], ['boom', 1, 1.2]],
      lines: [['पर दिल्ली के बिना, अंग्रेज़ों का राज अधूरा था।', 'Par Dilli ke bina, angrezon ka raaj adhoora tha.'], ['अंबाला से एक फ़ौज चल पड़ी थी। तोपों के साथ, बदले के साथ।', 'Ambala se ek fauj chal padi thi. Topon ke saath, badle ke saath.']],
      draw(g, t, d, L) { if (t < L[1] - .1) { A.bg(g, 'warm', {}); K.hall(g, t, '#3a3f4c', '#c9b88a'); A.fig(g, 'general', 380, 1335, 1.6, { aF: [1.3, 1.7] }, t); A.fig(g, 'afsar', 760, 1335, 1.45, { dir: -1, aF: [.4, 1.2] }, t); } else { K.land(g, 'dusk', 33, '#4a3428', '#2a1a14', { a1: 90, off: t * 60 }); A.army(g, 'walk', 'gora', 540, 1200, 9, 3, .72, t, { gap: 122 }); K.cannon(g, 330, 1350, .85); K.cannon(g, 820, 1350, .85); A.dust(g, t); } } },
  ],
};
