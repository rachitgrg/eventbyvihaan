import { useInlineVideo } from '../hooks/useInlineVideo'
import { PauseIcon, PlayIcon } from './Icons'
import './MediaCard.css'

/**
 * Poster image + inline video. Mouse users get hover-to-play; touch and
 * keyboard users tap/press the full-card button. One video plays at a time.
 */
export default function MediaCard({ video, poster, alt, label, className = '', focusable = true, children }) {
  const { videoRef, playing, play, pause, toggle } = useInlineVideo(encodeURI(video))
  const onEnter = (e) => e.pointerType === 'mouse' && play()
  const onLeave = (e) => e.pointerType === 'mouse' && pause()

  return (
    <div
      className={`media-card ${playing ? 'is-playing' : ''} ${className}`}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
    >
      <img className="media-card__poster" src={encodeURI(poster)} alt={alt} loading="lazy" decoding="async" />
      <video ref={videoRef} className="media-card__video" muted loop playsInline preload="none" aria-hidden="true" />
      <div className="media-card__overlay" aria-hidden="true" />
      <button
        type="button"
        className="media-card__button"
        onClick={toggle}
        aria-pressed={playing}
        aria-label={`Play ${label} video`}
        tabIndex={focusable ? undefined : -1}
      >
        <span className="media-card__icon">{playing ? <PauseIcon /> : <PlayIcon />}</span>
      </button>
      {children}
    </div>
  )
}
