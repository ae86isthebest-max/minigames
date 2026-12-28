// node preview/build.js <對照圖資料夾> <輸出.html>：把程式、圖片全部放進一個 html
const fs = require("fs"), path = require("path"), D = path.join(__dirname, ".."), [, , pics, out] = process.argv, rd = f => fs.readFileSync(path.join(D, f), "utf8").replace(/<\/script/g, "<\\/script");
const FILES = ["kit.js", "rig.js", "cast.js", "style_toy.js", "style_film.js", "style_comic.js", "style_block.js", "style_paper.js", "room_hall.js", "room_styles.js", "room_block.js", "room_paper.js", "scene.js"];
const P = {}; fs.readdirSync(pics).filter(f => f.endsWith(".webp")).forEach(f => { P[f.replace(".webp", "")] = "data:image/webp;base64," + fs.readFileSync(path.join(pics, f)).toString("base64"); });
let h = fs.readFileSync(path.join(__dirname, "template.html"), "utf8"); const put = (k, v) => { h = h.replace(k, () => v); };
put("/*THREE*/", rd("vendor/three.iife.js")); put("/*KIT*/", FILES.map(rd).join("\n;\n")); put("/*PICS*/", JSON.stringify(P)); put("/*APP*/", rd("preview/app.js")); fs.writeFileSync(out, h); console.log(out, (h.length / 1048576).toFixed(2) + " MB", Object.keys(P).length + " pics");
