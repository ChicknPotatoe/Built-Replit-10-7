import { useEffect, useRef, useState } from "react";

const videos = [
  "/attached_assets/4480553-hd_1920_1080_30fps_1753191378887.mp4",
  "/attached_assets/4480443-hd_1920_1080_30fps_1753191378904.mp4", // Swapped 3rd and 2nd
  "/attached_assets/4957770-hd_1920_1080_25fps_1753191378898.mp4"
];

// Static image from the 3rd video (now at index 2)
const staticImage = "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1920&h=1080";

export function VideoBackground() {
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [totalTransitions, setTotalTransitions] = useState(0);
  const [showStaticImage, setShowStaticImage] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    // Auto-play the video when it loads
    video.play().catch(console.error);

    // Simple interval - switch videos every 2 seconds
    const interval = setInterval(() => {
      // After 3 complete cycles (9 transitions), show static image
      if (totalTransitions >= 9) {
        setShowStaticImage(true);
        return;
      }

      setCurrentVideoIndex((prev) => (prev + 1) % videos.length);
      setTotalTransitions(prev => prev + 1);
    }, 2000); // Exactly 2 seconds per video

    return () => clearInterval(interval);
  }, [totalTransitions]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || showStaticImage) return;

    // Reset and play the new video
    video.currentTime = 0;
    video.play().catch(console.error);
  }, [currentVideoIndex, showStaticImage]);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Static Image (after 3 cycles) */}
      {showStaticImage ? (
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${staticImage})`
          }}
        />
      ) : (
        /* Current video */
        <video
          ref={videoRef}
          className="absolute inset-0 w-full h-full object-cover"
          muted
          loop={false}
          playsInline
          preload="auto"
          key={currentVideoIndex} // Force re-render on video change
          onError={(e) => console.error('Video error:', e)}
        >
          <source src={videos[currentVideoIndex]} type="video/mp4" />
        </video>
      )}
      
      {/* Fallback background if video fails */}
      <div 
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage: `url(${staticImage})`,
          zIndex: -1
        }}
      />
      
      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-black/30"></div>
    </div>
  );
}