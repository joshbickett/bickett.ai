// Which Is AI? by Josh Bickett. The original game used two remote image APIs.
// Use a local deck so a round never depends on a third party or a secret.
function startWhichIsAI(game, imageUrl = (id) => "/which/" + id + ".webp") {
  const deck = JSON.parse(
    game.querySelector('script[type="application/json"]').textContent
  );
  const grid = game.querySelector(".which-grid");
  const theme = game.querySelector("[data-theme]");
  const status = game.querySelector('[role="status"]');
  const score = game.querySelector("[data-score]");
  const best = game.querySelector("[data-best]");
  const next = game.querySelector("[data-next]");
  const key = "which-is-ai-best";
  let remaining = [];
  let last;
  let streak = 0;
  let ready = false;
  try {
    best.textContent = Number(localStorage.getItem(key)) || 0;
  } catch {
    /* Storage is optional in private browsing. */
  }

  function shuffled(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; --i) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function guess(round, index) {
    if (!ready) return;
    ready = false;
    const answer = round.findIndex((image) => image.generated);
    const correct = index === answer;
    streak = correct ? streak + 1 : 0;
    score.textContent = streak;
    if (streak > Number(best.textContent)) {
      best.textContent = streak;
      try {
        localStorage.setItem(key, String(streak));
      } catch {
        /* The score still works for this session. */
      }
    }
    status.textContent = correct
      ? "Correct! #" + (answer + 1) + " is AI."
      : "That’s a photo. #" + (answer + 1) + " is AI.";
    next.textContent = correct ? "Next round →" : "Play again →";
    next.hidden = false;
    theme.hidden = true;
    round.forEach((image, i) => {
      const tile = grid.children[i];
      const button = tile.querySelector("button");
      button.disabled = true;
      const badge = tile.querySelector("span");
      if (image.generated) {
        tile.classList.add("is-ai");
        badge.textContent = i + 1 + " · AI";
      } else {
        if (i === index) {
          tile.classList.add("is-wrong");
          badge.textContent = "Your pick";
        }
        const credit = document.createElement("a");
        credit.href = image.source;
        credit.textContent = image.photographer + " ↗";
        credit.target = "_blank";
        credit.rel = "noopener noreferrer";
        credit.title = "Photo by " + image.photographer;
        tile.append(credit);
      }
    });
    next.focus({ preventScroll: true });
  }

  async function play() {
    const moveFocus = !next.hidden;
    next.hidden = true;
    ready = false;
    theme.hidden = false;
    grid.setAttribute("aria-busy", "true");
    grid.replaceChildren();
    if (!remaining.length) {
      remaining = shuffled(deck);
      // Never repeat the same theme across consecutive shuffled decks.
      if (remaining.at(-1) === last) remaining.unshift(remaining.pop());
    }
    const topic = remaining.pop();
    last = topic;
    if (!topic.unseen?.length) topic.unseen = shuffled(topic.generated);
    const round = shuffled([
      ...shuffled(topic.photos).slice(0, 5),
      { ...topic.unseen.pop(), generated: true },
    ]);
    theme.textContent = topic.theme;
    status.textContent = "Loading images…";
    const loads = round.map((image, i) => {
      const tile = document.createElement("div");
      const button = document.createElement("button");
      button.type = "button";
      button.disabled = true;
      button.setAttribute(
        "aria-label",
        "Image " + (i + 1) + " of 6. " + image.alt
      );
      button.onclick = () => guess(round, i);
      const img = new Image();
      img.alt = image.alt;
      const loaded = new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });
      img.src = imageUrl(image.id);
      const badge = document.createElement("span");
      badge.textContent = i + 1;
      button.append(img, badge);
      tile.append(button);
      grid.append(tile);
      return loaded;
    });
    try {
      await Promise.all(loads);
      status.textContent = "Pick the AI-generated image.";
      ready = true;
      grid.querySelectorAll("button").forEach((button) => {
        button.disabled = false;
      });
      if (moveFocus)
        grid.querySelector("button").focus({ preventScroll: true });
    } catch {
      status.textContent = "Couldn't load this round.";
      theme.hidden = true;
      next.textContent = "Try again";
      next.hidden = false;
      next.focus({ preventScroll: true });
    } finally {
      grid.removeAttribute("aria-busy");
    }
  }

  function shortcut(event) {
    if (event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    if (ready && /^[1-6]$/.test(event.key)) {
      grid.children[event.key - 1].querySelector("button").click();
    }
  }
  next.onclick = play;
  document.addEventListener("keydown", shortcut);
  play();
  return () => document.removeEventListener("keydown", shortcut);
}

const whichGame = document.querySelector(".which-game");
if (whichGame) startWhichIsAI(whichGame);
