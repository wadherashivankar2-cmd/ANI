import { useState, useEffect, useRef } from 'react';

/**
 * VideoPlayer Component
 *
 * Displays a YouTube video player with fallback options:
 * 1. embed_url (preferred)
 * 2. youtube_id (construct embed URL)
 * 3. trailer_url (extract ID and construct embed URL)
 */
export default function VideoPlayer({ embed_url, youtube_id, trailer_url, title, autoplay = false }) {
  const [error, setError] = useState(false);
  const [embeddingDisabled, setEmbeddingDisabled] = useState(false);
  const iframeRef = useRef(null);

  // Determine which video URL to use for embed
  const getVideoUrl = () => {
    let videoId = null;

    // Priority 1: Extract ID from embed_url
    if (embed_url) {
      const match = embed_url.match(/embed\/([^/?]+)/);
      if (match && match[1]) {
        videoId = match[1];
      }
    }

    // Priority 2: Use youtube_id directly
    if (!videoId && youtube_id) {
      videoId = youtube_id;
    }

    // Priority 3: Extract ID from trailer_url
    if (!videoId && trailer_url) {
      const match = trailer_url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
      if (match && match[1]) {
        videoId = match[1];
      }
    }

    if (!videoId) return null;

    // Construct embed URL with autoplay and other parameters
    const params = new URLSearchParams({
      autoplay: autoplay ? '1' : '0',
      rel: '0',
      modestbranding: '1',
      playsinline: '1'
    });
    return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
  };

  // Get the YouTube watch URL for the "Watch on YouTube" button
  const getWatchUrl = () => {
    // Priority 1: Use trailer_url directly if it's a watch URL
    if (trailer_url && trailer_url.includes('youtube.com/watch')) {
      return trailer_url;
    }

    // Priority 2: Construct watch URL from youtube_id
    if (youtube_id) {
      return `https://www.youtube.com/watch?v=${youtube_id}`;
    }

    // Priority 3: Extract ID from trailer_url and construct watch URL
    if (trailer_url) {
      const match = trailer_url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
      if (match && match[1]) {
        return `https://www.youtube.com/watch?v=${match[1]}`;
      }
    }

    return null;
  };

  const videoUrl = getVideoUrl();
  const watchUrl = getWatchUrl();

  const handleError = () => {
    setError(true);
  };

  // Detect if embedding is disabled by monitoring iframe
  useEffect(() => {
    if (!iframeRef.current) return;

    const iframe = iframeRef.current;
    let loadTimeout;

    const handleLoad = () => {
      // Try to detect if YouTube shows embedding disabled message
      try {
        // YouTube shows embedding disabled in the title
        if (iframe.contentDocument) {
          const title = iframe.contentDocument.title;
          if (title.includes('not available') || title.includes('embedding disabled')) {
            setEmbeddingDisabled(true);
            setError(true);
          }
        }
      } catch (e) {
        // Cross-origin restriction, can't access iframe content
        // This is normal, we'll rely on timeout detection
      }

      // Clear timeout if load succeeds
      if (loadTimeout) {
        clearTimeout(loadTimeout);
      }
    };

    // Set a timeout to detect if video fails to load (embedding disabled)
    loadTimeout = setTimeout(() => {
      // If iframe doesn't load properly within 5 seconds, assume embedding disabled
      setEmbeddingDisabled(true);
      setError(true);
    }, 5000);

    iframe.addEventListener('load', handleLoad);
    return () => {
      iframe.removeEventListener('load', handleLoad);
      if (loadTimeout) clearTimeout(loadTimeout);
    };
  }, [videoUrl]);

  if (!videoUrl && !watchUrl) {
    return null;
  }

  if (error || !videoUrl) {
    return (
      <div className="rounded-xl overflow-hidden" style={{
        background: 'rgba(255,255,255,0.03)',
        border: '1px solid rgba(255,255,255,0.08)',
        aspectRatio: '16/9',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column',
        gap: '1rem'
      }}>
        <div className="text-center">
          <div className="text-4xl mb-2">🎬</div>
          <p className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>
            {embeddingDisabled ? 'Embedding disabled by YouTube' : 'Trailer unavailable'}
          </p>
          {embeddingDisabled && (
            <p className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.25)' }}>
              Watch on YouTube instead
            </p>
          )}
        </div>
        {watchUrl && (
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold text-white transition-all"
            style={{
              background: 'linear-gradient(135deg, #ff0000, #cc0000)',
              border: '1px solid rgba(255,0,0,0.3)',
              boxShadow: '0 4px 12px rgba(255,0,0,0.3)'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-2px)';
              e.currentTarget.style.boxShadow = '0 6px 16px rgba(255,0,0,0.4)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(255,0,0,0.3)';
            }}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
            </svg>
            Watch on YouTube
          </a>
        )}
      </div>
    );
  }

  return (
    <div className="rounded-xl overflow-hidden" style={{
      boxShadow: '0 12px 40px rgba(0,0,0,0.5)',
      border: '1px solid rgba(255,255,255,0.08)'
    }}>
      <iframe
        ref={iframeRef}
        width="100%"
        height="100%"
        style={{ aspectRatio: '16/9', display: 'block' }}
        src={videoUrl}
        title={title ? `${title} - Trailer` : 'Anime Trailer'}
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        referrerPolicy="no-referrer-when-downgrade"
        onError={handleError}
      />
      {watchUrl && (
        <div className="flex justify-end p-2" style={{ background: 'rgba(0,0,0,0.3)' }}>
          <a
            href={watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold text-white transition-all"
            style={{
              background: 'linear-gradient(135deg, #ff0000, #cc0000)',
              border: '1px solid rgba(255,0,0,0.3)',
              boxShadow: '0 2px 8px rgba(255,0,0,0.2)'
            }}
            onMouseEnter={e => {
              e.currentTarget.style.transform = 'translateY(-1px)';
              e.currentTarget.style.boxShadow = '0 4px 12px rgba(255,0,0,0.3)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = '0 2px 8px rgba(255,0,0,0.2)';
            }}
          >
            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
            </svg>
            Watch on YouTube
          </a>
        </div>
      )}
    </div>
  );
}
