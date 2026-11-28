import { MediaPreview } from './MediaPreview';

export function VideoPlayer({ src, title, poster }: { src: string; title: string; poster?: string }) {
  return <div className="video-frame">
    <MediaPreview className="video-poster" label={`Reproduzir ${title}`} title={title}
      media={<video src={src} poster={poster} controls autoPlay playsInline preload="metadata" aria-label={title} />}>
      {poster && <img src={poster} alt="" loading="lazy" />}
      <span className="video-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor"><path d="M8 5v14l11-7z" /></svg></span>
    </MediaPreview>
  </div>;
}
