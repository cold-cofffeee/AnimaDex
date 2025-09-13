
import React from 'react';
import { ZoomIn, ZoomOut, Maximize } from 'lucide-react';

interface ZoomControlsProps {
  onZoomIn: () => void;
  onZoomOut: () => void;
  onReset: () => void;
  isZoomed: boolean;
}

const ZoomControls: React.FC<ZoomControlsProps> = ({ onZoomIn, onZoomOut, onReset, isZoomed }) => {
  return (
    <div className="absolute top-4 right-4 z-10 flex flex-col gap-2 bg-[var(--bg-deep-forest)]/30 backdrop-blur-sm p-2 rounded-lg">
      <button 
        onClick={onZoomIn} 
        aria-label="Zoom In" 
        className="p-2 rounded-full bg-[var(--bg-slate-gray)]/80 hover:bg-[var(--bg-steel-gray)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--accent-amber)]"
      >
        <ZoomIn size={24} />
      </button>
      <button 
        onClick={onZoomOut} 
        aria-label="Zoom Out" 
        disabled={!isZoomed} 
        className="p-2 rounded-full bg-[var(--bg-slate-gray)]/80 hover:bg-[var(--bg-steel-gray)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--accent-amber)] disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <ZoomOut size={24} />
      </button>
      {isZoomed && (
        <button 
          onClick={onReset} 
          aria-label="Reset Zoom" 
          className="p-2 rounded-full bg-[var(--bg-slate-gray)]/80 hover:bg-[var(--bg-steel-gray)] transition-colors focus:outline-none focus:ring-2 focus:ring-[var(--accent-amber)]"
        >
          <Maximize size={24} />
        </button>
      )}
    </div>
  );
};

export default ZoomControls;
