import { useState, useRef, useEffect, ReactNode } from "react";

interface TouchGestureProps {
  children: ReactNode;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  onPinch?: (scale: number) => void;
  onDoubleTap?: () => void;
  threshold?: number;
  className?: string;
}

interface Touch {
  x: number;
  y: number;
  time: number;
}

export function TouchGestures({
  children,
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  onPinch,
  onDoubleTap,
  threshold = 50,
  className
}: TouchGestureProps) {
  const [startTouch, setStartTouch] = useState<Touch | null>(null);
  const [lastTap, setLastTap] = useState<number>(0);
  const [initialDistance, setInitialDistance] = useState<number>(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const getTouchDistance = (touch1: React.Touch, touch2: React.Touch) => {
    return Math.sqrt(
      Math.pow(touch2.clientX - touch1.clientX, 2) + 
      Math.pow(touch2.clientY - touch1.clientY, 2)
    );
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      const touch = e.touches[0];
      setStartTouch({
        x: touch.clientX,
        y: touch.clientY,
        time: Date.now()
      });
    } else if (e.touches.length === 2 && onPinch) {
      const distance = getTouchDistance(e.touches[0], e.touches[1]);
      setInitialDistance(distance);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && onPinch && initialDistance > 0) {
      e.preventDefault();
      const distance = getTouchDistance(e.touches[0], e.touches[1]);
      const scale = distance / initialDistance;
      onPinch(scale);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!startTouch || e.touches.length > 0) return;

    const touch = e.changedTouches[0];
    const endTouch = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now()
    };

    const deltaX = endTouch.x - startTouch.x;
    const deltaY = endTouch.y - startTouch.y;
    const deltaTime = endTouch.time - startTouch.time;
    const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

    // Check for double tap
    if (onDoubleTap && distance < 10 && deltaTime < 300) {
      const now = Date.now();
      if (now - lastTap < 300) {
        onDoubleTap();
        setLastTap(0);
      } else {
        setLastTap(now);
      }
    }

    // Check for swipe gestures
    if (distance > threshold && deltaTime < 1000) {
      const absX = Math.abs(deltaX);
      const absY = Math.abs(deltaY);

      if (absX > absY) {
        // Horizontal swipe
        if (deltaX > 0 && onSwipeRight) {
          onSwipeRight();
        } else if (deltaX < 0 && onSwipeLeft) {
          onSwipeLeft();
        }
      } else {
        // Vertical swipe
        if (deltaY > 0 && onSwipeDown) {
          onSwipeDown();
        } else if (deltaY < 0 && onSwipeUp) {
          onSwipeUp();
        }
      }
    }

    setStartTouch(null);
    setInitialDistance(0);
  };

  return (
    <div
      ref={containerRef}
      className={className}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{ touchAction: onPinch ? 'none' : 'pan-y' }}
    >
      {children}
    </div>
  );
}

