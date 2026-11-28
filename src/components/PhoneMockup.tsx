import { VideoPlayer } from './VideoPlayer';

export function PhoneMockup({ src, title, poster }: { src: string; title: string; poster?: string }) {
  return <div className="phone-mockup iphone-mockup">
    <span className="iphone-island" aria-hidden="true"><i /></span>
    <span className="iphone-action" aria-hidden="true" />
    <VideoPlayer src={src} title={title} poster={poster} />
    <span className="phone-home" aria-hidden="true" />
  </div>;
}
