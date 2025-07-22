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
  const [nextVideoIndex, setNextVideoIndex] = useState(1);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [cycleCount, setCycleCount] = useState(0);
  const [showStaticImage, setShowStaticImage] = useState(false);
  const currentVideoRef = useRef<HTMLVideoElement>(null);
  const nextVideoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const currentVideo = currentVideoRef.current;
    if (!currentVideo) return;

    // Auto-play the current video when it loads
    currentVideo.play().catch(console.error);

    // Set up the interval to switch videos every 3 seconds with smoother transition
    const interval = setInterval(() => {
      // Check if we've completed 3 full cycles (9 transitions total)
      if (cycleCount >= 9) {
        setShowStaticImage(true);
        return;
      }

      setIsTransitioning(true);
      
      // After fade starts, switch the videos
      setTimeout(() => {
        const newNextIndex = (nextVideoIndex + 1) % videos.length;
        setCurrentVideoIndex(nextVideoIndex);
        setNextVideoIndex(newNextIndex);
        
        // Increment cycle count when we complete a full cycle
        if (nextVideoIndex === 2) { // When we finish showing the last video (index 2)
          setCycleCount(prev => prev + 1);
        }
        
        setIsTransitioning(false);
      }, 500); // 500ms fade transition
    }, 3000); // Changed to 3 seconds for more viewing time

    return () => clearInterval(interval);
  }, [nextVideoIndex]);

  useEffect(() => {
    const currentVideo = currentVideoRef.current;
    const nextVideo = nextVideoRef.current;
    
    if (currentVideo) {
      currentVideo.currentTime = 0;
      currentVideo.play().catch(console.error);
    }
    
    if (nextVideo) {
      // Preload the next video
      nextVideo.load();
    }
  }, [currentVideoIndex]);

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
        <>
          {/* Current video */}
          <video
            ref={currentVideoRef}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
              isTransitioning ? 'opacity-0' : 'opacity-100'
            }`}
            muted
            loop={false}
            playsInline
            preload="auto"
            onError={(e) => console.error('Video error:', e)}
          >
            <source src={videos[currentVideoIndex]} type="video/mp4" />
          </video>

          {/* Next video (preloaded, hidden) */}
          <video
            ref={nextVideoRef}
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
              isTransitioning ? 'opacity-100' : 'opacity-0'
            }`}
            muted
            loop={false}
            playsInline
            preload="auto"
            onError={(e) => console.error('Video error:', e)}
          >
            <source src={videos[nextVideoIndex]} type="video/mp4" />
          </video>
        </>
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