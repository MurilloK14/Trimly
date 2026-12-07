"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { motion, AnimatePresence } from "framer-motion"
import { Button } from "@/components/ui/button"
import { Sparkles } from "lucide-react"

function ProductDemoSlider() {
  const [activeSlide, setActiveSlide] = useState(0)
  const slides = [
    {
      title: "Controle Total na sua Mão",
      description: "Métricas de faturamento, ocupação, gestão de equipe e agenda unificada em um único painel.",
      image: "/dashboard_demo.jpg",
      tag: "Gestão Avançada"
    },
    {
      title: "Confirmação Instantânea",
      description: "Finalização clara e profissional, passando credibilidade imediata ao seu cliente.",
      image: "/confirmation_demo.jpg",
      tag: "Credibilidade"
    },
    {
      title: "Agendamento Sem Atrito",
      description: "Interface intuitiva onde tanto você quanto seus clientes agendam serviços 24/7 de forma rápida e elegante.",
      image: "/scheduling_demo.jpg",
      tag: "Experiência do Cliente"
    }
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length)
    }, 5000)
    return () => clearInterval(interval)
  }, [slides.length])

  return (
    <div className="mt-20 max-w-5xl mx-auto space-y-8">
      {/* Dynamic Description above screen */}
      <div className="text-center max-w-2xl mx-auto space-y-4 px-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
            className="space-y-3"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/15 text-primary text-[10px] font-bold uppercase tracking-widest border border-primary/20 shadow-[0_0_15px_rgba(201,138,91,0.2)]">
              {slides[activeSlide].tag}
            </span>
            <h3 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">{slides[activeSlide].title}</h3>
            <p className="text-base text-muted-foreground leading-relaxed">{slides[activeSlide].description}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Premium Browser Mockup Container */}
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.2 }}
        className="relative rounded-2xl border border-white/10 bg-card/40 backdrop-blur-xl p-2 shadow-2xl shadow-black overflow-hidden group"
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-primary/10 via-transparent to-transparent opacity-50"></div>

        {/* Browser Top bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-white/5 bg-black/40 rounded-t-xl relative z-10">
          <div className="flex gap-2">
            <span className="size-3 rounded-full bg-red-500/80 shadow-sm" />
            <span className="size-3 rounded-full bg-yellow-500/80 shadow-sm" />
            <span className="size-3 rounded-full bg-green-500/80 shadow-sm" />
          </div>
          <div className="flex items-center justify-center bg-black/50 border border-white/10 rounded-md px-6 py-1 text-[11px] text-muted-foreground font-mono select-none w-1/3">
            <span className="opacity-50">https://</span>trimly.com.br
          </div>
          <div className="w-16" /> {/* spacer */}
        </div>

        {/* Slide Image Box */}
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#0A0A0A] rounded-b-xl border-t border-white/5">
          {slides.map((slide, index) => (
            <div
              key={slide.image}
              className={`absolute inset-0 transition-all duration-1000 ease-in-out flex items-center justify-center ${
                index === activeSlide ? "opacity-100 scale-100 z-10" : "opacity-0 scale-105 z-0"
              }`}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-card to-background p-8 opacity-20"></div>
              <Image
                src={slide.image}
                alt={slide.title}
                fill
                sizes="(max-width: 1024px) 100vw, 1024px"
                priority={index === 0}
                className="object-cover object-center relative z-10 shadow-2xl"
              />
            </div>
          ))}
        </div>

        {/* Navigation Dots */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-3 bg-black/80 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 shadow-xl">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => setActiveSlide(index)}
              aria-label={`Ver slide ${index + 1}`}
              className={`h-2 rounded-full transition-all duration-500 ${
                index === activeSlide ? "bg-primary w-8 shadow-[0_0_10px_rgba(201,138,91,0.8)]" : "bg-white/30 w-2 hover:bg-white/60"
              }`}
            />
          ))}
        </div>
      </motion.div>
    </div>
  )
}

export function LandingHero() {
  return (
    <div className="relative pt-32 pb-16 md:pb-24 overflow-hidden">
      {/* Background Image & Overlay */}
      <div className="absolute top-0 inset-x-0 h-[600px] md:h-[800px] z-0">
        <Image
          src="/hero-bg.jpg"
          alt="Barbearia Background"
          fill
          sizes="100vw"
          className="object-cover object-center"
          priority
        />
        <div className="absolute inset-0 bg-black/50"></div>
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-background/50 to-background"></div>
      </div>

      <section className="container mx-auto px-6 pt-12 md:pt-20 relative z-10">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-sm mb-4 backdrop-blur-sm"
          >
            <Sparkles className="size-4 text-primary" />
            <span className="text-muted-foreground">O novo padrão em gestão para barbearias</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold tracking-tight leading-[1.1]"
          >
            Agendamento perfeito, <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">
              gestão implacável.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed"
          >
            Esqueça o caos do WhatsApp. Ofereça uma experiência premium de agendamento para seus clientes e assuma o controle total do seu negócio em um único lugar.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center pt-4"
          >
            <Link href="/assinar">
              <Button size="lg" className="w-full sm:w-auto text-base px-8 h-14 rounded-full shadow-[0_0_30px_rgba(201,138,91,0.3)] hover:shadow-[0_0_40px_rgba(201,138,91,0.4)] transition-all">
                Começar a Vender Mais
              </Button>
            </Link>
            <Link href="#funcionalidades">
              <Button size="lg" variant="outline" className="w-full sm:w-auto text-base px-8 h-14 rounded-full border-white/10 hover:bg-white/5">
                Conhecer a Plataforma
              </Button>
            </Link>
          </motion.div>

          <ProductDemoSlider />
        </div>
      </section>
    </div>
  )
}
