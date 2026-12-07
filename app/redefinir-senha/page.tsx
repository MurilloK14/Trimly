"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Eye, EyeOff, ArrowRight, AlertCircle, CheckCircle2, Loader2 } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { toast } from "sonner"

export default function RedefinirSenhaPage() {
  const router = useRouter()
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [isChecking, setIsChecking] = useState(true)
  const [hasSession, setHasSession] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  useEffect(() => {
    const supabase = createClient()

    supabase.auth.getUser().then(({ data }) => {
      setHasSession(Boolean(data.user))
      setIsChecking(false)
    })

    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") {
        setHasSession(Boolean(session?.user))
        setIsChecking(false)
      }
    })

    return () => {
      subscription.subscription.unsubscribe()
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg(null)

    if (password.length < 6) {
      setErrorMsg("A senha deve ter no mínimo 6 caracteres.")
      return
    }
    if (password !== confirmPassword) {
      setErrorMsg("As senhas não coincidem.")
      return
    }

    setIsLoading(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.updateUser({ password })

      if (error) {
        setErrorMsg(error.message || "Não foi possível atualizar sua senha.")
        toast.error(error.message || "Erro ao atualizar senha.")
        setIsLoading(false)
        return
      }

      setDone(true)
      toast.success("Senha atualizada com sucesso!")
      setTimeout(() => {
        router.push("/dashboard")
      }, 1500)
    } catch {
      setErrorMsg("Erro ao atualizar senha. Tente solicitar um novo link.")
      setIsLoading(false)
    }
  }

  if (isChecking) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Loader2 className="size-8 animate-spin text-primary" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <div className="w-full max-w-md space-y-8">
        <div>
          <Link href="/" className="inline-flex items-center mb-6">
            <Image src="/logo.png" alt="Trimly" width={180} height={54} className="object-contain" />
          </Link>
          <h1 className="text-2xl font-bold mb-2">Defina sua nova senha</h1>
          <p className="text-sm text-muted-foreground">
            Escolha uma senha com pelo menos 6 caracteres para acessar sua conta.
          </p>
        </div>

        {!hasSession ? (
          <div className="p-6 rounded-xl bg-destructive/10 border border-destructive/30 space-y-4 text-sm">
            <div className="flex items-start gap-2.5 text-destructive">
              <AlertCircle className="size-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Link expirado ou inválido</p>
                <p className="text-muted-foreground mt-1">
                  Solicite um novo link de recuperação para redefinir sua senha.
                </p>
              </div>
            </div>
            <Button asChild className="w-full">
              <Link href="/esqueci-senha">Solicitar novo link</Link>
            </Button>
          </div>
        ) : done ? (
          <div className="p-6 rounded-xl bg-emerald-500/10 border border-emerald-500/30 space-y-3">
            <div className="flex items-center gap-2.5 text-emerald-500 font-semibold">
              <CheckCircle2 className="size-5" />
              <span>Senha salva com sucesso!</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Redirecionando você para o painel...
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="password">Nova senha</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Mínimo 6 caracteres"
                  className="h-11 bg-secondary/50 border-border pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirmPassword">Confirmar nova senha</Label>
              <Input
                id="confirmPassword"
                type={showPassword ? "text" : "password"}
                placeholder="Digite a senha novamente"
                className="h-11 bg-secondary/50 border-border"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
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
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <>
                  Salvar nova senha
                  <ArrowRight className="size-4" />
                </>
              )}
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}
