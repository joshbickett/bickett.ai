import { readFileSync, readdirSync } from "node:fs";
import { parseFrontmatter } from "../src/utils/markdown.js";

export const origin = "https://www.joshbickett.com";
export const author = "Josh Bickett";
export const bio =
  "Josh Bickett, CEO of OthersideAI, created Self-Operating Computer, the first open-source computer-use agent, in 2023. He writes about AI experiments.";
export const social = {
  X: "https://x.com/josh_bickett",
  GitHub: "https://github.com/joshbickett",
  LinkedIn: "https://www.linkedin.com/in/josh-bickett-4219b166/",
  YouTube: "https://www.youtube.com/@joshbickett",
  Substack: "https://silence.substack.com/",
};
export const retrospective = "/blog/self-operating-computer-framework";
export const cookbook = "/blog/selecting_a_model_based_on_stripe_conversion";
export const person = {
  "@type": "Person",
  "@id": origin + "/#josh",
  name: author,
  url: origin + "/",
  image: origin + "/me.png",
  jobTitle: "CEO",
  worksFor: {
    "@type": "Organization",
    name: "OthersideAI",
    url: "https://www.hyperwriteai.com/",
  },
  description: bio,
  sameAs: Object.values(social),
};

export function documents(folder, prefix) {
  return readdirSync(folder)
    .filter((file) => file.endsWith(".md"))
    .map((file) => {
      const slug = file.slice(0, -3);
      const { data, content } = parseFrontmatter(
        readFileSync(folder + "/" + file, "utf8").replaceAll("\r\n", "\n")
      );
      if (
        !/^[a-z0-9_-]+$/.test(slug) ||
        !data.title ||
        !/^\d{4}-\d\d-\d\d$/.test(data.date) ||
        !Number.isFinite(Date.parse(data.date)) ||
        new Date(data.date).toISOString().slice(0, 10) !== data.date ||
        !content.trim()
      )
        throw new Error(
          "Expected a slug, title, date (YYYY-MM-DD) and body in " + file
        );
      const route =
        prefix === "/demos" && slug === "computer-use"
          ? "/computer-use"
          : prefix + "/" + slug;
      const excerpt =
        content
          .split(/\n\s*\n/)
          .map((line) => line.trim())
          .find((line) => line.length > 45 && !/^[_#*]/.test(line)) || content;
      const description =
        data.description ||
        excerpt
          .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
          .replace(/[*_`]/g, "")
          .trim()
          .replace(/\s+/g, " ")
          .replace(/^(.{1,155})\s.+$/, "$1…");
      return { ...data, description, route, content, slug };
    })
    .sort(
      (a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug)
    );
}
