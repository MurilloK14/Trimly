"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, ArrowRight, CheckCircle2, Mail, AlertCircle } from "lucide-react"
import { toast } from "sonner"

export default function EsqueciSenhaPage() {
  const [email, setEmail] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [sentMessage, setSentMessage] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window === "undefined") return
    const emailParam = new URLSearchParams(window.location.search).get("email")
    if (emailParam) {
      setEmail(emailParam)
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErrorMsg(null)
    setSentMessage(null)

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      })

      const data = await res.json()

      if (!res.ok) {
        const msg = data.error || "Não foi possível enviar o link."
        setErrorMsg(msg)
        toast.error(msg)
        setIsLoading(false)
        return
      }

      setSentMessage(
        data.message ||
          "Enviamos um link de acesso para o seu e-mail. Verifique sua caixa de entrada e spam."
      )
      toast.success("Solicitação enviada! Confira seu e-mail.")
    } catch {
      const msg = "Erro de conexão. Tente novamente."
      setErrorMsg(msg)
      toast.error(msg)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-8">
        <div>
          <Link href="/" className="inline-flex items-center mb-6">
            <Image src="/logo.png" alt="Trimly" width={180} height={54} className="object-contain" />
          </Link>
          <h1 className="text-2xl font-bold mb-2">Recuperar acesso ou criar senha</h1>
          <p className="text-sm text-muted-foreground">
            Informe o e-mail usado na sua conta ou na assinatura do Stripe. Vamos enviar um link seguro para você criar ou redefinir sua senha.
          </p>
        </div>

        {sentMessage ? (
          <div className="p-6 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-4">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="size-5 text-emerald-500 shrink-0 mt-0.5" />
              <div className="space-y-1 text-sm">
                <p className="font-semibold text-foreground">Confira seu e-mail</p>
                <p className="text-muted-foreground">{sentMessage}</p>
              </div>
            </div>
            <Button asChild variant="outline" className="w-full">
              <Link href="/login">Voltar para o login</Link>
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">E-mail</Label>
              <div className="relative">
                <Mail className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  id="email"
                  type="email"
                  placeholder="seu@email.com"
                  className="h-11 bg-secondary/50 border-border pl-10"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </div>

            {errorMsg && (
              <div
                role="alert"
                className="p-3.5 rounded-xl bg-destructive/10 border border-destructive/30 text-destructive flex items-start gap-2.5 text-sm"
              >
                <AlertCircle className="size-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <Button type="submit" className="w-full h-11 gap-2" disabled={isLoading}>
              {isLoading ? (
                <div className="size-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
              ) : (
                <>
                  Enviar link por e-mail
                  <ArrowRight className="size-4" />
                </>
              )}
            </Button>
          </form>
        )}

        {!sentMessage && (
          <div className="pt-2 text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              <ArrowLeft className="size-4" />
              Voltar para o login
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}
