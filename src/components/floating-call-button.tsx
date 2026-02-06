'use client';

import { Phone } from 'lucide-react';
import { motion } from 'framer-motion';
import { useState } from 'react';

interface FloatingCallButtonProps {
  onOpen: () => void;
}

export default function FloatingCallButton({ onOpen }: FloatingCallButtonProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      className="fixed bottom-6 right-6 z-50 md:bottom-8 md:right-8"
      initial={{ scale: 0, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      transition={{
        type: 'spring',
        stiffness: 260,
        damping: 20,
        delay: 0.5,
      }}
    >
      <motion.button
        onClick={onOpen}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="group relative flex items-center gap-3 rounded-full bg-gradient-to-r from-green-500 via-emerald-500 to-green-600 px-4 py-3.5 shadow-2xl transition-all duration-300 hover:shadow-green-500/50 active:scale-95 backdrop-blur-sm"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        {/* Multiple pulsing rings for depth */}
        <motion.div
          className="absolute inset-0 rounded-full bg-green-500"
          animate={{
            scale: [1, 1.5, 1.5],
            opacity: [0.4, 0, 0],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: 'easeOut',
          }}
        />
        
        <motion.div
          className="absolute inset-0 rounded-full bg-emerald-400"
          animate={{
            scale: [1, 1.7, 1.7],
            opacity: [0.3, 0, 0],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            delay: 0.8,
            ease: 'easeOut',
          }}
        />

        {/* Subtle inner glow */}
        <motion.div
          className="absolute inset-0 rounded-full bg-white/20"
          animate={{
            opacity: [0.2, 0.4, 0.2],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />

        {/* Icon with subtle bounce */}
        <motion.div
          className="relative z-10"
          animate={{
            scale: [1, 1.08, 1],
            rotate: [0, -5, 5, 0],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          <Phone size={22} className="text-white drop-shadow-lg" strokeWidth={2.5} />
        </motion.div>

        {/* Expandable text with smooth animation */}
        <motion.div
          className="relative z-10 overflow-hidden"
          initial={false}
          animate={{
            width: isHovered ? 'auto' : 0,
            opacity: isHovered ? 1 : 0,
            marginLeft: isHovered ? 8 : 0,
          }}
          transition={{
            duration: 0.35,
            ease: 'easeInOut',
          }}
        >
          <div className="flex flex-col items-start gap-0.5 whitespace-nowrap pl-2">
            <span className="text-sm font-semibold text-white drop-shadow-md">
              Call me
            </span>
            <span className="text-xs text-green-50/90 italic font-normal">
              (my digital twin)
            </span>
          </div>
        </motion.div>

        {/* Animated notification badge */}
        <motion.div
          className="absolute -top-0.5 -right-0.5 z-20 h-3.5 w-3.5 rounded-full bg-red-500 shadow-lg shadow-red-500/50 border-2 border-white"
          animate={{
            scale: [1, 1.3, 1],
            opacity: [1, 0.7, 1],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          {/* Inner pulse */}
          <motion.div
            className="absolute inset-0 rounded-full bg-red-400"
            animate={{
              scale: [1, 1.5, 1.5],
              opacity: [0.6, 0, 0],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'easeOut',
            }}
          />
        </motion.div>
        
        {/* Enhanced glow effect on hover */}
        <motion.div
          className="absolute inset-0 rounded-full bg-green-300 blur-2xl opacity-0 -z-10"
          animate={{
            opacity: isHovered ? 0.5 : 0,
            scale: isHovered ? 1.2 : 1,
          }}
          transition={{ duration: 0.3 }}
        />
      </motion.button>
    </motion.div>
  );
}

