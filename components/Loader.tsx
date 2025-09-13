import React from 'react';

const Loader: React.FC = () => {
  return (
    <div className="absolute inset-0 bg-[var(--bg-deep-forest)]/80 backdrop-blur-sm flex flex-col items-center justify-center z-40">
      <div className="w-12 h-12 border-4 border-t-4 border-[var(--bg-slate-gray)] border-t-[var(--accent-amber)] rounded-full animate-spin"></div>
      <p 
        className="text-lg text-white mt-4 uppercase tracking-widest"
        style={{ fontFamily: 'var(--font-title)' }}
      >
        Scanning...
      </p>
    </div>
  );
};

export default Loader;
