"use client"

import { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { motion } from "framer-motion"
import { Button } from "@/components/ui/button"
import { ArrowRight, X, Menu } from "lucide-react"

export function LandingHeader() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/70 backdrop-blur-xl border-b border-white/5 transition-all duration-300">
      <div className="container mx-auto px-6 h-20 flex items-center justify-between">
        <Link href="/" className="flex items-center">
          <Image src="/logo.png" alt="Trimly" width={240} height={60} className="object-contain" priority />
        </Link>
        <nav className="hidden lg:flex items-center gap-7">
          <Link href="#funcionalidades" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Funcionalidades</Link>
          <Link href="#modulos" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Módulos</Link>
          <Link href="#como-funciona" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Como Funciona</Link>
          <Link href="#beneficios" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Vantagens</Link>
          <Link href="#comparativo" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Comparativo</Link>
          <Link href="#faq" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Dúvidas</Link>
          <Link href="#preco" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">Planos</Link>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/login" className="hidden sm:block">
            <Button variant="ghost" className="font-medium">Entrar</Button>
          </Link>
          <Link href="/assinar">
            <Button className="gap-2 shadow-lg shadow-primary/20 rounded-full px-5 sm:px-6 text-sm sm:text-base">
              Assinar Agora <ArrowRight className="size-4" />
            </Button>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden text-muted-foreground hover:text-foreground"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Abrir Menu"
          >
            {mobileMenuOpen ? <X className="size-6" /> : <Menu className="size-6" />}
          </Button>
        </div>
      </div>

      {/* Mobile Navigation Dropdown */}
      {mobileMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="lg:hidden bg-background/95 backdrop-blur-2xl border-b border-white/10 px-6 py-4 space-y-3"
        >
          <Link
            href="#funcionalidades"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-muted-foreground hover:text-foreground py-1"
          >
            Funcionalidades
          </Link>
          <Link
            href="#modulos"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-muted-foreground hover:text-foreground py-1"
          >
            Módulos da Barbearia
          </Link>
          <Link
            href="#como-funciona"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-muted-foreground hover:text-foreground py-1"
          >
            Como Funciona
          </Link>
          <Link
            href="#beneficios"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-muted-foreground hover:text-foreground py-1"
          >
            Vantagens Exclusivas
          </Link>
          <Link
            href="#comparativo"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-muted-foreground hover:text-foreground py-1"
          >
            Comparativo
          </Link>
          <Link
            href="#faq"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-muted-foreground hover:text-foreground py-1"
          >
            Dúvidas Frequentes
          </Link>
          <Link
            href="#preco"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-muted-foreground hover:text-foreground py-1"
          >
            Planos
          </Link>
          <div className="pt-2 border-t border-white/10 sm:hidden">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-center text-sm font-medium text-muted-foreground hover:text-foreground"
            >
              Entrar na minha conta
            </Link>
          </div>
        </motion.div>
      )}
    </header>
  )
}
