"use client"

import { useState, useTransition } from "react"
import { useTranslations } from "next-intl"
import { toast } from "sonner"
import { Copy, KeyRound, Plug, Trash2 } from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Separator } from "@/components/ui/separator"
import { Switch } from "@/components/ui/switch"
import { createApiToken, deleteApiToken, updateExternalApiEnabled } from "@/lib/actions"
import type { ApiToken } from "@/lib/data"

const SPEC_PATH = "/api/v1/openapi.json"

export function ExternalApiSettings({ enabled, tokens }: { enabled: boolean; tokens: ApiToken[] }) {
  const t = useTranslations("Settings.externalApi")
  const [isPending, startTransition] = useTransition()
  const [isEnabled, setIsEnabled] = useState(enabled)
  const [name, setName] = useState("")
  const [newToken, setNewToken] = useState<string | null>(null)
  const [tokenToDelete, setTokenToDelete] = useState<ApiToken | null>(null)

  const handleToggle = (checked: boolean) => {
    setIsEnabled(checked)
    startTransition(async () => {
      try {
        await updateExternalApiEnabled(checked)
        toast.success(t("saved"))
      } catch {
        setIsEnabled(!checked)
        toast.error(t("error"))
      }
    })
  }

  const handleCreate = (event: React.FormEvent) => {
    event.preventDefault()
    startTransition(async () => {
      try {
        const result = await createApiToken(name)
        if (!result.success) {
          toast.error(t("error"))
          return
        }
        setNewToken(result.data.token)
        setName("")
      } catch {
        toast.error(t("error"))
      }
    })
  }

  const handleDelete = () => {
    if (!tokenToDelete) return
    const { id } = tokenToDelete
    startTransition(async () => {
      try {
        await deleteApiToken(id)
        toast.success(t("revoked"))
      } catch {
        toast.error(t("error"))
      }
    })
  }

  const copyToken = async () => {
    try {
      // Undefined on plain-HTTP origins; the field stays selectable for manual copying.
      await navigator.clipboard.writeText(newToken ?? "")
      toast.success(t("copied"))
    } catch {
      toast.error(t("copyError"))
    }
  }

  return (
    <>
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Plug className="h-4 w-4 text-primary" />
            <CardTitle className="text-sm font-medium">{t("title")}</CardTitle>
          </div>
          <CardDescription className="text-xs">{t("description")}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5">
              <Label htmlFor="external-api-enabled">{t("enable")}</Label>
              <p className="text-[11px] text-muted-foreground">{t("enableDesc")}</p>
            </div>
            <Switch
              id="external-api-enabled"
              checked={isEnabled}
              disabled={isPending}
              onCheckedChange={handleToggle}
            />
          </div>

          {isEnabled && (
            <>
              <Separator />
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-medium text-foreground">{t("spec")}</p>
                  <p className="break-all font-mono text-[11px] text-muted-foreground">{SPEC_PATH}</p>
                </div>
                <Button variant="outline" size="sm" asChild>
                  <a href={SPEC_PATH} target="_blank" rel="noopener noreferrer">
                    {t("openSpec")}
                  </a>
                </Button>
              </div>
            </>
          )}

          <Separator />
          <form onSubmit={handleCreate} className="space-y-2">
            <Label htmlFor="api-token-name">{t("tokenName")}</Label>
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input
                id="api-token-name"
                value={name}
                maxLength={100}
                placeholder={t("tokenNamePlaceholder")}
                onChange={(e) => setName(e.target.value)}
              />
              <Button type="submit" className="gap-2" disabled={isPending || !name.trim()}>
                <KeyRound className="h-4 w-4" />
                {t("generate")}
              </Button>
            </div>
          </form>

          {tokens.length === 0 ? (
            <p className="text-xs text-muted-foreground">{t("noTokens")}</p>
          ) : (
            <ul className="divide-y rounded-md border">
              {tokens.map((token) => (
                <li key={token.id} className="flex items-center justify-between gap-4 p-3">
                  <div className="min-w-0 space-y-0.5">
                    <p className="break-words text-sm font-medium text-foreground">{token.name}</p>
                    <p className="font-mono text-[11px] text-muted-foreground">{token.prefix}…</p>
                    <p className="text-[11px] text-muted-foreground">
                      {t("created", { date: token.createdAt })} ·{" "}
                      {token.lastUsedAt ? t("lastUsed", { date: token.lastUsedAt }) : t("neverUsed")}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0"
                    disabled={isPending}
                    aria-label={t("revokeLabel", { name: token.name })}
                    onClick={() => setTokenToDelete(token)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Dialog open={newToken !== null} onOpenChange={(open) => !open && setNewToken(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("newTokenTitle")}</DialogTitle>
            <DialogDescription>{t("newTokenDesc")}</DialogDescription>
          </DialogHeader>
          <div className="flex gap-2">
            <Input
              readOnly
              value={newToken ?? ""}
              aria-label={t("newTokenTitle")}
              className="font-mono text-xs"
              onFocus={(e) => e.target.select()}
            />
            <Button variant="outline" size="icon" className="shrink-0" aria-label={t("copy")} onClick={copyToken}>
              <Copy className="h-4 w-4" />
            </Button>
          </div>
          <DialogFooter>
            <Button onClick={() => setNewToken(null)}>{t("done")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={tokenToDelete !== null} onOpenChange={(open) => !open && setTokenToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("revokeTitle")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("revokeDesc", { name: tokenToDelete?.name ?? "" })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              {t("revoke")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}
