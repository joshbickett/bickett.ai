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
    assert.ok(
      doc.querySelector("main h1") && doc.querySelector('nav a[href="/blog"]')
    );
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
