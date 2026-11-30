import { useInlineVideo } from '../hooks/useInlineVideo'
import { PauseIcon, PlayIcon } from './Icons'
import Picture from './Picture'
import './MediaCard.css'

/**
 * Poster image + inline video. Mouse users get hover-to-play; touch and
 * keyboard users tap/press the full-card button. One video plays at a time.
 */
export default function MediaCard({ video, image, alt, label, sizes, eager = false, className = '', focusable = true, children }) {
  const { videoRef, playing, play, pause, toggle } = useInlineVideo(video)
  const onEnter = (e) => e.pointerType === 'mouse' && play()
  const onLeave = (e) => e.pointerType === 'mouse' && pause()

  return (
    <div
      className={`media-card ${playing ? 'is-playing' : ''} ${className}`}
      onPointerEnter={onEnter}
      onPointerLeave={onLeave}
    >
      <Picture className="media-card__poster" name={image} alt={alt} sizes={sizes} eager={eager} />
      {video && <video ref={videoRef} className="media-card__video" muted loop playsInline preload="none" aria-hidden="true" />}
      <div className="media-card__overlay" aria-hidden="true" />
      {video && (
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
      )}
      {children}
    </div>
  )
}
