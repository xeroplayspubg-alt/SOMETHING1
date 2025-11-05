import React from 'react';

interface AnimatedCharacterProps {
  state: 'idle' | 'studying' | 'relaxing' | 'thinking';
}

const AnimatedCharacter: React.FC<AnimatedCharacterProps> = ({ state }) => {
  return (
    <svg viewBox="0 0 100 100" className="w-full h-full" aria-hidden="true">
      <defs>
        <style>
          {`
            .studying-anim, .relaxing-anim, .thinking-anim { display: none; }
            .idle .idle-anim { display: block; }
            .studying .studying-anim { display: block; }
            .relaxing .relaxing-anim { display: block; }
            .thinking .thinking-anim { display: block; }

            @keyframes nod { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(5deg); } }
            @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-3px); } }
            @keyframes think-bubble { 0% { r: 1; opacity: 1; } 100% { r: 4; opacity: 0; } } /* Adjusted bubble animation */
          `}
        </style>
      </defs>

      <g className={state}>
        {/* Base Body - using a Tailwind color for consistency */}
        <circle cx="50" cy="60" r="25" fill="#34D399" className="dark:fill-mint-green" style={{ animation: 'float 3s ease-in-out infinite' }} /> {/* Direct hex for primary or mint-green */}
        
        {/* Idle State */}
        <g className="idle-anim">
          <circle cx="42" cy="55" r="3" fill="#1F2937" className="dark:fill-gray-900" /> {/* Dark eyes */}
          <circle cx="58" cy="55" r="3" fill="#1F2937" className="dark:fill-gray-900" />
          <path d="M 45 68 Q 50 72 55 68" stroke="#1F2937" className="dark:stroke-gray-900" fill="none" strokeWidth="2" /> {/* Dark mouth */}
        </g>

        {/* Studying State */}
        <g className="studying-anim">
          {/* Eyes focused */}
          <rect x="39" y="52" width="6" height="6" fill="#1F2937" className="dark:fill-gray-900" />
          <rect x="55" y="52" width="6" height="6" fill="#1F2937" className="dark:fill-gray-900" />
          {/* Concentrating mouth */}
          <line x1="45" y1="68" x2="55" y2="68" stroke="#1F2937" className="dark:stroke-gray-900" strokeWidth="2" />
          {/* Book - adjusted color for dark mode readability */}
          <rect x="60" y="60" width="20" height="15" fill="#C0C0C0" rx="2" /> {/* Lighter gray for book */}
          <line x1="70" y1="60" x2="70" y2="75" stroke="#787878" strokeWidth="1" /> {/* Darker gray for book spine */}
           <animateTransform attributeName="transform" type="rotate" from="0 50 60" to="5 50 60" dur="2s" repeatCount="indefinite" additive="sum" />
        </g>

        {/* Relaxing State */}
        <g className="relaxing-anim">
          {/* Closed happy eyes */}
          <path d="M 39 55 Q 42 58 45 55" stroke="#1F2937" className="dark:stroke-gray-900" fill="none" strokeWidth="2" />
          <path d="M 55 55 Q 58 58 61 55" stroke="#1F2937" className="dark:stroke-gray-900" fill="none" strokeWidth="2" />
          {/* Big smile */}
          <path d="M 42 65 Q 50 75 58 65" stroke="#1F2937" className="dark:stroke-gray-900" fill="none" strokeWidth="2" />
          {/* Zzz - adjusted color */}
           <text x="70" y="50" fontSize="10" fill="#9CA3AF" style={{ animation: 'float 1.5s ease-in-out infinite' }}>Z</text> {/* Gray for Zzz */}
           <text x="75" y="45" fontSize="10" fill="#9CA3AF" style={{ animation: 'float 1.5s ease-in-out infinite 0.5s' }}>z</text>
        </g>
        
        {/* Thinking State */}
        <g className="thinking-anim">
            {/* Squinted eyes */}
            <line x1="39" y1="55" x2="45" y2="55" stroke="#1F2937" className="dark:stroke-gray-900" strokeWidth="2" />
            <line x1="55" y1="55" x2="61" y2="55" stroke="#1F2937" className="dark:stroke-gray-900" strokeWidth="2" />
            {/* Thinking mouth */}
            <circle cx="50" cy="70" r="3" stroke="#1F2937" className="dark:stroke-gray-900" fill="none" strokeWidth="1.5" />
            {/* Thought bubbles - adjusted color and animation */}
            <circle cx="65" cy="40" r="1" fill="#9CA3AF">
                <animate attributeName="r" values="1;4" dur="1.5s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="1;0" dur="1.5s" repeatCount="indefinite" />
            </circle>
             <circle cx="70" cy="30" r="1" fill="#9CA3AF">
                <animate attributeName="r" values="1;4" dur="1.5s" begin="0.5s" repeatCount="indefinite" />
                <animate attributeName="opacity" values="1;0" dur="1.5s" begin="0.5s" repeatCount="indefinite" />
            </circle>
        </g>

      </g>
    </svg>
  );
};

export default AnimatedCharacter;