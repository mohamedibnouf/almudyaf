'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import type { FAQ } from '@/types/database';
import type { Locale } from '@/config/site';
import { getLocalizedField } from '@/lib/utils/locale';
import { cn } from '@/lib/utils/cn';

interface FAQAccordionProps {
  faqs: FAQ[];
  locale: Locale;
}

export function FAQAccordion({ faqs, locale }: FAQAccordionProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="space-y-3 max-w-3xl mx-auto">
      {faqs.map((faq) => (
        <div key={faq.id} className="rounded-xl border border-border bg-card overflow-hidden">
          <button
            onClick={() => setOpenId(openId === faq.id ? null : faq.id)}
            className="w-full flex items-center justify-between p-5 text-start hover:bg-muted/50 transition-colors"
          >
            <span className="font-medium pe-4">
              {getLocalizedField(faq, 'question', locale)}
            </span>
            <ChevronDown
              className={cn(
                'w-5 h-5 text-gold shrink-0 transition-transform',
                openId === faq.id && 'rotate-180'
              )}
            />
          </button>
          <AnimatePresence>
            {openId === faq.id && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <div className="px-5 pb-5 text-muted-foreground leading-relaxed">
                  {getLocalizedField(faq, 'answer', locale)}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
