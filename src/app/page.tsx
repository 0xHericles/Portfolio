'use client';

import TokenGridCursor from '@/components/TokenGridCursor';
import VapiCallInterface from '@/components/vapi-call-interface';
import CallCTAButton from '@/components/call-cta-button';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BriefcaseBusiness,
  Laugh,
  Layers,
  PartyPopper,
  UserRoundSearch,
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';

/* ---------- quick-question data ---------- */
const questions = {
  Me: 'Who are you? I want to know more about you.',
  Projects: 'What are your projects? What are you working on right now?',
  Skills: 'What are your skills? Give me a list of your soft and hard skills.',
  Fun: 'What’s the craziest thing you’ve ever done? What are your hobbies?',
  Contact: 'How can I contact you?',
} as const;

const questionConfig = [
  { key: 'Me', color: '#329696', icon: Laugh },
  { key: 'Projects', color: '#3E9858', icon: BriefcaseBusiness },
  { key: 'Skills', color: '#856ED9', icon: Layers },
  { key: 'Fun', color: '#B95F9D', icon: PartyPopper },
  { key: 'Contact', color: '#C19433', icon: UserRoundSearch },
] as const;

/* ---------- component ---------- */
export default function Home() {
  const [input, setInput] = useState('');
  const [isCallDialogOpen, setIsCallDialogOpen] = useState(false);
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  const goToChat = (query: string) =>
    router.push(`/chat?query=${encodeURIComponent(query)}`);

  /* hero animations (unchanged) */
  const topElementVariants = {
    hidden: { opacity: 0, y: -60 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'ease', duration: 0.8 },
    },
  };
  const bottomElementVariants = {
    hidden: { opacity: 0, y: 80 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'ease', duration: 0.8, delay: 0.2 },
    },
  };

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-4 pb-10 md:pb-20">
      {/* big blurred footer word */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center overflow-hidden">
        <div
          className="hidden bg-gradient-to-b from-neutral-500/10 to-neutral-500/0 bg-clip-text text-[10rem] leading-none font-black text-transparent select-none sm:block lg:text-[16rem]"
          style={{ marginBottom: '-2.5rem' }}
        >
          HERICLES
        </div>
      </div>
      <motion.div
        className="z-1 mt-24 mb-8 flex flex-col items-center text-center md:mt-4 md:mb-12"
        variants={topElementVariants}
        initial="hidden"
        animate="visible"
      >
        <h2 className="text-secondary-foreground mt-1 text-xl font-semibold md:text-2xl">
          Hey, I'm Héricles 👋
        </h2>
        <h1 className="text-4xl font-bold sm:text-5xl md:text-6xl lg:text-7xl">
          Ask me anything!
        </h1>
      </motion.div>

      {/* input + quick buttons */}
      <motion.div
        variants={bottomElementVariants}
        initial="hidden"
        animate="visible"
        className="z-10 mt-12 flex w-full flex-col items-center justify-center md:px-0"
      >
        <div className="relative w-full max-w-lg">
          {/* tabs above input */}
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2">
            {questionConfig.map(({ key, color, icon: Icon }) => (
              <button
                key={key}
                onClick={() => goToChat(questions[key])}
                className="group flex items-center gap-1.5 rounded-md border border-neutral-200 bg-white/40 px-3 py-2 text-sm font-medium backdrop-blur-lg transition-all hover:border-neutral-300 hover:bg-white/60 active:scale-95 dark:border-neutral-700 dark:bg-neutral-800/40 dark:hover:border-neutral-600 dark:hover:bg-neutral-800/60"
              >
                <Icon size={16} strokeWidth={2} color={color} />
                <span className="text-neutral-700 dark:text-neutral-300">{key}</span>
              </button>
            ))}
          </div>

          {/* free-form question */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (input.trim()) goToChat(input.trim());
            }}
          >
            <div className="mx-auto flex items-center rounded-lg border border-neutral-200 bg-white/30 py-2.5 pr-2 pl-6 backdrop-blur-lg transition-all hover:border-neutral-300 dark:border-neutral-700 dark:bg-neutral-800 dark:hover:border-neutral-600">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me anything…"
                className="w-full border-none bg-transparent text-base text-neutral-800 placeholder:text-neutral-500 focus:outline-none dark:text-neutral-200 dark:placeholder:text-neutral-500"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Submit question"
                className="flex items-center justify-center rounded-md bg-primary p-2.5 text-primary-foreground transition-colors hover:opacity-90 disabled:opacity-50"
              >
                <ArrowRight  className="h-5 w-5" />
              </button>
            </div>
          </form>
        </div>
      </motion.div>
      {/* <NeuralFlowCursor /> */}
      <TokenGridCursor />
      
      {/* Floating Call Button with Card Popup */}
      {process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY && process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID && (
        <CallCTAButton onOpen={() => setIsCallDialogOpen(true)} />
      )}
      
      {/* Call Interface Dialog */}
      {process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY && process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID && (
        <VapiCallInterface
          apiKey={process.env.NEXT_PUBLIC_VAPI_PUBLIC_KEY}
          assistantId={process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID}
          open={isCallDialogOpen}
          onOpenChange={setIsCallDialogOpen}
        />
      )}
    </div>
  );
}