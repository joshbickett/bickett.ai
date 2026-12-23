// Portable review copy. Keep outside build/ so this never ships or records visits.
import { readFileSync, writeFileSync } from "node:fs";
const read = (p) => readFileSync("build/" + p, "utf8");
const inline = (path) => {
  const type = path.endsWith("woff2")
    ? "font/woff2"
    : path.endsWith(".webp")
    ? "image/webp"
    : path.endsWith(".svg")
    ? "image/svg+xml"
    : "image/jpeg";
  return (
    "data:" +
    type +
    ";base64," +
    readFileSync("build" + path).toString("base64")
  );
};
const pages = [...read("sitemap.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(
  (m) => new URL(m[1]).pathname
);
const assets = {};
const templates = pages.map((path) => {
  const html = read(path === "/" ? "index.html" : path.slice(1) + ".html");
  const page = html
    .split("<body>")[1]
    .split("</body>")[0]
    .replaceAll(/href="(\/[^"]*)"/g, (_, link) =>
      link === "/rss.xml"
        ? 'href="data:application/rss+xml;base64,' +
          Buffer.from(read("rss.xml")).toString("base64") +
          '" download="rss.xml"'
        : 'href="#' + link + '"'
    )
    .replaceAll(/(src|poster)="(\/[^"]+)"/g, (_, attr, file) => {
      assets[file] ??= inline(file);
      return "data-asset-" + attr + '="' + file + '"';
    });
  return '<template data-route="' + path + '">' + page + "</template>";
});
const deck = JSON.parse(readFileSync("scripts/which-is-ai.json", "utf8"));
for (const { generated, photos } of deck) {
  for (const { id } of [...generated, ...photos]) {
    const file = "/which/" + id + ".webp";
    assets[file] = inline(file);
  }
}
const style = read("site.css").replaceAll(
  /url\((\/[^)]+)\)/g,
  (_, file) => "url(" + inline(file) + ")"
);
writeFileSync(
  "review.html",
  `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1"><title>Josh Bickett</title>
<style>${style}
${read("which/game.css")}</style></head><body><div id="review"></div>${templates.join("")}
<script>
${read("which/game.js")}
const assets=${JSON.stringify(assets)};
let stopGame;
const root=document.getElementById('review');
function show(){
  const route=location.hash.slice(1);
  if (route==='main') return;
  const page=[...document.querySelectorAll('template')].find(t=>t.dataset.route===route)||document.querySelector('template');
  stopGame?.();
  root.replaceChildren(page.content.cloneNode(true));
  const game=root.querySelector('.which-game');
  stopGame=game && startWhichIsAI(game,id=>assets['/which/'+id+'.webp']);
  for(const attr of ['src','poster'])root.querySelectorAll('[data-asset-'+attr+']').forEach(node=>node.setAttribute(attr,assets[node.getAttribute('data-asset-'+attr)]));
  document.title=root.querySelector('h1').textContent+' · Josh Bickett';
  scrollTo(0,0);
}
addEventListener('hashchange',show);show();
</script></body></html>`
);
