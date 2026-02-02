import React from 'react';

const ShortVideoPlayer = ({ url, path, className = "" }) => {
    // Determine the source
    const videoSource = path || url;
    if (!videoSource) return null;

    // Handle TikTok Embeds
    if (url && url.includes('tiktok.com')) {
        const tiktokId = url.split('/video/')[1]?.split('?')[0];
        if (tiktokId) {
            return (
                <div className={`aspect-[9/16] w-full max-w-[350px] mx-auto rounded-3xl overflow-hidden shadow-2xl bg-black ${className}`}>
                    <iframe
                        src={`https://www.tiktok.com/embed/v2/${tiktokId}`}
                        className="w-full h-full"
                        allow="fullscreen"
                        title="TikTok Video"
                    ></iframe>
                </div>
            );
        }
    }

    // Handle YouTube Shorts / Videos
    if (url && (url.includes('youtube.com') || url.includes('youtu.be'))) {
        let videoId = '';
        if (url.includes('shorts/')) {
            videoId = url.split('shorts/')[1]?.split('?')[0];
        } else if (url.includes('v=')) {
            videoId = url.split('v=')[1]?.split('&')[0];
        } else {
            videoId = url.split('/').pop();
        }

        if (videoId) {
            return (
                <div className={`aspect-[9/16] w-full max-w-[350px] mx-auto rounded-3xl overflow-hidden shadow-2xl bg-black ${className}`}>
                    <iframe
                        src={`https://www.youtube.com/embed/${videoId}?loop=1&playlist=${videoId}&autoplay=0&controls=1`}
                        className="w-full h-full"
                        frameBorder="0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        title="YouTube Video"
                    ></iframe>
                </div>
            );
        }
    }

    // Handle Direct Video Files
    return (
        <div className={`aspect-[9/16] w-full max-w-[350px] mx-auto rounded-3xl overflow-hidden shadow-2xl bg-black flex items-center justify-center ${className}`}>
            <video
                src={videoSource}
                controls
                loop
                className="w-full h-full object-contain"
                preload="metadata"
            >
                Your browser does not support the video tag.
            </video>
        </div>
    );
};

export default ShortVideoPlayer;
