import React from "react";
import { FaFire, FaTrophy } from "react-icons/fa";
import deck from "./which-is-ai.json";

export function WhichIsAI() {
  return (
    <div className="which-game">
      <div className="which-heading">
        <h1>
          Which Is AI<span>?</span>
        </h1>
        <img src="/which/robot.webp" alt="" width="70" height="70" />
        <div className="which-scores">
          <div>
            <span>
              <FaFire aria-hidden="true" /> Streak
            </span>
            <strong data-score="">0</strong>
          </div>
          <div>
            <span>
              <FaTrophy aria-hidden="true" /> Best
            </span>
            <strong data-best="">0</strong>
          </div>
        </div>
      </div>
      <div className="which-bar">
        <p role="status">Pick the AI-generated image.</p>
        <span data-theme="" />
        <button type="button" hidden data-next="" />
      </div>
      <div className="which-grid" role="group" aria-label="Image choices" />
      <noscript>Enable JavaScript to play Which Is AI?</noscript>
      <script
        type="application/json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(deck).replaceAll("<", "\\u003c"),
        }}
      />
      <div className="which-about">
        <p>
          I made <em>Which Is AI?</em> in November 2022 and released it on
          whichisai.com. Each round pairs five real photos with one AI image. A
          wrong guess ends your streak.
        </p>
        <p>
          This edition uses photos from Unsplash and StockSnap alongside new
          images generated with OpenAI. Photo credits appear after you pick.
        </p>
        <div>
          <a href="https://github.com/joshbickett/whichisai">Original code ↗</a>
          <a href="https://www.20minutos.es/tecnologia/aplicaciones/este-juego-te-reta-a-adivinar-que-imagen-es-la-que-ha-sido-generada-por-inteligencia-artificial-5083877/">
            2022 coverage in 20 Minutos ↗
          </a>
        </div>
      </div>
    </div>
  );
}
