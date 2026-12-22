// Trình vẽ minh họa SVG sách tranh tương tác cho 20 bộ tranh × 4 khung hình (80 cảnh riêng biệt)
// Mỗi nhân vật / đồ vật chính có class="hotspot" và data-hint="..." để bé chạm vào nghe gợi ý.

let svgUidSeq = 0;

function skyBg(id, top, bottom) {
  return `
    <defs>
      <linearGradient id="bg-${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${top}"/>
        <stop offset="100%" stop-color="${bottom}"/>
      </linearGradient>
    </defs>
    <rect width="560" height="320" fill="url(#bg-${id})"/>
  `;
}

function sun(x, y, hint = 'Ông Mặt Trời tỏa nắng vàng ấm áp!') {
  return `
    <g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="${hint}" role="button" tabindex="0" focusable="true" aria-label="${hint}">
      <circle cx="${x}" cy="${y}" r="30" fill="#fde047" opacity="0.35"/>
      <circle cx="${x}" cy="${y}" r="22" fill="#facc15"/>
      <circle cx="${x - 6}" cy="${y - 3}" r="2.2" fill="#713f12"/>
      <circle cx="${x + 6}" cy="${y - 3}" r="2.2" fill="#713f12"/>
      <path d="M${x - 5} ${y + 5} Q${x} ${y + 10} ${x + 5} ${y + 5}" stroke="#713f12" stroke-width="2" fill="none" stroke-linecap="round"/>
    </g>
  `;
}

function cloud(x, y, color = '#ffffff', hint = 'Đám mây bông trôi bồng bềnh trên trời!') {
  return `
    <g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="${hint}" role="button" tabindex="0" focusable="true" transform="translate(${x},${y})" aria-label="${hint}">
      <circle cx="0" cy="10" r="16" fill="${color}"/>
      <circle cx="20" cy="4" r="20" fill="${color}"/>
      <circle cx="42" cy="10" r="15" fill="${color}"/>
      <rect x="0" y="10" width="42" height="16" rx="8" fill="${color}"/>
    </g>
  `;
}

function rabbit(x, y, scale = 1, happy = true, hint = 'Bạn Thỏ Bông đáng yêu với đôi tai dài!') {
  return `
    <g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="${hint}" role="button" tabindex="0" focusable="true" transform="translate(${x},${y}) scale(${scale})" aria-label="${hint}">
      <ellipse cx="0" cy="24" rx="22" ry="26" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
      <circle cx="0" cy="-6" r="18" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
      <ellipse cx="-8" cy="-34" rx="6" ry="18" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
      <ellipse cx="8" cy="-34" rx="6" ry="18" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
      <ellipse cx="-8" cy="-33" rx="3" ry="11" fill="#fbcfe8"/>
      <ellipse cx="8" cy="-33" rx="3" ry="11" fill="#fbcfe8"/>
      <circle cx="-6" cy="-9" r="2.5" fill="#1e293b"/>
      <circle cx="6" cy="-9" r="2.5" fill="#1e293b"/>
      <circle cx="0" cy="-3" r="2.8" fill="#f472b6"/>
      ${happy
        ? '<path d="M-5 2 Q0 7 5 2" stroke="#1e293b" stroke-width="2" fill="none" stroke-linecap="round"/>'
        : '<path d="M-4 4 Q0 1 4 4" stroke="#1e293b" stroke-width="2" fill="none" stroke-linecap="round"/>'}
    </g>
  `;
}

function squirrel(x, y, scale = 1, hint = 'Bạn Sóc Nâu có chiếc đuôi bông xù!') {
  return `
    <g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="${hint}" role="button" tabindex="0" focusable="true" transform="translate(${x},${y}) scale(${scale})" aria-label="${hint}">
      <path d="M16 28 Q46 18 42 -12 Q32 -28 18 -10 Q28 4 12 18 Z" fill="#b45309"/>
      <ellipse cx="0" cy="22" rx="18" ry="22" fill="#d97706"/>
      <ellipse cx="-4" cy="24" rx="10" ry="14" fill="#fde68a"/>
      <circle cx="-2" cy="-6" r="15" fill="#d97706"/>
      <polygon points="-14,-15 -8,-28 -2,-16" fill="#d97706"/>
      <polygon points="2,-16 8,-28 13,-15" fill="#d97706"/>
      <circle cx="-7" cy="-8" r="2.4" fill="#1e293b"/>
      <circle cx="3" cy="-8" r="2.4" fill="#1e293b"/>
      <path d="M-5 -1 Q-1 3 3 -1" stroke="#451a03" stroke-width="2" fill="none" stroke-linecap="round"/>
    </g>
  `;
}

function carrot(x, y, scale = 1, hint = 'Củ cà rốt cam giòn ngọt lắm nè!') {
  return `
    <g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="${hint}" role="button" tabindex="0" focusable="true" transform="translate(${x},${y}) scale(${scale})" aria-label="${hint}">
      <circle cx="0" cy="6" r="24" fill="transparent"/>
      <path d="M0 -8 Q-6 -20 -10 -14 M0 -8 Q0 -22 4 -16 M0 -8 Q8 -18 10 -12" stroke="#16a34a" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <polygon points="-10,-6 10,-6 0,28" fill="#f97316"/>
      <line x1="-5" y1="4" x2="3" y2="4" stroke="#fdba74" stroke-width="2"/>
      <line x1="-3" y1="12" x2="4" y2="12" stroke="#fdba74" stroke-width="2"/>
    </g>
  `;
}

function turtle(x, y, scale = 1, hint = 'Bạn Rùa Con chậm rãi nhưng rất kiên trì!') {
  return `
    <g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="${hint}" role="button" tabindex="0" focusable="true" transform="translate(${x},${y}) scale(${scale})" aria-label="${hint}">
      <ellipse cx="-16" cy="18" rx="8" ry="6" fill="#4ade80"/>
      <ellipse cx="14" cy="18" rx="8" ry="6" fill="#4ade80"/>
      <path d="M-28 16 A28 24 0 0 1 28 16 Z" fill="#15803d"/>
      <path d="M-18 14 Q0 -4 18 14" stroke="#86efac" stroke-width="2.5" fill="none"/>
      <circle cx="34" cy="6" r="12" fill="#4ade80"/>
      <circle cx="38" cy="3" r="2.2" fill="#14532d"/>
      <path d="M35 10 Q39 13 43 10" stroke="#14532d" stroke-width="2" fill="none"/>
    </g>
  `;
}

