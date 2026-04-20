
import React from "react";
import { useTranslations } from "@/i18n/compat/client";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import AnimatedFeature from "./client/AnimatedFeature";

export default function FAQSection() {
  const t = useTranslations("home.faq");
  const faqItems = t.raw("items");

  return (
    <section className="py-24 md:py-40 bg-white dark:bg-el-dark-bg relative overflow-hidden">
      <div className="container mx-auto px-6 max-w-[640px]">
        <AnimatedFeature>
          <div className="text-center mb-16 md:mb-20">
            <div className="font-mono text-[12px] font-medium text-el-warm-gray dark:text-el-dark-warm mb-3">
              02 / FAQ
            </div>
            <h2 className="text-[36px] md:text-[48px] font-display font-light tracking-tight leading-[1.17] text-foreground">
              {t("title")}
            </h2>
          </div>
        </AnimatedFeature>

        <AnimatedFeature delay={0.2}>
          <Accordion type="single" collapsible className="w-full space-y-3">
            {faqItems.map(
              (item: { question: string; answer: string }, index: number) => (
                <AccordionItem
                  key={index}
                  value={`item-${index}`}
                  className="border border-el-border dark:border-el-dark-border rounded-[12px] px-6 bg-white dark:bg-el-dark-surface shadow-inset-border hover:shadow-outline-ring transition-shadow overflow-hidden"
                >
                  <AccordionTrigger className="text-left text-[16px] font-medium tracking-[0.16px] py-5 hover:no-underline text-foreground">
                    <span className="pr-4">{item.question}</span>
                  </AccordionTrigger>
                  <AccordionContent className="text-el-dark-gray dark:text-el-dark-muted leading-[1.60] text-[16px] tracking-[0.16px] pb-5">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              )
            )}
          </Accordion>
        </AnimatedFeature>
      </div>
    </section>
  );
}
