---
title: "Self-Operating Computer"
date: "2023-11-27"
uploadDate: "2023-11-27T14:17:09Z"
description: "An open-source framework that lets a vision model operate a computer with a mouse and keyboard."
image: "/demos/soc.jpg"
alt: "GPT-4 Vision writing a poem about open source in Google Docs"
source: "https://github.com/OthersideAI/self-operating-computer"
video: "https://cdn.prod.website-files.com/63fcd79d410b22ddf397e1b8/656f1b4c1cbd11f176013f31_285079251-9e8abc96-c76a-46fb-9b13-03678b3c67e0-transcode.mp4"
duration: "99.767"
---
In the [original demo](https://www.hyperwriteai.com/self-operating-computer), GPT-4 Vision opens Google Docs and types an ode to open source. It sees a screenshot, picks a mouse or keyboard action, then sees a new screenshot.

## How it started

On November 3, 2023, I started working on a framework for controlling a computer through its screen. My first attempts with LLaVA struggled to click in the right place. On November 6, I tried GPT-4 Vision and watched it move the pointer, click into a note and type a poem.

One of the hardest problems was translating what the model saw into pixel coordinates. Matt Shumer suggested putting a grid over the screenshot. The model could estimate a location as a percentage of the screen, which the framework converted to pixels.

## Opening up the project

I [shared an early demo](https://x.com/josh_bickett/status/1721975391047589934), then spent the next few weeks testing tasks and fixing bugs. On November 27, we [released the framework](https://x.com/josh_bickett/status/1729163560713060546) at OthersideAI. The next day, [VentureBeat interviewed Matt and me](https://venturebeat.com/ai/the-self-operating-computer-emerges).

The [GitHub history](https://github.com/OthersideAI/self-operating-computer#origins) preserves the early commits. A year later, [I wrote about the original prompt, the first working prototype and the contributors who took it further](/blog/self-operating-computer-framework).
