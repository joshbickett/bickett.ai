import React from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import {
  readFileSync,
  writeFileSync,
  copyFileSync,
  mkdirSync,
  existsSync,
} from "node:fs";
import {
  origin,
  author,
  bio,
  person,
  documents,
  cookbook,
} from "./content.mjs";
import {
  Layout,
  Home,
  Article,
  Projects,
  Writing,
  Demos,
  MakeMeme,
} from "./pages.jsx";
import { WhichIsAI } from "./which-is-ai.jsx";

const posts = documents("public/blog", "/blog");
const demos = documents("experiments", "/demos");
const pages = [];
const write = (name, body) => writeFileSync("build/" + name, body);
const app = readFileSync("build/index.html", "utf8");
for (const [path, title] of Object.entries({
  reading: "Reading",
  todos: "Public TODOs",
  domains: "Domains",
})) {
  write(
    path + ".html",
    app.replace(
      "<title>Josh Bickett</title>",
      "<title>" + title + " | Josh Bickett</title>"
    )
  );
}
copyFileSync("src/assets/me.jpeg", "build/portrait.jpeg");
for (const name of ["newsreader", "dm-sans"]) {
  const path = "node_modules/@fontsource-variable/" + name + "/";
  copyFileSync(
    path + "files/" + name + "-latin-wght-normal.woff2",
    "build/" + name + ".woff2"
  );
  copyFileSync(path + "LICENSE", "build/" + name + "-LICENSE.txt");
}
function publish(
  route,
  title,
  description,
  body,
  active = route,
  extra = {},
  image = "/me.png",
  resources = null
) {
  const url = origin + route;
  const fullTitle = title + " | " + author;
  const graph = [
    person,
    {
      "@type": "WebSite",
      "@id": origin + "/#site",
      name: author,
      url: origin + "/",
      author: { "@id": person["@id"] },
    },
    {
      "@type": "WebPage",
      name: title,
      description,
      url,
      isPartOf: { "@id": origin + "/#site" },
      ...extra,
    },
  ];
  const markup = render(
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>{fullTitle}</title>
        <meta name="description" content={description} />
        <meta name="author" content={author} />
        <link rel="canonical" href={url} />
        <link rel="icon" href="/mark.svg" />
        <link
          rel="alternate"
          type="application/rss+xml"
          title="Josh Bickett’s blog"
          href="/rss.xml"
        />
        <link rel="stylesheet" href="/site.css" />
        {resources}
        <meta property="og:title" content={fullTitle} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={origin + image} />
        <meta property="og:url" content={url} />
        <meta
          property="og:type"
          content={
            active === "/blog" && route !== active ? "article" : "website"
          }
        />
        <meta
          name="twitter:card"
          content={image === "/me.png" ? "summary" : "summary_large_image"}
        />
        <meta name="twitter:creator" content="@josh_bickett" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": graph,
            }).replaceAll("<", "\\u003c"),
          }}
        />
        <script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-5L447C03NE"
        />
        <script
          dangerouslySetInnerHTML={{
            __html:
              'window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","G-5L447C03NE");',
          }}
        />
      </head>
      <body>
        <Layout active={active}>{body}</Layout>
      </body>
    </html>
  );
  const target = "build" + (route === "/" ? "/index" : route) + ".html";
  mkdirSync(target.slice(0, target.lastIndexOf("/")), { recursive: true });
  writeFileSync(target, "<!doctype html>" + markup);
  pages.push(url);
}
publish(
  "/",
  "AI experiments and writing",
  bio,
  <Home posts={posts} demos={demos} />,
  "/",
  { "@type": "ProfilePage", mainEntity: { "@id": person["@id"] } }
);
publish(
  "/projects",
  "Projects",
  "Open-source projects, companies and published work by Josh Bickett.",
  <Projects />
);
publish(
  "/blog",
  "Blog",
  "Essays on AI, startups, model evaluation and computer use by Josh Bickett.",
  <>
    <div className="index">
      <h1>Blog</h1>
      <a href="/rss.xml">Subscribe via RSS ↗</a>
    </div>
    <Writing posts={posts} />
  </>,
  "/blog",
  { "@type": "Blog", author: { "@id": person["@id"] } }
);
publish(
  "/experiments",
  "Experiments",
  "Games, recordings and notes from Josh Bickett’s experiments with AI.",
  <>
    <h1>Experiments</h1>
    <Demos
      demos={[
        ...demos,
        {
          route: "/which-is-ai",
          title: "Which Is AI?",
          description: "Five photos and one AI image. Can you spot it?",
          image: "/which/cover.jpg",
          alt: "A round of the Which Is AI? image guessing game",
        },
        {
          route: "/makememe-ai",
          title: "makememe.ai",
          description: "Turning a sentence into a meme with AI in 2021.",
          image: "/demos/makememe.jpg",
          alt: "An example from the original makememe.ai demo",
        },
      ]}
    />
  </>
);
publish(
  "/which-is-ai",
  "Which Is AI? — AI Image Guessing Game",
  "Play Josh Bickett’s 2022 game Which Is AI? Spot the AI-generated image among five real photographs and see how long you can keep your streak going.",
  <WhichIsAI />,
  "/experiments",
  {
    mainEntity: {
      "@type": "Game",
      name: "Which Is AI?",
      url: origin + "/which-is-ai",
      image: origin + "/which/cover.jpg",
      creator: { "@id": person["@id"] },
      dateCreated: "2022-11",
    },
  },
  "/which/cover.jpg",
  <>
    <link rel="stylesheet" href="/which/game.css" />
    <script defer src="/which/game.js" />
  </>
);
publish(
  "/makememe-ai",
  "makememe.ai — AI Meme Generator",
  "Josh Bickett’s 2021 AI meme generator turned a sentence into a meme. See the original demo, Product Hunt launch and Python source code.",
  <MakeMeme />,
  "/experiments",
  {
    mainEntity: {
      "@type": "SoftwareSourceCode",
      name: "makememe.ai",
      programmingLanguage: "Python",
      creator: { "@id": person["@id"] },
      codeRepository: "https://github.com/joshbickett/makememe_ai",
      sameAs: "https://www.producthunt.com/products/makememe-ai",
    },
  },
  "/demos/makememe.jpg"
);
for (const post of posts) {
  const byline = [{ "@id": person["@id"] }];
  if (post.route === cookbook)
    byline.push(
      ...["Shyamal Anadkat", "Lucie Lozinski"].map((name) => ({
        "@type": "Person",
        name,
      }))
    );
  publish(
    post.route,
    post.title,
    post.description,
    <Article item={post} />,
    "/blog",
    {
      "@type": "BlogPosting",
      headline: post.title,
      author: byline,
      datePublished: post.date,
      mainEntityOfPage: origin + post.route,
    }
  );
}
for (const [i, d] of demos.entries()) {
  if (
    !d.alt ||
    !d.source?.startsWith("https://") ||
    !d.image?.startsWith("/demos/") ||
    !existsSync("public" + d.image) ||
    !(
      (d.video?.startsWith("https://") && Number(d.duration) > 0) ||
      d.animation?.startsWith("https://")
    )
  )
    throw new Error("Missing demo media or source for " + d.route);
  if (d.video) {
    const published = new Date(d.uploadDate);
    if (
      !Number.isFinite(published.getTime()) ||
      published.toISOString().slice(0, 19) + "Z" !== d.uploadDate
    )
      throw new Error(
        "Expected video uploadDate in UTC (YYYY-MM-DDTHH:mm:ssZ) for " + d.route
      );
  }
  const media = d.video
    ? {
        mainEntity: {
          "@type": "VideoObject",
          name: d.title,
          description: d.description,
          thumbnailUrl: origin + d.image,
          uploadDate: d.uploadDate,
          duration: "PT" + d.duration + "S",
          contentUrl: d.video,
          creator: { "@id": person["@id"] },
        },
      }
    : {};
  publish(
    d.route,
    d.title,
    d.description,
    <Article item={d} experiment next={demos[(i + 1) % demos.length]} />,
    "/experiments",
    media,
    d.image
  );
}
const xml = (text) =>
  text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const declaration = '<?xml version="1.0" encoding="UTF-8"?>\n';
write(
  "sitemap.xml",
  declaration +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    pages.map((url) => "<url><loc>" + xml(url) + "</loc></url>").join("\n") +
    "\n</urlset>"
);
write(
  "rss.xml",
  declaration +
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>' +
    "<title>Josh Bickett’s blog</title><link>" +
    origin +
    "/blog</link><description>Writing by Josh Bickett</description>" +
    '<atom:link href="' +
    origin +
    '/rss.xml" rel="self" type="application/rss+xml"/>' +
    posts
      .map((p) => {
        const link = xml(origin + p.route);
        return (
          "<item><title>" +
          xml(p.title) +
          "</title><link>" +
          link +
          "</link><guid>" +
          link +
          "</guid><pubDate>" +
          new Date(p.date).toUTCString() +
          "</pubDate><description>" +
          xml(p.description) +
          "</description></item>"
        );
      })
      .join("\n") +
    "</channel></rss>"
);
console.log(
  "Published " +
    pages.length +
    " static pages locally including " +
    posts.length +
    " posts."
);