function bear(x, y, scale = 1, hint = 'Bạn Gấu Con tốt bụng và ấm áp!') {
  return `
    <g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="${hint}" role="button" tabindex="0" focusable="true" transform="translate(${x},${y}) scale(${scale})" aria-label="${hint}">
      <circle cx="-18" cy="-22" r="9" fill="#92400e"/>
      <circle cx="18" cy="-22" r="9" fill="#92400e"/>
      <ellipse cx="0" cy="24" rx="26" ry="28" fill="#b45309"/>
      <ellipse cx="0" cy="28" rx="14" ry="16" fill="#fde68a"/>
      <circle cx="0" cy="-6" r="22" fill="#b45309"/>
      <ellipse cx="0" cy="0" rx="10" ry="8" fill="#fde68a"/>
      <circle cx="-8" cy="-10" r="2.6" fill="#1e293b"/>
      <circle cx="8" cy="-10" r="2.6" fill="#1e293b"/>
      <circle cx="0" cy="-3" r="3" fill="#451a03"/>
      <path d="M-5 3 Q0 7 5 3" stroke="#451a03" stroke-width="2" fill="none"/>
    </g>
  `;
}

function cat(x, y, scale = 1, hasHat = false, hint = 'Chú Mèo Mun tinh nghịch!') {
  return `
    <g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="${hint}" role="button" tabindex="0" focusable="true" transform="translate(${x},${y}) scale(${scale})" aria-label="${hint}">
      <path d="M20 26 Q42 18 38 -2" stroke="#334155" stroke-width="6" fill="none" stroke-linecap="round"/>
      <ellipse cx="0" cy="22" rx="20" ry="24" fill="#334155"/>
      <circle cx="0" cy="-6" r="18" fill="#334155"/>
      <polygon points="-16,-16 -10,-32 -2,-20" fill="#334155"/>
      <polygon points="2,-20 10,-32 16,-16" fill="#334155"/>
      <circle cx="-6" cy="-8" r="3" fill="#fde047"/>
      <circle cx="6" cy="-8" r="3" fill="#fde047"/>
      <circle cx="0" cy="-2" r="2.2" fill="#f472b6"/>
      ${hasHat ? '<path d="M-16 -20 Q0 -42 16 -20 Z" fill="#ef4444"/><rect x="-20" y="-21" width="40" height="5" rx="2" fill="#dc2626"/>' : ''}
    </g>
  `;
}

function waterDrop(x, y, scale = 1, hint = 'Giọt Nước Nhỏ trong veo thích khám phá!') {
  return `
    <g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="${hint}" role="button" tabindex="0" focusable="true" transform="translate(${x},${y}) scale(${scale})" aria-label="${hint}">
      <path d="M0 -28 C16 -6 22 6 22 16 A22 22 0 1 1 -22 16 C-22 6 -16 -6 0 -28 Z" fill="#38bdf8" stroke="#0284c7" stroke-width="2.5"/>
      <circle cx="-7" cy="12" r="2.6" fill="#082f49"/>
      <circle cx="7" cy="12" r="2.6" fill="#082f49"/>
      <path d="M-5 20 Q0 25 5 20" stroke="#082f49" stroke-width="2.2" fill="none" stroke-linecap="round"/>
    </g>
  `;
}

