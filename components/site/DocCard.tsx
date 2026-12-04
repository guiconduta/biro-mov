"use client";

import Image from "next/image";
import { useState, type SyntheticEvent } from "react";
import type { Work } from "@/content/home.config";
import { IconPlay } from "@/components/icons";

export type DocLabels = { play: string; category: string; year: string; role: string };

/** Só um documentário tocando por vez: ao dar play num, os outros vídeos da página pausam. */
function pauseOthers(e: SyntheticEvent<HTMLVideoElement>) {
  document.querySelectorAll("video").forEach((v) => v !== e.currentTarget && v.pause());
}

/**
 * Um quadro da grade de documentários: capa com o play do site (o mesmo do showreel). O clique
 * troca a capa pelo vídeo, que toca ali mesmo — arquivo do próprio site, sem YouTube.
 */
export function DocCard({ work, index, labels }: { work: Work; index: number; labels: DocLabels }) {
  const [playing, setPlaying] = useState(false);
  const n = String(index + 1).padStart(2, "0");

  return (
    <article className="doc">
      <div className="doc__frame">
        {playing && work.videoUrl ? (
          <video
            className="doc__video"
            src={work.videoUrl}
            poster={work.poster}
            controls
            autoPlay
            playsInline
            preload="auto"
            onPlay={pauseOthers}
          />
        ) : (
          <button type="button" className="doc__cover" onClick={() => setPlaying(true)} aria-label={`${labels.play}: ${work.title}`}>
            <Image src={work.poster} alt="" fill sizes="(min-width: 900px) 46vw, 100vw" className="doc__img" />
            <span className="doc__shade" aria-hidden />
            <span className="doc__n" aria-hidden>{n}</span>
            <span className="doc__play" aria-hidden>
              <IconPlay size={22} />
            </span>
          </button>
        )}
      </div>

      <div className="doc__meta">
        <h3 className="doc__title">{work.title}</h3>
        {work.description && <p className="doc__desc">{work.description}</p>}
        <dl className="doc__row">
          <div>
            <dt>{labels.category}</dt>
            <dd>{work.category}</dd>
          </div>
          <div>
            <dt>{labels.year}</dt>
            <dd>{work.year}</dd>
          </div>
          <div>
            <dt>{labels.role}</dt>
            <dd>{work.roles.join(" · ")}</dd>
          </div>
        </dl>
      </div>
    </article>
  );
}
