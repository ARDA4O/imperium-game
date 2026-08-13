import { useEffect, useState } from 'react';
import { ImageOff } from 'lucide-react';

interface Props {
  src: string;
  alt: string;
  caption?: string;
  eager?: boolean;
}

// 16:9 frame. Fades the image in on load; on error keeps the layout intact and
// shows an accessible fallback with the alt text so nothing collapses.
export function MediaFrame({ src, alt, caption, eager }: Props) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  // Reset when the source changes (scenario switch).
  useEffect(() => {
    setLoaded(false);
    setFailed(false);
  }, [src]);

  return (
    <figure className="media" style={{ margin: 0 }}>
      {!failed && (
        <img
          src={src}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className={loaded ? 'loaded' : ''}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      )}
      {failed && (
        <div className="media__fallback" role="img" aria-label={alt}>
          <ImageOff size={22} aria-hidden="true" />
          <span>{alt}</span>
        </div>
      )}
      {caption && <figcaption className="media__caption">{caption}</figcaption>}
    </figure>
  );
}