export function renderPictureFrame(storyId, frameIdx) {
  const uid = `${storyId}-${frameIdx}-${++svgUidSeq}`;
  let inner = '';

  if (storyId === 'tho-bong-chia-ca-rot') {
    inner = skyBg(uid, '#bae6fd', '#fef9c3') + sun(485, 58) + cloud(65, 36) +
      '<path d="M0 225 Q180 195 360 225 T560 215 L560 320 L0 320 Z" fill="#86efac"/>';
    if (frameIdx === 0) {
      inner += rabbit(185, 215, 1.1, true, 'Thỏ Bông rất vui vì tìm thấy ba củ cà rốt!') +
        carrot(285, 228, 1.2) + carrot(320, 232, 1.15) + carrot(355, 226, 1.2);
    } else if (frameIdx === 1) {
      inner += rabbit(170, 215, 1.05, true, 'Thỏ Bông gặp Sóc Nâu đang ôm bụng đói.') +
        squirrel(370, 220, 1.1, 'Sóc Nâu đi hái hạt dẻ từ sáng nên hơi mệt.');
    } else if (frameIdx === 2) {
      inner += rabbit(210, 215, 1.05, true, 'Thỏ Bông tặng cà rốt cho Sóc Nâu!') +
        carrot(280, 222, 1.15, 'Củ cà rốt chia đôi, niềm vui nhân đôi!') +
        squirrel(350, 220, 1.1, 'Sóc Nâu vui mừng cảm ơn Thỏ Bông.');
    } else {
      inner += rabbit(200, 215, 1.05, true, 'Hai bạn cùng ăn trưa thật ngon miệng!') +
        squirrel(345, 218, 1.05, 'Tình bạn thật ấm áp biết bao!') +
        '<text x="275" y="135" font-size="34" text-anchor="middle">💛</text>' +
        carrot(260, 235, 0.9) + carrot(295, 235, 0.9);
    }
  } else if (storyId === 'rua-con-len-dinh-doi') {
    inner = skyBg(uid, '#7dd3fc', '#e0f2fe') + sun(82, 58) + cloud(350, 38) +
      '<path d="M0 290 Q240 240 560 120 L560 320 L0 320 Z" fill="#4ade80"/>' +
      '<path d="M0 305 Q250 255 560 155 L560 320 L0 320 Z" fill="#22c55e"/>';
    if (frameIdx === 0) {
      inner += turtle(110, 262, 1.05, 'Rùa Con đứng dưới chân đồi, quyết tâm leo lên đỉnh!');
    } else if (frameIdx === 1) {
      inner += turtle(245, 226, 1.05, 'Dốc hơi cao nhưng Rùa Con cứ bước từng bước nhỏ.') +
        '<text x="245" y="180" font-size="24" text-anchor="middle">💦</text>';
    } else if (frameIdx === 2) {
      inner += turtle(365, 184, 1.05, 'Bạn Chim Sâu bay đến cổ vũ Rùa Con!') +
        '<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Chim Sâu hót vang cổ vũ: Cố lên Rùa Con ơi!" aria-label="Chim Sâu hót vang cổ vũ: Cố lên Rùa Con ơi!"><circle cx="320" cy="126" r="24" fill="transparent"/><circle cx="315" cy="126" r="14" fill="#38bdf8"/><polygon points="328,124 338,127 328,130" fill="#f59e0b"/></g>';
    } else {
      inner += turtle(470, 128, 1.1, 'Hoan hô! Rùa Con đã lên tới đỉnh đồi rồi!') +
        '<path d="M160 150 A160 110 0 0 1 460 150" stroke="#f472b6" stroke-width="8" fill="none" opacity="0.65"/>' +
        '<path d="M172 150 A148 98 0 0 1 448 150" stroke="#facc15" stroke-width="8" fill="none" opacity="0.65"/>';
    }
  } else if (storyId === 'giot-nuoc-nho-du-lich') {
    if (frameIdx === 0) {
      inner = skyBg(uid, '#bae6fd', '#e0f2fe') + sun(460, 62) +
        '<path d="M0 220 Q140 198 280 220 T560 220 L560 320 L0 320 Z" fill="#0ea5e9"/>' +
        waterDrop(260, 210, 1.1, 'Giọt Nước Nhỏ đang chơi đùa ngoài biển xanh!');
    } else if (frameIdx === 1) {
      inner = skyBg(uid, '#7dd3fc', '#fef08a') + sun(455, 62, 'Nắng ấm giúp Giọt Nước hóa thành hơi bay lên cao!') +
        '<path d="M0 245 Q140 230 280 245 T560 245 L560 320 L0 320 Z" fill="#0284c7"/>' +
        waterDrop(265, 130, 1.0, 'Giọt Nước nhẹ tênh bay lên bầu trời cao!') +
        '<path d="M240 210 Q255 185 245 165 M285 210 Q300 185 290 165" stroke="#ffffff" stroke-width="3" fill="none" stroke-dasharray="6 5"/>';
    } else if (frameIdx === 2) {
      inner = skyBg(uid, '#94a3b8', '#cbd5e1') +
        cloud(170, 72, '#f8fafc', 'Giọt Nước kết bạn với trăm giọt nước khác thành Đám Mây lớn!') +
        cloud(250, 62, '#e2e8f0') +
        waterDrop(280, 185, 0.9, 'Mây nặng rồi, các giọt mưa nhảy dù xuống đất thôi!') +
        '<line x1="210" y1="150" x2="202" y2="185" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>' +
        '<line x1="340" y1="145" x2="332" y2="180" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/>';
    } else {
      inner = skyBg(uid, '#bae6fd', '#dcfce7') + sun(470, 60) +
        '<path d="M0 230 Q280 205 560 230 L560 320 L0 320 Z" fill="#22c55e"/>' +
        '<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Bông hoa uống nước mưa nên nở rộ thật tươi!" aria-label="Bông hoa uống nước mưa nên nở rộ thật tươi!"><rect x="275" y="175" width="8" height="65" fill="#15803d"/><circle cx="279" cy="162" r="22" fill="#f472b6"/><circle cx="279" cy="162" r="10" fill="#fde047"/></g>' +
        waterDrop(205, 225, 0.95, 'Giọt Nước tưới mát cho cây hoa rồi chảy về dòng suối!');
    }
  } else if (storyId === 'meo-mun-tim-mu-do') {
    inner = skyBg(uid, '#fef3c7', '#fde68a') +
      '<rect x="0" y="235" width="560" height="85" fill="#d6b48c"/>';
    if (frameIdx === 0) {
      inner += cat(260, 215, 1.1, false, 'Mèo Mun gãi đầu: Mũ đỏ của mình đâu mất rồi?') +
        '<text x="315" y="160" font-size="34" font-weight="800" fill="#dc2626">?</text>';
    } else if (frameIdx === 1) {
      inner += '<rect x="70" y="165" width="160" height="80" rx="12" fill="#fb923c" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Chiếc ghế sofa màu cam — không có mũ đỏ dưới gầm ghế!"/ aria-label="Chiếc ghế sofa màu cam — không có mũ đỏ dưới gầm ghế!">' +
        cat(330, 218, 1.05, false, 'Mèo Mun cúi xuống tìm quanh ghế sofa.');
    } else if (frameIdx === 2) {
      inner += '<rect x="330" y="155" width="140" height="90" rx="12" fill="#93c5fd" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="A! Chiếc mũ đỏ nằm ngay trên giỏ đồ chơi gọn gàng!"/ aria-label="A! Chiếc mũ đỏ nằm ngay trên giỏ đồ chơi gọn gàng!">' +
        '<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Tìm thấy chiếc mũ đỏ rồi!" aria-label="Tìm thấy chiếc mũ đỏ rồi!"><circle cx="400" cy="142" r="24" fill="transparent"/><path d="M380 155 Q400 125 420 155 Z" fill="#ef4444"/></g>' +
        cat(225, 218, 1.05, false, 'Mèo Mun reo lên khi thấy chiếc mũ đỏ!');
    } else {
      inner += cat(275, 215, 1.15, true, 'Mèo Mun đội mũ đỏ thật bảnh bao và hứa sẽ cất đồ gọn gàng!') +
        '<text x="275" y="110" font-size="28" text-anchor="middle">✨🎩✨</text>';
    }
  } else if (storyId === 'cay-hat-dau-be-na') {
    inner = skyBg(uid, '#bae6fd', '#fef9c3') + sun(470, 56) +
      '<rect x="0" y="240" width="560" height="80" fill="#a16207"/>';
    const pot = '<polygon points="225,210 335,210 318,280 242,280" fill="#ea580c" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Chậu đất nhỏ ấm áp của bé Na!"/ aria-label="Chậu đất nhỏ ấm áp của bé Na!">';
    if (frameIdx === 0) {
      inner += pot + '<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Hạt đậu nhỏ xíu vừa được gieo vào chậu đất!" aria-label="Hạt đậu nhỏ xíu vừa được gieo vào chậu đất!"><circle cx="280" cy="202" r="24" fill="transparent"/><ellipse cx="280" cy="202" rx="11" ry="7" fill="#fef08a"/></g>';
    } else if (frameIdx === 1) {
      inner += pot + '<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Bình tưới nước màu xanh giúp hạt đậu uống nước mỗi sáng!" aria-label="Bình tưới nước màu xanh giúp hạt đậu uống nước mỗi sáng!"><rect x="130" y="135" width="60" height="42" rx="8" fill="#0ea5e9"/><line x1="190" y1="150" x2="232" y2="178" stroke="#0284c7" stroke-width="8" stroke-linecap="round"/></g>' +
        '<path d="M280 210 L280 185" stroke="#22c55e" stroke-width="5"/><ellipse cx="270" cy="184" rx="10" ry="5" fill="#4ade80"/>';
    } else if (frameIdx === 2) {
      inner += pot + '<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Cây đậu vươn cao lên đón ánh nắng mặt trời!" aria-label="Cây đậu vươn cao lên đón ánh nắng mặt trời!"><rect x="256" y="124" width="48" height="90" fill="transparent"/><path d="M280 210 L280 128" stroke="#16a34a" stroke-width="7"/></g>' +
        '<ellipse cx="256" cy="166" rx="20" ry="10" fill="#22c55e"/><ellipse cx="304" cy="152" rx="20" ry="10" fill="#22c55e"/>';
    } else {
      inner += pot + '<path d="M280 210 L280 96" stroke="#15803d" stroke-width="8"/>' +
        '<ellipse cx="252" cy="160" rx="24" ry="11" fill="#22c55e"/><ellipse cx="308" cy="146" rx="24" ry="11" fill="#22c55e"/>' +
        '<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Bông hoa trắng xinh xắn đã nở trên ngọn cây đậu!" aria-label="Bông hoa trắng xinh xắn đã nở trên ngọn cây đậu!"><circle cx="280" cy="88" r="24" fill="transparent"/><circle cx="280" cy="88" r="18" fill="#ffffff"/><circle cx="280" cy="88" r="8" fill="#facc15"/></g>';
    }
  } else if (storyId === 'gau-con-chiec-o-cau-vong') {
    const rainy = frameIdx < 3;
    inner = skyBg(uid, rainy ? '#64748b' : '#bae6fd', rainy ? '#cbd5e1' : '#fef9c3') +
      '<path d="M0 240 Q280 225 560 240 L560 320 L0 320 Z" fill="#4ade80"/>';
    const umbrella = (x, y) => `
      <g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Chiếc ô cầu vồng rực rỡ che mưa cho mọi người!" transform="translate(${x},${y})" aria-label="Chiếc ô cầu vồng rực rỡ che mưa cho mọi người!">
        <path d="M-58 0 A58 46 0 0 1 58 0 Z" fill="#f43f5e"/>
        <path d="M-30 0 A30 44 0 0 1 30 0 Z" fill="#facc15"/>
        <path d="M-12 0 A12 42 0 0 1 12 0 Z" fill="#38bdf8"/>
        <line x1="0" y1="0" x2="0" y2="62" stroke="#78350f" stroke-width="5"/>
      </g>
    `;
    if (frameIdx === 0) {
      inner += bear(260, 222, 1.05) + umbrella(260, 145) +
        '<line x1="120" y1="70" x2="112" y2="115" stroke="#e0f2fe" stroke-width="3"/><line x1="420" y1="80" x2="412" y2="125" stroke="#e0f2fe" stroke-width="3"/>';
    } else if (frameIdx === 1) {
      inner += '<rect x="372" y="135" width="24" height="108" rx="6" fill="#78350f"/>' +
        '<circle cx="384" cy="122" r="50" fill="#15803d"/>' +
        bear(200, 222, 1.05) + umbrella(200, 145) +
        rabbit(380, 224, 0.95, false, 'Bạn Thỏ bị ướt mưa đang co ro dưới gốc cây!');
    } else if (frameIdx === 2) {
      inner += bear(230, 222, 1.05, 'Gấu Con che ô cùng Thỏ Bông thật ấm áp!') +
        rabbit(315, 226, 0.95, true, 'Thỏ Bông cười tươi vì không còn bị ướt mưa nữa!') +
        umbrella(272, 138);
    } else {
      inner += sun(470, 58) +
        '<path d="M90 190 A190 130 0 0 1 470 190" stroke="#fb7185" stroke-width="10" fill="none" opacity="0.7"/>' +
        '<path d="M106 190 A174 114 0 0 1 454 190" stroke="#facc15" stroke-width="10" fill="none" opacity="0.7"/>' +
        '<path d="M122 190 A158 98 0 0 1 438 190" stroke="#38bdf8" stroke-width="10" fill="none" opacity="0.7"/>' +
        bear(225, 222, 1.05) + rabbit(330, 224, 0.95, true);
    }
  } else if (storyId === 'chuyen-tau-dem-soc-nau') {
    inner = skyBg(uid, '#1e1b4b', '#312e81') +
      '<circle cx="475" cy="58" r="24" fill="#fef08a" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Vầng trăng tròn chiếu sáng con đường tàu chạy!"/ aria-label="Vầng trăng tròn chiếu sáng con đường tàu chạy!">' +
      '<rect x="0" y="250" width="560" height="70" fill="#1e293b"/>';
    if (frameIdx === 0) {
      inner += squirrel(180, 220, 1.1, 'Sóc Nâu háo hức cầm vé lên chuyến tàu gỗ!') +
        '<rect x="290" y="175" width="160" height="78" rx="14" fill="#ef4444" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Đoàn tàu đỏ rực sẵn sàng khởi hành!"/ aria-label="Đoàn tàu đỏ rực sẵn sàng khởi hành!">';
    } else if (frameIdx === 1) {
      inner += '<rect x="130" y="168" width="290" height="84" rx="16" fill="#3b82f6" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Toa tàu lướt qua khu rừng thông lấp lánh sao!"/ aria-label="Toa tàu lướt qua khu rừng thông lấp lánh sao!">' +
        '<rect x="175" y="186" width="58" height="36" rx="8" fill="#fef08a"/>' +
        '<rect x="260" y="186" width="58" height="36" rx="8" fill="#fef08a"/>' +
        squirrel(204, 212, 0.65);
    } else if (frameIdx === 2) {
      inner += '<circle cx="150" cy="120" r="10" fill="#fde047"/><circle cx="380" cy="110" r="12" fill="#fde047"/>' +
        '<rect x="150" y="172" width="260" height="80" rx="16" fill="#8b5cf6" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Đàn đom đóm bay quanh cửa sổ toa tàu chào Sóc Nâu!"/ aria-label="Đàn đom đóm bay quanh cửa sổ toa tàu chào Sóc Nâu!">' +
        squirrel(280, 210, 0.8);
    } else {
      inner += '<rect x="110" y="165" width="110" height="88" rx="12" fill="#f59e0b" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Ngôi nhà ấm áp của bà ngoại Sóc!"/ aria-label="Ngôi nhà ấm áp của bà ngoại Sóc!">' +
        '<polygon points="98,168 165,118 232,168" fill="#dc2626"/>' +
        squirrel(320, 222, 1.1, 'Sóc Nâu đã đến nhà bà ngoại an toàn và vui vẻ!');
    }
  } else if (storyId === 'bua-tiec-sinh-nhat-trong-rung') {
    inner = skyBg(uid, '#bae6fd', '#fef3c7') + sun(80, 56) +
      '<path d="M0 235 Q280 215 560 235 L560 320 L0 320 Z" fill="#4ade80"/>';
    if (frameIdx === 0) {
      inner += bear(265, 220, 1.1, 'Hôm nay là sinh nhật Gấu Con, các bạn đang chuẩn bị bất ngờ!') +
        '<text x="265" y="135" font-size="30" text-anchor="middle">🎈🎉</text>';
    } else if (frameIdx === 1) {
      inner += rabbit(185, 220, 1.0, true, 'Thỏ Bông mang hoa tươi đến trang trí!') +
        squirrel(365, 220, 1.0, 'Sóc Nâu mang bánh kem dâu tây thơm lừng!') +
        '<rect x="245" y="196" width="70" height="44" rx="10" fill="#fbcfe8" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Chiếc bánh sinh nhật dâu tây thật ngon!"/ aria-label="Chiếc bánh sinh nhật dâu tây thật ngon!">';
    } else if (frameIdx === 2) {
      inner += bear(280, 220, 1.05, 'Gấu Con thổi nến ước một điều ước thật đẹp!') +
        '<rect x="240" y="232" width="80" height="36" rx="8" fill="#f472b6"/>' +
        '<rect x="276" y="212" width="8" height="20" fill="#facc15"/>' +
        '<circle cx="280" cy="206" r="6" fill="#f97316"/>';
    } else {
      inner += bear(185, 220, 0.95) + rabbit(285, 220, 0.95, true) + squirrel(380, 220, 0.95) +
        '<text x="285" y="120" font-size="32" text-anchor="middle">🎂🎉💛</text>';
    }
  } else if (storyId === 'vit-con-giup-ga-con-qua-suoi') {
    inner = skyBg(uid, '#bae6fd', '#fef9c3') + sun(475, 56) +
      '<rect x="0" y="210" width="185" height="110" fill="#4ade80"/>' +
      '<rect x="375" y="210" width="185" height="110" fill="#4ade80"/>' +
      '<rect x="185" y="215" width="190" height="105" fill="#38bdf8" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Dòng suối xanh mát trong veo!"/ aria-label="Dòng suối xanh mát trong veo!">';
    const duck = (x, y) => `<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Bạn Vịt Con biết bơi rất giỏi và tốt bụng!" transform="translate(${x},${y})" aria-label="Bạn Vịt Con biết bơi rất giỏi và tốt bụng!"><ellipse cx="0" cy="14" rx="22" ry="15" fill="#fde047"/><circle cx="14" cy="-6" r="13" fill="#fde047"/><polygon points="25,-7 35,-4 25,-1" fill="#f97316"/><circle cx="18" cy="-9" r="2.2" fill="#1e293b"/></g>`;
    const chick = (x, y) => `<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Bạn Gà Con lông vàng nhỏ nhắn!" transform="translate(${x},${y})" aria-label="Bạn Gà Con lông vàng nhỏ nhắn!"><circle cx="0" cy="10" r="16" fill="#facc15"/><circle cx="0" cy="-10" r="12" fill="#facc15"/><polygon points="10,-11 18,-8 10,-5" fill="#ea580c"/><circle cx="4" cy="-13" r="2" fill="#1e293b"/></g>`;
    if (frameIdx === 0) {
      inner += chick(115, 210) + duck(165, 212);
    } else if (frameIdx === 1) {
      inner += chick(120, 210) + duck(285, 240);
    } else if (frameIdx === 2) {
      inner += '<rect x="170" y="214" width="220" height="18" rx="6" fill="#b45309" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Tấm ván gỗ chắc chắn làm thành chiếc cầu xinh!"/ aria-label="Tấm ván gỗ chắc chắn làm thành chiếc cầu xinh!">' +
        chick(135, 206) + duck(420, 210);
    } else {
      inner += '<rect x="170" y="214" width="220" height="18" rx="6" fill="#b45309"/>' +
        chick(415, 208) + duck(475, 210) + '<text x="445" y="155" font-size="28" text-anchor="middle">💛</text>';
    }
  } else if (storyId === 'cun-bong-chia-bong-cho-meo-con') {
    inner = skyBg(uid, '#bae6fd', '#fef9c3') + sun(82, 56) +
      '<path d="M0 225 Q280 205 560 225 L560 320 L0 320 Z" fill="#4ade80"/>';
    const dog = (x, y) => `<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Cún Bông vui vẻ và rất thích chơi cùng bạn!" transform="translate(${x},${y})" aria-label="Cún Bông vui vẻ và rất thích chơi cùng bạn!"><ellipse cx="0" cy="20" rx="24" ry="22" fill="#d97706"/><circle cx="0" cy="-8" r="18" fill="#d97706"/><ellipse cx="-16" cy="-4" rx="7" ry="14" fill="#92400e"/><ellipse cx="16" cy="-4" rx="7" ry="14" fill="#92400e"/><circle cx="-6" cy="-10" r="2.4" fill="#1e293b"/><circle cx="6" cy="-10" r="2.4" fill="#1e293b"/><circle cx="0" cy="-4" r="3" fill="#451a03"/></g>`;
    const ball = (x, y) => `<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Quả bóng đỏ tròn xoe nảy thật vui!" transform="translate(${x},${y})" aria-label="Quả bóng đỏ tròn xoe nảy thật vui!"><circle cx="0" cy="0" r="18" fill="#ef4444"/><path d="M-12 -12 Q0 0 -12 12 M12 -12 Q0 0 12 12" stroke="#fef08a" stroke-width="2.5" fill="none"/></g>`;
    if (frameIdx === 0) {
      inner += dog(235, 225) + ball(305, 240);
    } else if (frameIdx === 1) {
      inner += dog(185, 225) + ball(255, 210) + cat(415, 225, 0.95, false, 'Mèo Con nhìn theo quả bóng rất muốn chơi cùng!');
    } else if (frameIdx === 2) {
      inner += dog(235, 225) + cat(360, 225, 0.95, false, 'Cún Bông rủ Mèo Con cùng đá bóng!') + ball(298, 245);
    } else {
      inner += dog(195, 225) + cat(375, 225, 0.95, false) + ball(285, 165) + '<text x="285" y="120" font-size="28" text-anchor="middle">⚽✨</text>';
    }
  } else if (storyId === 'chu-sau-nho-hoa-buom-xinh') {
    inner = skyBg(uid, '#bae6fd', '#dcfce7') + sun(470, 56) +
      '<path d="M60 190 Q280 155 500 185" stroke="#78350f" stroke-width="14" fill="none" stroke-linecap="round"/>';
    if (frameIdx === 0) {
      inner += '<ellipse cx="345" cy="158" rx="45" ry="22" fill="#22c55e" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Chiếc lá xanh non mềm cho Sâu ăn!"/ aria-label="Chiếc lá xanh non mềm cho Sâu ăn!">' +
        '<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Chú Sâu Xanh chăm chỉ gặm lá non!" aria-label="Chú Sâu Xanh chăm chỉ gặm lá non!"><circle cx="215" cy="166" r="14" fill="#4ade80"/><circle cx="238" cy="164" r="14" fill="#22c55e"/><circle cx="262" cy="162" r="15" fill="#4ade80"/><circle cx="268" cy="158" r="2.2" fill="#14532d"/></g>';
    } else if (frameIdx === 1) {
      inner += '<ellipse cx="280" cy="212" rx="22" ry="34" fill="#fef3c7" stroke="#d97706" stroke-width="3" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Chiếc kén trắng ấm áp treo dưới cành cây!"/ aria-label="Chiếc kén trắng ấm áp treo dưới cành cây!">';
    } else if (frameIdx === 2) {
      inner += '<ellipse cx="280" cy="212" rx="24" ry="34" fill="#fef3c7" stroke="#d97706" stroke-width="3" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Chiếc kén đang khẽ hé mở rồi!"/ aria-label="Chiếc kén đang khẽ hé mở rồi!">' +
        '<path d="M272 184 L288 210 L274 236" stroke="#b45309" stroke-width="3" fill="none"/>' +
        '<text x="280" y="135" font-size="26" text-anchor="middle">✨</text>';
    } else {
      inner += '<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Hoan hô! Bạn Bướm Xinh đã nở và bay lên bầu trời!" transform="translate(280,145)" aria-label="Hoan hô! Bạn Bướm Xinh đã nở và bay lên bầu trời!">' +
        '<ellipse cx="-32" cy="-12" rx="34" ry="22" transform="rotate(-22 -32 -12)" fill="#fb923c"/>' +
        '<ellipse cx="32" cy="-12" rx="34" ry="22" transform="rotate(22 32 -12)" fill="#fb923c"/>' +
        '<ellipse cx="-24" cy="18" rx="22" ry="15" fill="#a855f7"/><ellipse cx="24" cy="18" rx="22" ry="15" fill="#a855f7"/>' +
        '<rect x="-5" y="-22" width="10" height="50" rx="5" fill="#451a03"/></g>';
    }
  } else if (storyId === 'ong-vang-di-tim-mat-hoa') {
    inner = skyBg(uid, '#bae6fd', '#fef9c3') + sun(82, 56) +
      '<path d="M0 240 Q280 220 560 240 L560 320 L0 320 Z" fill="#4ade80"/>';
    const bee = (x, y) => `<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Chú Ong Vàng áo sọc đen vàng thật chăm chỉ!" transform="translate(${x},${y})" aria-label="Chú Ong Vàng áo sọc đen vàng thật chăm chỉ!"><ellipse cx="-8" cy="-16" rx="14" ry="8" fill="#e0f2fe" opacity="0.85"/><ellipse cx="8" cy="-16" rx="14" ry="8" fill="#e0f2fe" opacity="0.85"/><ellipse cx="0" cy="0" rx="22" ry="15" fill="#facc15"/><line x1="-6" y1="-14" x2="-6" y2="14" stroke="#1e293b" stroke-width="5"/><line x1="6" y1="-14" x2="6" y2="14" stroke="#1e293b" stroke-width="5"/></g>`;
    if (frameIdx === 0) {
      inner += '<ellipse cx="145" cy="145" rx="36" ry="44" fill="#f59e0b" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Tổ ong ấm áp treo trên cành cây!"/ aria-label="Tổ ong ấm áp treo trên cành cây!">' + bee(280, 145);
    } else if (frameIdx === 1) {
      inner += '<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Bông hoa hướng dương vàng rực có nhiều mật thơm!" aria-label="Bông hoa hướng dương vàng rực có nhiều mật thơm!"><rect x="335" y="180" width="10" height="75" fill="#15803d"/><circle cx="340" cy="168" r="34" fill="#facc15"/><circle cx="340" cy="168" r="16" fill="#78350f"/></g>' + bee(265, 140);
    } else if (frameIdx === 2) {
      inner += '<circle cx="170" cy="215" r="24" fill="#a855f7" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Khóm hoa tím thơm ngát!"/ aria-label="Khóm hoa tím thơm ngát!">' +
        '<circle cx="370" cy="215" r="24" fill="#ec4899" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Khóm hoa hồng rực rỡ!"/ aria-label="Khóm hoa hồng rực rỡ!">' + bee(275, 150);
    } else {
      inner += '<polygon points="280,95 335,128 335,192 280,225 225,192 225,128" fill="#f59e0b" stroke="#b45309" stroke-width="5" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Ô tổ ong lục giác đầy ắp mật ngọt vàng óng!"/ aria-label="Ô tổ ong lục giác đầy ắp mật ngọt vàng óng!">' + bee(280, 160);
    }
  } else if (storyId === 'voi-con-tu-danh-rang-sang-ngoi') {
    inner = skyBg(uid, '#e0f2fe', '#f0f9ff') +
      '<rect x="0" y="235" width="560" height="85" fill="#bae6fd"/>';
    const elephant = (x, y, smile = true) => `<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Bạn Voi Con ngoan ngoãn tự đánh răng mỗi sáng!" transform="translate(${x},${y})" aria-label="Bạn Voi Con ngoan ngoãn tự đánh răng mỗi sáng!"><circle cx="0" cy="0" r="36" fill="#94a3b8"/><ellipse cx="-38" cy="4" rx="20" ry="28" fill="#cbd5e1"/><ellipse cx="38" cy="4" rx="20" ry="28" fill="#cbd5e1"/><path d="M0 10 Q18 28 12 46" stroke="#94a3b8" stroke-width="14" fill="none" stroke-linecap="round"/><circle cx="-12" cy="-8" r="3.2" fill="#1e293b"/><circle cx="12" cy="-8" r="3.2" fill="#1e293b"/>${smile ? '<path d="M-12 10 Q0 20 12 10" stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round"/>' : ''}</g>`;
    if (frameIdx === 0) {
      inner += elephant(280, 175, false) + '<text x="415" y="110" font-size="34">⏰</text>';
    } else if (frameIdx === 1) {
      inner += elephant(245, 175, false) +
        '<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Chiếc bàn chải màu xanh của Voi Con!" aria-label="Chiếc bàn chải màu xanh của Voi Con!"><rect x="322" y="172" width="106" height="38" rx="12" fill="transparent"/><rect x="330" y="185" width="90" height="12" rx="6" fill="#0ea5e9"/></g>' +
        '<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Kem đánh răng thơm mùi dâu tây!" aria-label="Kem đánh răng thơm mùi dâu tây!"><circle cx="342" cy="180" r="22" fill="transparent"/><circle cx="342" cy="180" r="9" fill="#f472b6"/></g>';
    } else if (frameIdx === 2) {
      inner += elephant(280, 175, true) + '<circle cx="255" cy="195" r="14" fill="#ffffff" opacity="0.9"/><circle cx="295" cy="198" r="16" fill="#ffffff" opacity="0.9"/><circle cx="275" cy="206" r="12" fill="#ffffff" opacity="0.9"/>';
    } else {
      inner += elephant(280, 175, true) + '<text x="280" y="96" font-size="32" text-anchor="middle">✨😁✨</text>';
    }
  } else if (storyId === 'be-bo-rua-tay-truoc-khi-an') {
    inner = skyBg(uid, '#fef3c7', '#e0f2fe') + '<rect x="0" y="235" width="560" height="85" fill="#fde68a"/>';
    if (frameIdx === 0) {
      inner += '<polygon points="210,240 280,155 350,240" fill="#d97706" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Lâu đài cát ngoài sân thật to!"/ aria-label="Lâu đài cát ngoài sân thật to!">' +
        '<circle cx="155" cy="205" r="24" fill="#fed7aa" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Đôi tay bé Bo bị dính bụi cát sau khi chơi!"/ aria-label="Đôi tay bé Bo bị dính bụi cát sau khi chơi!">';
    } else if (frameIdx === 1) {
      inner += '<rect x="195" y="175" width="170" height="65" rx="14" fill="#ffffff" stroke="#94a3b8" stroke-width="4" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Bồn rửa tay có xà phòng thơm tạo nhiều bong bóng!"/ aria-label="Bồn rửa tay có xà phòng thơm tạo nhiều bong bóng!">' +
        '<circle cx="260" cy="155" r="14" fill="#bae6fd"/><circle cx="295" cy="145" r="18" fill="#e0f2fe"/><circle cx="322" cy="160" r="12" fill="#fbcfe8"/>';
    } else if (frameIdx === 2) {
      inner += '<rect x="215" y="125" width="130" height="105" rx="14" fill="#fde047" stroke="#eab308" stroke-width="4" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Chiếc khăn bông màu vàng mềm mại lau khô tay!"/ aria-label="Chiếc khăn bông màu vàng mềm mại lau khô tay!">' +
        '<text x="280" y="188" font-size="36" text-anchor="middle">🙌✨</text>';
    } else {
      inner += '<rect x="150" y="195" width="260" height="55" rx="12" fill="#b45309"/>' +
        '<ellipse cx="280" cy="192" rx="44" ry="18" fill="#ffffff" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Bát cơm nóng hổi thơm ngon!"/ aria-label="Bát cơm nóng hổi thơm ngon!">' +
        '<text x="280" y="135" font-size="34" text-anchor="middle">🍚🥢😋</text>';
    }
  } else if (storyId === 'chuyen-thuyen-giay-tren-dong-suoi') {
    inner = skyBg(uid, '#bae6fd', '#e0f2fe') + sun(470, 56) +
      '<path d="M0 215 Q140 195 280 215 T560 215 L560 320 L0 320 Z" fill="#38bdf8"/>';
    const boat = (x, y) => `<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Chiếc thuyền giấy trắng có lá cờ đỏ thật xinh!" transform="translate(${x},${y})" aria-label="Chiếc thuyền giấy trắng có lá cờ đỏ thật xinh!"><polygon points="-48,0 48,0 32,24 -32,24" fill="#ffffff" stroke="#94a3b8" stroke-width="2"/><polygon points="0,-42 -28,0 28,0" fill="#f8fafc" stroke="#94a3b8" stroke-width="2"/><polygon points="0,-42 18,-34 0,-26" fill="#ef4444"/></g>`;
    if (frameIdx === 0) {
      inner += '<rect x="0" y="210" width="560" height="110" fill="#86efac"/>' + boat(280, 200);
    } else if (frameIdx === 1) {
      inner += boat(245, 222);
    } else if (frameIdx === 2) {
      inner += boat(215, 220) + '<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Chú Cá Vàng ngoi lên vẫy đuôi chào thuyền giấy!" transform="translate(365,245)" aria-label="Chú Cá Vàng ngoi lên vẫy đuôi chào thuyền giấy!"><ellipse cx="0" cy="0" rx="24" ry="14" fill="#f97316"/><polygon points="20,0 36,-12 36,12" fill="#fb923c"/><circle cx="-10" cy="-3" r="2.5" fill="#1e293b"/></g>';
    } else {
      inner += '<ellipse cx="375" cy="248" rx="46" ry="14" fill="#16a34a"/><circle cx="375" cy="232" r="22" fill="#f472b6" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Đầm sen hồng nở rộ đón chiếc thuyền giấy cập bến!"/ aria-label="Đầm sen hồng nở rộ đón chiếc thuyền giấy cập bến!">' + boat(225, 224);
    }
  } else if (storyId === 'khinh-khi-cau-cua-cao-nho') {
    inner = skyBg(uid, '#7dd3fc', '#fef9c3') + cloud(70, 56) + cloud(390, 48);
    const balloon = (x, y) => `<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Khinh khí cầu sọc cầu vồng của bạn Cáo Nhỏ!" transform="translate(${x},${y})" aria-label="Khinh khí cầu sọc cầu vồng của bạn Cáo Nhỏ!"><ellipse cx="0" cy="-42" rx="46" ry="52" fill="#f97316"/><path d="M0 -94 Q-26 -42 0 10 Q26 -42 0 -94 Z" fill="#facc15"/><line x1="-16" y1="8" x2="-12" y2="30" stroke="#78350f" stroke-width="2.5"/><line x1="16" y1="8" x2="12" y2="30" stroke="#78350f" stroke-width="2.5"/><rect x="-18" y="30" width="36" height="24" rx="5" fill="#92400e"/></g>`;
    if (frameIdx === 0) {
      inner += '<path d="M0 245 Q280 225 560 245 L560 320 L0 320 Z" fill="#4ade80"/>' + balloon(280, 210);
    } else if (frameIdx === 1) {
      inner += '<path d="M0 265 Q280 245 560 265 L560 320 L0 320 Z" fill="#facc15" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Cánh đồng hoa vàng nhìn từ trên cao như tấm thảm đẹp!"/ aria-label="Cánh đồng hoa vàng nhìn từ trên cao như tấm thảm đẹp!">' + balloon(280, 148);
    } else if (frameIdx === 2) {
      inner += balloon(235, 145) + '<text x="385" y="135" font-size="30" class="hotspot" data-hint="Đàn chim én bay lượn chào Cáo Nhỏ!">🐦🐦</text>';
    } else {
      inner += '<path d="M0 235 Q280 210 560 235 L560 320 L0 320 Z" fill="#22c55e"/>' + balloon(280, 205) + '<text x="280" y="95" font-size="28" text-anchor="middle">🎉🦊✨</text>';
    }
  } else if (storyId === 'cay-khe-ngot-cua-nguoi-em') {
    inner = skyBg(uid, '#bae6fd', '#fef9c3') + sun(470, 56) +
      '<path d="M0 235 Q280 215 560 235 L560 320 L0 320 Z" fill="#4ade80"/>' +
      '<rect x="262" y="145" width="36" height="105" rx="8" fill="#78350f"/>' +
      '<circle cx="280" cy="128" r="66" fill="#16a34a" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Cây khế xanh tốt trĩu quả ngọt!"/ aria-label="Cây khế xanh tốt trĩu quả ngọt!">';
    const starf = (x, y) => `<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Quả khế vàng hình ngôi sao ngọt lịm!" aria-label="Quả khế vàng hình ngôi sao ngọt lịm!"><circle cx="${x}" cy="${y}" r="24" fill="transparent"/><polygon points="${x},${y-14} ${x+4},${y-4} ${x+15},${y-3} ${x+7},${y+4} ${x+9},${y+14} ${x},${y+8} ${x-9},${y+14} ${x-7},${y+4} ${x-15},${y-3} ${x-4},${y-4}" fill="#facc15"/></g>`;
    if (frameIdx === 0) {
      inner += '<rect x="130" y="195" width="52" height="36" rx="8" fill="#0ea5e9" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Bình tưới nước chăm sóc cây khế mỗi ngày!"/ aria-label="Bình tưới nước chăm sóc cây khế mỗi ngày!">';
    } else if (frameIdx === 1) {
      inner += starf(245, 124) + starf(312, 128) + starf(280, 152);
    } else if (frameIdx === 2) {
      inner += starf(248, 130) + starf(310, 134) + '<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Chú chim lớn lông rực rỡ đến ăn khế chín!" transform="translate(365,105)" aria-label="Chú chim lớn lông rực rỡ đến ăn khế chín!"><ellipse cx="0" cy="0" rx="28" ry="16" fill="#f97316"/><circle cx="-22" cy="-8" r="11" fill="#ef4444"/><polygon points="-32,-9 -42,-6 -32,-3" fill="#facc15"/></g>';
    } else {
      inner += starf(250, 125) + starf(310, 128) + '<rect x="242" y="218" width="76" height="44" rx="12" fill="#f59e0b" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Túi quà nhỏ ấm áp từ chú chim hiền!"/ aria-label="Túi quà nhỏ ấm áp từ chú chim hiền!">' + '<text x="280" y="205" font-size="28" text-anchor="middle">💛✨</text>';
    }
  } else if (storyId === 'chu-cuoi-va-cay-da-trung-thu') {
    inner = skyBg(uid, '#1e1b4b', '#312e81') +
      '<circle cx="280" cy="110" r="56" fill="#fef08a" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Vầng trăng rằm Trung Thu tròn vành vạnh!"/ aria-label="Vầng trăng rằm Trung Thu tròn vành vạnh!">' +
      '<path d="M0 240 Q280 225 560 240 L560 320 L0 320 Z" fill="#15803d"/>';
    if (frameIdx === 0) {
      inner += '<circle cx="110" cy="70" r="3" fill="#fef08a"/><circle cx="440" cy="80" r="3" fill="#fef08a"/>';
    } else if (frameIdx === 1) {
      inner += '<polygon class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Chiếc đèn ông sao đỏ rực rỡ đi rước đèn!" points="280,175 292,202 322,204 298,222 306,250 280,234 254,250 262,222 238,204 268,202" fill="#ef4444" stroke="#facc15" stroke-width="4"/ aria-label="Chiếc đèn ông sao đỏ rực rỡ đi rước đèn!">';
    } else if (frameIdx === 2) {
      inner += '<rect x="272" y="96" width="16" height="44" rx="4" fill="#78350f"/><circle cx="280" cy="86" r="24" fill="#15803d" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Cây đa cổ thụ và chú Cuội hiền lành trên mặt trăng!"/ aria-label="Cây đa cổ thụ và chú Cuội hiền lành trên mặt trăng!">';
    } else {
      inner += '<ellipse cx="280" cy="242" rx="95" ry="26" fill="#b45309" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Mâm cỗ Trung Thu có bánh nướng, bánh dẻo và trái cây!"/ aria-label="Mâm cỗ Trung Thu có bánh nướng, bánh dẻo và trái cây!">' +
        '<rect x="235" y="218" width="38" height="24" rx="6" fill="#f59e0b"/><circle cx="305" cy="228" r="14" fill="#fef3c7"/>';
    }
  } else if (storyId === 'be-na-biet-noi-loi-xin-loi') {
    inner = skyBg(uid, '#fef3c7', '#fffbeb') + '<rect x="0" y="238" width="560" height="82" fill="#fde68a"/>';
    if (frameIdx === 0) {
      inner += '<rect x="245" y="200" width="70" height="38" rx="6" fill="#3b82f6" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Khối gỗ xanh dương ở chân tháp!"/ aria-label="Khối gỗ xanh dương ở chân tháp!">' +
        '<rect x="255" y="162" width="50" height="38" rx="6" fill="#22c55e"/><rect x="265" y="126" width="30" height="36" rx="6" fill="#ef4444"/>';
    } else if (frameIdx === 1) {
      inner += '<g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Tòa tháp gỗ lỡ bị đổ xuống sàn!" aria-label="Tòa tháp gỗ lỡ bị đổ xuống sàn!"><rect x="172" y="204" width="82" height="44" rx="8" transform="rotate(-14 180 216)" fill="transparent"/><rect x="180" y="216" width="66" height="28" rx="6" transform="rotate(-14 180 216)" fill="#3b82f6"/></g>' +
        '<rect x="270" y="220" width="52" height="28" rx="6" transform="rotate(18 270 220)" fill="#22c55e"/>' +
        '<rect x="345" y="218" width="36" height="28" rx="6" transform="rotate(-22 345 218)" fill="#ef4444"/>';
    } else if (frameIdx === 2) {
      inner += bear(215, 215, 0.9, 'Bé Na nói lời xin lỗi thật chân thành!') + rabbit(345, 215, 0.95, true, 'Bạn Bi mỉm cười tha lỗi ngay!') + '<text x="280" y="138" font-size="30" text-anchor="middle">💗</text>';
    } else {
      inner += '<rect x="240" y="200" width="80" height="38" rx="6" fill="#3b82f6"/><rect x="250" y="162" width="60" height="38" rx="6" fill="#22c55e"/>' +
        '<rect x="260" y="124" width="40" height="38" rx="6" fill="#ef4444"/><g class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Tòa tháp mới cao và vững chắc hơn trước!" aria-label="Tòa tháp mới cao và vững chắc hơn trước!"><circle cx="280" cy="108" r="24" fill="transparent"/><polygon points="280,88 258,124 302,124" fill="#facc15"/></g>';
    }
  } else {
    // gau-con-hit-tho-khi-hoi-gian
    inner = skyBg(uid, '#e0f2fe', '#fef9c3') + '<rect x="0" y="238" width="560" height="82" fill="#d6b48c"/>';
    if (frameIdx === 0) {
      inner += bear(215, 212, 1.0) + '<rect x="310" y="204" width="90" height="36" rx="8" fill="#ef4444" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Chiếc xe gỗ đang lắp bánh xe!"/ aria-label="Chiếc xe gỗ đang lắp bánh xe!">' + '<circle cx="328" cy="248" r="14" fill="#334155"/><circle cx="425" cy="250" r="14" fill="#334155"/>';
    } else if (frameIdx === 1) {
      inner += bear(280, 212, 1.05, 'Gấu Con hơi nhíu mày vì lắp mãi chưa khớp!') + '<text x="280" y="124" font-size="30" text-anchor="middle">😤</text>';
    } else if (frameIdx === 2) {
      inner += bear(280, 212, 1.05, 'Gấu Con hít thở chậm như ngửi bông hoa thơm!') +
        '<circle cx="170" cy="145" r="24" fill="#93c5fd" opacity="0.6" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Hít vào thật sâu và thổi ra thật chậm!"/ aria-label="Hít vào thật sâu và thổi ra thật chậm!">' +
        '<circle cx="390" cy="145" r="24" fill="#f472b6" opacity="0.6"/>';
    } else {
      inner += bear(195, 212, 0.95) + '<rect x="305" y="198" width="110" height="42" rx="10" fill="#ef4444" class="hotspot" role="button" tabindex="0" focusable="true" data-hint="Chiếc xe gỗ đã lắp xong lăn bon bon rồi!"/ aria-label="Chiếc xe gỗ đã lắp xong lăn bon bon rồi!">' +
        '<circle cx="330" cy="242" r="15" fill="#1e293b"/><circle cx="390" cy="242" r="15" fill="#1e293b"/>' +
        '<text x="360" y="145" font-size="30" text-anchor="middle">🎉✨</text>';
    }
  }

  return `<svg viewBox="0 0 560 320" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
}
