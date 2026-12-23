import test from "node:test";
import assert from "node:assert/strict";
import { once } from "node:events";
import { PassThrough } from "node:stream";
import {
  readFileSync,
  readdirSync,
  cpSync,
  symlinkSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
  mkdirSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { JSDOM } from "jsdom";
import serve from "serve-handler";

const read = (p) => readFileSync(p, "utf8");
const base = "https://www.joshbickett.com";
const files = readdirSync("public/blog").filter((f) => f.endsWith(".md"));
const xml = (file) =>
  new JSDOM(read("build/" + file), { contentType: "text/xml" }).window.document;
const urls = Array.from(
  xml("sitemap.xml").querySelectorAll("loc"),
  (e) => e.textContent
);
const config = { ...JSON.parse(read("build/serve.json")), public: "build" };

// Exercise the same URL resolver used by the Heroku start command, in memory.
async function request(url) {
  const res = new PassThrough();
  const parts = [];
  res.on("data", (chunk) => parts.push(chunk));
  res.writeHead = (code, headers) => {
    res.status = code;
    res.headers = headers;
  };
  const done = once(res, "end");
  await serve({ url, headers: {} }, res, config);
  await done;
  return {
    status: res.status,
    html: Buffer.concat(parts).toString(),
    headers: res.headers,
  };
}
test("every public URL returns its own text, links, title, canonical and structured data without client JS", async () => {
  const titles = new Set();
  for (const url of urls) {
    const { status, html } = await request(new URL(url).pathname);
    assert.equal(status, 200, url);
    const doc = new JSDOM(html).window.document;
    assert.equal(doc.querySelector("link[rel=canonical]").href, url);
    assert.equal(doc.querySelector('meta[property="og:url"]').content, url);
    assert.ok(!titles.has(doc.title), doc.title);
    titles.add(doc.title);
    assert.ok(doc.querySelector("main h1"));
    const links = [...doc.querySelectorAll("header nav a")];
    assert.deepEqual(
      links.map((a) => [a.textContent, a.getAttribute("href")]),
      [
        ["Home", "/"],
        ["Projects", "/projects"],
        ["Blog", "/blog"],
      ]
    );
    const path = new URL(url).pathname;
    const active =
      path === "/" ? "/" : path.startsWith("/blog") ? "/blog" : "/projects";
    assert.equal(
      doc.querySelector('nav a[aria-current="page"]').getAttribute("href"),
      active,
      url
    );
    assert.equal(doc.querySelector('a[href="/experiments"]'), null, url);
    assert.ok(doc.querySelector("main").textContent.length > 80);
    const graph = JSON.parse(
      doc.querySelector('script[type="application/ld+json"]').textContent
    )["@graph"];
    assert.equal(graph[0].jobTitle, "CEO");
    const video = doc.querySelector("video");
    if (video) {
      const metadata = graph[2].mainEntity;
      assert.equal(metadata["@type"], "VideoObject", url);
      assert.equal(metadata.contentUrl, video.src, url);
      assert.match(
        metadata.uploadDate,
        /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/,
        url
      );
      assert.ok(Number.isFinite(Date.parse(metadata.uploadDate)), url);
    }
    for (const el of doc.querySelectorAll(
      'a[href^="/"],img[src^="/"],video[poster]'
    )) {
      const path =
        el.getAttribute("href") ||
        el.getAttribute("poster") ||
        el.getAttribute("src");
      assert.equal((await request(path)).status, 200, url + " linked " + path);
    }
  }
});
test("blog posts, original source, dates, RSS, index and archive links survive", async () => {
  const feed = xml("rss.xml");
  const entries = [...feed.querySelectorAll("item")].map(
    (e) => e.querySelector("guid").textContent
  );
  assert.equal(entries.length, files.length);
  const blog = (await request("/blog")).html;
  for (const file of files) {
    const route = "/blog/" + file.slice(0, -3);
    assert.ok(
      entries.includes(base + route) &&
        urls.includes(base + route) &&
        blog.includes('href="' + route + '"')
    );
    const md = read("public/blog/" + file);
    assert.equal((await request(route + ".md")).html, md);
    const doc = new JSDOM((await request(route)).html).window.document;
    assert.equal(
      doc.querySelector("time").dateTime,
      md.match(/^date: ["']?(\d{4}-\d\d-\d\d)/m)[1]
    );
    assert.ok(doc.querySelector(".prose").textContent.trim().length > 25);
  }
  assert.ok(
    (await request("/blog/older-medium-posts")).html.includes(
      "https://joshbickett.medium.com/"
    )
  );
  assert.ok(
    (await request("/blog/self-operating-computer-framework")).html.includes(
      'href="/computer-use"'
    )
  );
});
test("interactive tools keep their scripts, redirects work and nonexistent posts return 404", async () => {
  for (const url of ["/reading", "/todos", "/domains"]) {
    const response = await request(url);
    assert.equal(response.status, 200);
    assert.match(response.html, /src="\/static\/js\/main\./);
  }
  assert.equal((await request("/blog/")).headers.Location, "/blog");
  assert.equal((await request("/blog/not-a-real-post")).status, 404);
});
test("a new Markdown post appears without editing a registry", () => {
  const dir = mkdtempSync(join(tmpdir(), "josh-publishing-"));
  try {
    for (const sub of ["scripts", "public", "experiments", "src/utils"])
      cpSync(sub, join(dir, sub), { recursive: true });
    mkdirSync(join(dir, "src/assets"));
    cpSync("src/assets/me.jpeg", join(dir, "src/assets/me.jpeg"));
    symlinkSync(resolve("node_modules"), join(dir, "node_modules"), "dir");
    cpSync("public", join(dir, "build"), { recursive: true });
    writeFileSync(
      join(dir, "public/blog/new-post.md"),
      '---\ntitle: "A & B"\ndate: "2099-01-02"\n---\n\nAn **example** post about two experiments.'
    );
    execFileSync(resolve("node_modules/.bin/tsx"), ["scripts/build.jsx"], {
      cwd: dir,
    });
    for (const name of ["index.html", "blog.html", "rss.xml", "sitemap.xml"]) {
      assert.ok(
        read(join(dir, "build", name)).includes("/blog/new-post"),
        name
      );
    }
    assert.match(
      read(join(dir, "build/blog/new-post.html")),
      /<strong>example<\/strong>/
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("Projects keeps the product list and full gallery together and replaces /experiments", async () => {
  const legacy = await request("/experiments");
  assert.equal(legacy.status, 301);
  assert.equal(legacy.headers.Location, "/projects");
  assert.ok(!urls.includes(base + "/experiments"));
  const doc = new JSDOM((await request("/projects")).html).window.document;
  const home = new JSDOM((await request("/")).html).window.document;
  assert.deepEqual(
    [...doc.querySelectorAll("main h2")].map((h) => h.textContent),
    ["Products", "Experiments & Open Source"]
  );
  assert.deepEqual(
    [...doc.querySelectorAll("#products li b")].map((b) => b.textContent),
    ["HyperWrite", "Autocomplete.dev", "Unhobble"]
  );
  const cards = [...doc.querySelectorAll("#experiments .entry")];
  const paths = cards.map((a) => a.getAttribute("href"));
  const expected = urls
    .map((url) => new URL(url).pathname)
    .filter(
      (path) =>
        path.startsWith("/demos/") ||
        ["/computer-use", "/which-is-ai", "/makememe-ai"].includes(path)
    );
  // Check the gallery against the dates published on the individual pages.
  const dates = new Map(
    expected.map((path) => {
      const page = new JSDOM(read("build" + path + ".html")).window.document;
      const date =
        page.querySelector("main time")?.dateTime ??
        JSON.parse(
          page.querySelector('script[type="application/ld+json"]').textContent
        )["@graph"][2].mainEntity.dateCreated;
      assert.ok(date, path);
      return [path, date];
    })
  );
  expected.sort((a, b) => dates.get(a).localeCompare(dates.get(b)));
  assert.deepEqual(paths, expected);
  assert.ok(cards.every((card) => card.querySelector("img")?.alt));
  const recent = expected
    .filter((path) => path.startsWith("/demos/") || path === "/computer-use")
    .sort((a, b) => dates.get(b).localeCompare(dates.get(a)))
    .slice(0, 2);
  assert.deepEqual(
    [...home.querySelectorAll(".gallery .entry")].map((a) =>
      a.getAttribute("href")
    ),
    recent
  );
  assert.ok(home.querySelector('.section-title a[href="/projects"]'));
  assert.ok(home.querySelector('a[href*="venturebeat.com"]'));
  assert.ok(home.querySelector('a[href*="developers.openai.com/cookbook"]'));
});

test("both original domains have local destinations linked from Projects", async () => {
  const projects = (await request("/projects")).html;
  for (const path of ["/which-is-ai", "/makememe-ai"]) {
    assert.ok(urls.includes(base + path));
    assert.ok(projects.includes('href="' + path + '"'));
  }
  const launch = (await request("/makememe-ai")).html;
  for (const href of [
    "https://www.producthunt.com/products/makememe-ai?launch=makememe-ai",
    "https://github.com/joshbickett/makememe_ai",
    "https://www.youtube.com/watch?v=wZ6KCDAcKws",
  ]) {
    assert.ok(launch.includes('href="' + href + '"'));
  }
});

test("Which Is AI has complete, credited rounds, awards one point per guess and resets on a miss", async () => {
  const { window } = new JSDOM((await request("/which-is-ai")).html, {
    url: base + "/which-is-ai",
    runScripts: "outside-only",
  });
  const doc = window.document;
  const deck = JSON.parse(
    doc.querySelector('script[type="application/json"]').textContent
  );
  const ids = new Set();
  const answers = new Set();
  for (const { generated, photos } of deck) {
    assert.ok(generated.length && photos.length >= 5);
    for (const photo of photos) {
      assert.ok(photo.photographer);
      assert.match(photo.source, /^https:\/\/(unsplash\.com|stocksnap\.io)\//);
    }
    for (const image of [...generated, ...photos]) {
      assert.ok(image.alt && !ids.has(image.id));
      ids.add(image.id);
      const file = readFileSync("build/which/" + image.id + ".webp");
      assert.equal(file.toString("ascii", 8, 12), "WEBP");
    }
    generated.forEach(({ id }) => answers.add(id));
  }
  window.eval(read("build/which/game.js"));
  const next = doc.querySelector("[data-next]");
  const theme = () => doc.querySelector("[data-theme]").textContent;
  const first = theme();
  for (const correct of [true, false]) {
    const images = [...doc.querySelectorAll(".which-grid img")];
    assert.equal(new Set(images.map((img) => img.src)).size, 6);
    const isAI = (img) => answers.has(img.src.split("/").pop().split(".")[0]);
    assert.equal(images.filter(isAI).length, 1);
    assert.equal(doc.querySelectorAll(".which-grid button:enabled").length, 0);
    for (const img of images) img.dispatchEvent(new window.Event("load"));
    await new Promise(setImmediate);
    const button = images.find((img) => isAI(img) === correct).parentNode;
    button.click();
    button.click();
    assert.equal(
      doc.querySelector("[data-score]").textContent,
      correct ? "1" : "0"
    );
    assert.equal(doc.querySelector("[data-best]").textContent, "1");
    assert.equal(doc.querySelectorAll(".which-grid a").length, 5);
    assert.ok(isAI(doc.querySelector(".is-ai img")));
    assert.ok(!next.hidden);
    next.click();
    if (correct) assert.notEqual(theme(), first);
  }
  window.close();
});
