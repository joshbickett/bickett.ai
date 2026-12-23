import React from "react";
import Markdown from "react-markdown";
import gfm from "remark-gfm";
import { FaGithub, FaYoutube, FaLinkedin } from "react-icons/fa";
import { SiSubstack, SiX } from "react-icons/si";
import { author, social, retrospective, cookbook } from "./content.mjs";

const icons = {
  X: SiX,
  GitHub: FaGithub,
  LinkedIn: FaLinkedin,
  YouTube: FaYoutube,
  Substack: SiSubstack,
};
const nav = {
  "/": "Home",
  "/experiments": "Experiments",
  "/blog": "Blog",
  "/projects": "Projects",
};
const stamp = (date) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
const clock = (s) =>
  Math.floor(Math.round(s) / 60) +
  ":" +
  String(Math.round(s) % 60).padStart(2, "0");

export function Layout({ active, children }) {
  return (
    <div className="site">
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header>
        <a className="brand" href="/" aria-label="Josh Bickett home">
          <img src="/mark.svg" width="25" height="25" alt="" />
          <span>Josh Bickett</span>
        </a>
        <nav>
          {Object.entries(nav).map(([link, title]) => (
            <a
              key={link}
              href={link}
              aria-current={active === link ? "page" : undefined}
            >
              {title}
            </a>
          ))}
        </nav>
      </header>
      <main id="main">{children}</main>
      <footer id="contact">
        <div>
          <strong>{author}</strong>
          <br />
          <a href={social.X}>Message me on X ↗</a>
        </div>
        <div>
          <a href="/blog">Blog</a>
          <a href="/rss.xml">RSS</a>
          <a href={social.GitHub}>GitHub ↗</a>
        </div>
      </footer>
    </div>
  );
}
function Section({ id, title, to, more, children }) {
  return (
    <section id={id}>
      <div className="section-title">
        <h2>{title}</h2>
        {to && (
          <a href={to}>
            {more} <span aria-hidden="true">→</span>
          </a>
        )}
      </div>
      {children}
    </section>
  );
}
export function Writing({ posts }) {
  return (
    <ul className="posts">
      {posts.map((post) => (
        <li key={post.route}>
          <a href={post.route}>
            <time dateTime={post.date}>{stamp(post.date)}</time>
            <span>{post.title}</span>
            <span aria-hidden="true">→</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
export function Demos({ demos }) {
  return (
    <div className="gallery">
      {demos.map((d) => (
        <a key={d.route} href={d.route} className="entry">
          <div className="cover">
            <img className={d.slug} src={d.image} alt={d.alt} />
            {d.video && (
              <span className="play">
                <svg
                  width="10"
                  height="11"
                  viewBox="0 0 10 11"
                  aria-hidden="true"
                >
                  <path fill="currentColor" d="M1 0L10 5.5 1 11Z" />
                </svg>
                {clock(d.duration)}
              </span>
            )}
          </div>
          <h3>{d.title}</h3>
          <p>{d.description}</p>
        </a>
      ))}
    </div>
  );
}
function Work() {
  return (
    <ul className="rows">
      {[
        [
          "HyperWrite",
          "Writing and research with AI",
          "https://www.hyperwriteai.com/",
        ],
        [
          "Autocomplete.dev",
          "Text suggestions for apps and websites",
          "https://autocomplete.dev/",
        ],
        [
          "Unhobble",
          "Sponsored messages for coding agents",
          "https://unhobble.com/",
        ],
      ].map(([name, desc, url]) => (
        <li key={url}>
          <a href={url}>
            <b>{name}</b>
            <span>{desc}</span>
            <span aria-hidden="true">↗</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
function Press() {
  return (
    <ul className="rows">
      <li>
        <a href="https://venturebeat.com/ai/the-self-operating-computer-emerges">
          <b>VentureBeat</b>
          <span>The self-operating computer emerges</span>
          <span aria-hidden="true">↗</span>
        </a>
      </li>
      <li>
        <a href="https://developers.openai.com/cookbook/examples/stripe_model_eval/selecting_a_model_based_on_stripe_conversion">
          <b>OpenAI Cookbook</b>
          <span>Selecting a model based on Stripe conversion</span>
          <span aria-hidden="true">↗</span>
        </a>
      </li>
    </ul>
  );
}
export function Home({ demos, posts }) {
  return (
    <>
      <div className="intro">
        <div>
          <h1>
            Josh Bickett<span>.</span>
          </h1>
          <p>
            I’m the CEO of{" "}
            <a href="https://www.hyperwriteai.com/">OthersideAI</a>, the company
            behind HyperWrite. I created the{" "}
            <a href="/computer-use">first open-source computer-use agent</a> in
            2023. I write about my experiments with AI agents.
          </p>
          <div className="social">
            {Object.entries(social).map(([name, url]) => {
              const Icon = icons[name];
              return (
                <a href={url} key={name} aria-label={name}>
                  <Icon aria-hidden="true" />
                  {name !== "X" && <span>{name}</span>}
                </a>
              );
            })}
          </div>
        </div>
        <img
          className="portrait"
          width="128"
          height="128"
          src="/portrait.jpeg"
          alt="Josh Bickett"
        />
      </div>
      <div className="latest">
        <span>Latest post</span>
        <a href={posts[0].route}>{posts[0].title} →</a>
      </div>
      <Section title="Experiments" to="/experiments" more="View all">
        <Demos demos={demos.slice(0, 2)} />
      </Section>
      <Section id="blog" title="Blog" to="/blog" more="All posts">
        <Writing posts={posts.slice(0, 5)} />
      </Section>
      <Section title="What I’m building" to="/projects" more="Projects">
        <Work />
      </Section>
      <Section title="Press & contributions">
        <Press />
      </Section>
    </>
  );
}
export function Projects() {
  return (
    <>
      <h1>Projects</h1>
      <Section title="Products">
        <Work />
      </Section>
      <Section title="Research & open source">
        <ul className="rows">
          {[
            [
              "/computer-use",
              "Self-Operating Computer",
              "The original demo and project history",
            ],
            [
              "/demos/generative-computer",
              "Generative Computer",
              "Interfaces generated on demand",
            ],
            [
              "/demos/multimodal-gamer",
              "Multimodal Gamer",
              "Playing games by looking at the screen",
            ],
            [
              "/which-is-ai",
              "Which Is AI?",
              "Play the 2022 image guessing game",
            ],
            [
              "/makememe-ai",
              "makememe.ai",
              "Making memes from a sentence in 2021",
            ],
            [
              cookbook,
              "Model evaluation",
              "Choosing a model using paid conversions",
            ],
          ].map(([url, name, desc]) => (
            <li key={url}>
              <a href={url}>
                <b>{name}</b>
                <span>{desc}</span>
                <span>→</span>
              </a>
            </li>
          ))}
        </ul>
      </Section>
      <Section title="Press & contributions">
        <Press />
      </Section>
    </>
  );
}
export function Article({ item, experiment = false, next }) {
  const { date, title, content, image, video, animation, alt, source, route } =
    item;
  const back = experiment ? "/experiments" : "/blog";
  return (
    <article>
      <a className="back" href={back}>
        ← {experiment ? "All experiments" : "Back to blog"}
      </a>
      <h1>{title}</h1>
      <div className="by">
        <a href="/">{author}</a> · <time dateTime={date}>{stamp(date)}</time>
        {experiment && (
          <>
            {" "}
            ·{" "}
            <a href={source}>
              {source.includes("github.com") ? "GitHub" : "Original post"} ↗
            </a>
          </>
        )}
      </div>
      {video && (
        <video
          preload="none"
          controls
          playsInline
          poster={image}
          aria-label={alt}
          src={video}
        />
      )}
      {animation && (
        <details>
          <summary>Watch the animated demo</summary>
          <img loading="lazy" src={animation} alt={alt} />
        </details>
      )}
      <div className="prose">
        <Markdown remarkPlugins={[gfm]}>{content}</Markdown>
      </div>
      {route === retrospective && (
        <p className="related">
          <a href="/computer-use">
            Watch the original Self-Operating Computer demo →
          </a>
        </p>
      )}
      {next && (
        <p className="related">
          <a href={next.route}>Next experiment · {next.title} →</a>
        </p>
      )}
      <a className="back" href={back}>
        ← {experiment ? "All experiments" : "Back to blog"}
      </a>
    </article>
  );
}

export function MakeMeme() {
  return (
    <article>
      <a className="back" href="/experiments">
        ← All experiments
      </a>
      <h1>makememe.ai</h1>
      <div className="by">
        <a href="/">{author}</a> ·{" "}
        <time dateTime="2021-12-29">Dec 29, 2021</time> ·{" "}
        <a href="https://www.producthunt.com/products/makememe-ai?launch=makememe-ai">
          #1 Product of the Day on Product Hunt ↗
        </a>
      </div>
      <div className="prose">
        <p>
          A friend asked if I could teach AI to make memes. I built makememe.ai
          so you could describe a joke in a sentence and get a finished meme a
          few seconds later.
        </p>
        <a
          className="cover"
          style={{ display: "block", aspectRatio: "16/9" }}
          href="https://www.youtube.com/watch?v=wZ6KCDAcKws"
        >
          <img
            src="/demos/makememe.jpg"
            alt="An example from makememe.ai comparing making memes alone and making them with AI"
          />
          <span className="play">▶ Watch the original demo ↗</span>
        </a>
        <p>
          The model first matched your description to a meme template, then
          split the joke into captions. Python placed the text on the image. By
          the third day, people had made over 15,000 memes.
        </p>
        <p>
          I{" "}
          <a href="https://joshbickett.medium.com/making-memes-with-ai-db3332fc00ac">
            wrote about the launch
          </a>
          , put the{" "}
          <a href="https://github.com/joshbickett/makememe_ai">
            code on GitHub
          </a>{" "}
          and published a{" "}
          <a href="https://medium.com/data-science/how-to-make-memes-with-ai-in-python-986944bce5b4">
            Python walkthrough
          </a>
          .
        </p>
      </div>
      <a className="back" href="/experiments">
        ← All experiments
      </a>
    </article>
  );
}
