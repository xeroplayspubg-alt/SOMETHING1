import React, { useEffect, useState } from 'react';

interface AnimatedViewWrapperProps {
  children: React.ReactNode;
  viewKey?: string; // Optional unique key to re-trigger animation when changed
  className?: string;
  animation?: 'fade' | 'slide' | 'fade-slide';
}

const AnimatedViewWrapper: React.FC<AnimatedViewWrapperProps> = ({ children, viewKey = 'default', className = '', animation: _animation = 'fade-slide' }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // small delay to ensure transition applies after mount/change
    setIsVisible(false);
    const t = setTimeout(() => setIsVisible(true), 20);
    return () => clearTimeout(t);
  }, [viewKey]);

  const base = 'transition-transform transition-opacity duration-300 ease-out';
  const animationClass = isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2';

  return (
    <div key={viewKey} className={`${base} ${animationClass} ${className}`}>
      {children}
    </div>
  );
};

export default AnimatedViewWrapper;