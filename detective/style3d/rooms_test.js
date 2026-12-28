/* 試接用：第 1 集客廳（五種畫風樣本用的那一間）。選好畫風以後，每一集會有自己的 caseN_3d.js */
E3.room("villa:_:hall", { build(st){ const b = (st.id === "paper" ? HALL.paper : HALL.build)(st), L = b.art.light;
  return { ...b,
    marks: { o_landline: [103, 17, 71], o_flight: [118.5, 14.5, 71.5], ev_phone: [129.4, 14.5, 76], ev_lab: [141, 14.5, 73], v_photo: [68, 49, 3], v_clock: [108, 46, 12], v_lamp: [186, 63, 36] },
    night: () => !!window.__night3,
    lamps: [{ x: 40, y: 45, z: 50, c: "#ffb35c" }, { x: 186, y: 55, z: 40, c: "#ffcf8a", k: 1.25 }].map((q, i) => ({ ...q, day: L.pt ? L.pt[i][4] : 0 })),
    glow: (L.glow || []).map(([x, y, z, s, c, a]) => ({ x, y, z, s, c, a })) }; } });