// Image gallery with touch gestures
export function TouchImageGallery({ 
  images, 
  className 
}: { 
  images: string[]; 
  className?: string; 
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [scale, setScale] = useState(1);
  const [isDragging, setIsDragging] = useState(false);

  const nextImage = () => {
    setCurrentIndex((prev) => (prev + 1) % images.length);
    setScale(1);
  };

  const prevImage = () => {
    setCurrentIndex((prev) => (prev - 1 + images.length) % images.length);
    setScale(1);
  };

  const handlePinch = (newScale: number) => {
    setScale(Math.min(Math.max(newScale, 0.5), 3));
  };

  const handleDoubleTap = () => {
    setScale(scale === 1 ? 2 : 1);
  };

  useEffect(() => {
    // Reset scale when image changes
    setScale(1);
  }, [currentIndex]);

  if (images.length === 0) return null;

  return (
    <div className={`relative overflow-hidden bg-black rounded-lg ${className}`}>
      <TouchGestures
        onSwipeLeft={nextImage}
        onSwipeRight={prevImage}
        onPinch={handlePinch}
        onDoubleTap={handleDoubleTap}
        className="w-full h-full"
      >
        <div className="relative w-full h-full flex items-center justify-center">
          <img
            src={images[currentIndex]}
            alt={`Image ${currentIndex + 1}`}
            className="max-w-full max-h-full object-contain transition-transform duration-200"
            style={{ 
              transform: `scale(${scale})`,
              cursor: isDragging ? 'grabbing' : 'grab'
            }}
            onMouseDown={() => setIsDragging(true)}
            onMouseUp={() => setIsDragging(false)}
            onMouseLeave={() => setIsDragging(false)}
            draggable={false}
          />
        </div>
      </TouchGestures>

      {/* Image indicators */}
      {images.length > 1 && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
          {images.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentIndex 
                  ? 'bg-white scale-125' 
                  : 'bg-white/50 hover:bg-white/75'
              }`}
              data-testid={`image-indicator-${index}`}
            />
          ))}
        </div>
      )}

      {/* Image counter */}
      {images.length > 1 && (
        <div className="absolute top-4 right-4 bg-black/50 text-white px-2 py-1 rounded text-sm">
          {currentIndex + 1} / {images.length}
        </div>
      )}

      {/* Zoom indicator */}
      {scale !== 1 && (
        <div className="absolute top-4 left-4 bg-black/50 text-white px-2 py-1 rounded text-sm">
          {Math.round(scale * 100)}%
        </div>
      )}
    </div>
  );
}

// Swipeable card stack
export function SwipeableCards({ 
  cards, 
  onSwipe,
  className 
}: { 
  cards: any[];
  onSwipe: (direction: 'left' | 'right', card: any) => void;
  className?: string;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [transform, setTransform] = useState({ x: 0, rotation: 0 });
  const [isDragging, setIsDragging] = useState(false);

  const handleSwipeLeft = () => {
    if (currentIndex < cards.length) {
      onSwipe('left', cards[currentIndex]);
      setCurrentIndex(prev => prev + 1);
    }
  };

  const handleSwipeRight = () => {
    if (currentIndex < cards.length) {
      onSwipe('right', cards[currentIndex]);
      setCurrentIndex(prev => prev + 1);
    }
  };

  if (currentIndex >= cards.length) {
    return (
      <div className={`flex items-center justify-center p-8 ${className}`}>
        <p className="text-gray-500">No more cards to review</p>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <TouchGestures
        onSwipeLeft={handleSwipeLeft}
        onSwipeRight={handleSwipeRight}
        threshold={80}
        className="relative"
      >
        <div className="relative h-96 w-full max-w-sm mx-auto">
          {/* Next card (underneath) */}
          {currentIndex + 1 < cards.length && (
            <div className="absolute inset-0 bg-white rounded-lg shadow-md transform scale-95 opacity-75">
              {cards[currentIndex + 1]}
            </div>
          )}
          
          {/* Current card */}
          <div 
            className="absolute inset-0 bg-white rounded-lg shadow-lg cursor-grab active:cursor-grabbing transition-transform duration-200"
            style={{
              transform: `translateX(${transform.x}px) rotate(${transform.rotation}deg)`
            }}
          >
            {cards[currentIndex]}
          </div>
        </div>
      </TouchGestures>

      {/* Action buttons */}
      <div className="flex justify-center gap-4 mt-6">
        <button
          onClick={handleSwipeLeft}
          className="bg-red-500 hover:bg-red-600 text-white p-3 rounded-full shadow-lg transition-colors"
          data-testid="button-swipe-left"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
        <button
          onClick={handleSwipeRight}
          className="bg-green-500 hover:bg-green-600 text-white p-3 rounded-full shadow-lg transition-colors"
          data-testid="button-swipe-right"
        >
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </button>
      </div>

      {/* Progress indicator */}
      <div className="mt-4 text-center text-sm text-gray-500">
        {currentIndex + 1} / {cards.length}
      </div>
    </div>
  );
}