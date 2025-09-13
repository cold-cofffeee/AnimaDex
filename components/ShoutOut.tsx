import React, { useEffect, useState } from 'react';
import type { AnimalInfo } from '../types';
import { Star } from 'lucide-react';

interface ShoutOutProps {
  animal: AnimalInfo | null;
}

const ShoutOut: React.FC<ShoutOutProps> = ({ animal }) => {
  const [currentAnimal, setCurrentAnimal] = useState<AnimalInfo | null>(null);
  // 'idle': The component is hidden and waiting.
  // 'enter': The card slides up and becomes visible.
  // 'exit': The card animates towards the bag icon and fades out.
  const [animationState, setAnimationState] = useState<'idle' | 'enter' | 'exit'>('idle');

  useEffect(() => {
    // This effect manages the animation lifecycle of the shout-out card.
    let enterTimeout: ReturnType<typeof setTimeout>;
    let exitTimeout: ReturnType<typeof setTimeout>;

    if (animal) {
      // Store the animal data in local state to prevent it from disappearing mid-animation
      // if the parent component sets the prop to null.
      setCurrentAnimal(animal);
      // When a new animal is received, start the 'enter' animation.
      setAnimationState('enter');
      
      // After a brief pause, trigger the 'exit' animation.
      // The card will stay visible for this duration.
      const pauseDuration = 2000; // 2 seconds
      enterTimeout = setTimeout(() => {
        setAnimationState('exit');
      }, pauseDuration); 

      // After the exit animation completes, reset the component to 'idle' and clear data.
      const exitAnimationDuration = 700; // must match duration-700 in className
      exitTimeout = setTimeout(() => {
        setAnimationState('idle');
        setCurrentAnimal(null);
      }, pauseDuration + exitAnimationDuration);

      // Cleanup function to clear timeouts if the component unmounts
      // or if a new animal is received before the animation finishes.
      return () => {
        clearTimeout(enterTimeout);
        clearTimeout(exitTimeout);
      };
    }
  }, [animal]);

  // To prevent rendering when not visible, we check for local animal data.
  if (!currentAnimal) {
    return null;
  }
  
  const getAnimationClasses = () => {
    switch (animationState) {
      case 'enter':
        // Card is fully visible and in its resting position.
        return 'opacity-100 translate-y-0 scale-100';
      case 'exit':
        // Card shrinks, fades out, and moves towards the bottom-right
        // to simulate flying into the bag.
        return 'opacity-0 scale-50 translate-x-[150%] translate-y-[200%]';
      case 'idle':
      default:
        // Initial state: hidden below its resting position with a slight scale down.
        return 'opacity-0 translate-y-8 scale-95 pointer-events-none';
    }
  };

  return (
    <div 
      // The transition properties apply to all transform/opacity changes.
      // The exit animation has a slightly different duration for a better feel.
      className={`fixed bottom-[140px] left-1/2 -translate-x-1/2 z-50 transition-all ease-in-out ${animationState === 'exit' ? 'duration-700' : 'duration-500'} ${getAnimationClasses()}`}
    >
      <div className="flex items-center gap-4 px-4 py-3 rounded-xl bg-[var(--bg-slate-gray)]/90 backdrop-blur-sm border border-[var(--accent-teal)]/50 shadow-2xl">
        <img 
          src={currentAnimal.imageDataUrl} 
          alt={currentAnimal.animalName}
          className="w-16 h-16 rounded-md object-cover border-2 border-[var(--accent-teal)]"
        />
        <div>
          <p className="font-bold text-lg text-white">{currentAnimal.animalName}</p>
          <p className="text-sm text-gray-300">Added to your Animadex!</p>
          {currentAnimal.points !== undefined && (
             <div className="flex items-center gap-1 text-[var(--accent-amber)] font-bold text-base mt-1">
                <Star size={18} className="fill-current" />
                <span>+{currentAnimal.points} Points</span>
             </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShoutOut;