'use client';

import { Phone, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';

interface CallCTAButtonProps {
  onOpen: () => void;
}

export default function CallCTAButton({ onOpen }: CallCTAButtonProps) {
  const [showCard, setShowCard] = useState(true);
  const [isHovered, setIsHovered] = useState(false);

  // Auto-hide card after 5 seconds
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowCard(false);
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed bottom-6 right-6 z-50 md:bottom-8 md:right-8">
      <div className="relative">
        {/* Card Popup */}
        <AnimatePresence>
          {showCard && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, x: 20, y: 20 }}
              animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, x: 20, y: 20 }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="absolute bottom-full right-0 mb-4 w-72 rounded-xl bg-white/95 dark:bg-neutral-900/95 backdrop-blur-xl border border-neutral-200 dark:border-neutral-700 shadow-2xl p-4"
              onMouseEnter={() => setIsHovered(true)}
              onMouseLeave={() => setIsHovered(false)}
            >
              {/* Close button */}
              <button
                onClick={() => setShowCard(false)}
                className="absolute top-2 right-2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 transition-colors"
              >
                <X size={16} />
              </button>

              {/* Card content */}
              <div className="pr-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="rounded-full bg-gradient-to-r from-green-500 to-emerald-500 p-2">
                    <Phone size={18} className="text-white" strokeWidth={2.5} />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">
                      Call my digital twin
                    </h3>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                      Voice AI conversation
                    </p>
                  </div>
                </div>
                <p className="text-xs text-neutral-600 dark:text-neutral-300 leading-relaxed">
                  Have a real-time voice conversation with my AI-powered digital twin.
                </p>
              </div>

              {/* Arrow pointing down */}
              <div className="absolute bottom-0 right-8 transform translate-y-full">
                <div className="w-0 h-0 border-l-8 border-r-8 border-t-8 border-l-transparent border-r-transparent border-t-white dark:border-t-neutral-900" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Button */}
        <motion.button
          onClick={onOpen}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="relative flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-r from-green-500 to-emerald-500 shadow-2xl shadow-green-500/50 transition-all duration-300 hover:shadow-green-500/70 active:scale-95"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{
            type: 'spring',
            stiffness: 260,
            damping: 20,
            delay: 0.3,
          }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          {/* Pulsing ring */}
          <motion.div
            className="absolute inset-0 rounded-full bg-green-500"
            animate={{
              scale: [1, 1.5, 1.5],
              opacity: [0.4, 0, 0],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeOut',
            }}
          />

          {/* Phone icon */}
          <Phone size={24} className="relative z-10 text-white" strokeWidth={2.5} />

          {/* Notification badge */}
          <motion.div
            className="absolute -top-1 -right-1 z-20 h-4 w-4 rounded-full bg-red-500 border-2 border-white dark:border-neutral-900"
            animate={{
              scale: [1, 1.2, 1],
              opacity: [1, 0.8, 1],
            }}
            transition={{
              duration: 1.5,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        </motion.button>
      </div>
    </div>
  );
}

