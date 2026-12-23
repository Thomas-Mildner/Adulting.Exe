"use client"

import { useEffect, useRef, useState } from "react"
import { useTranslations } from "next-intl"
import QRCode from "react-qr-code"
import { toast } from "sonner"
import {
  CalendarDays,
  Check,
  Copy,
  ExternalLink,
  QrCode,
  Sparkles,
  Users,
  Utensils,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { WeeklyPlanPreview } from "@/components/meals/weekly-plan-preview"
import { cn } from "@/lib/utils"

const MEALS_APP_URL = "https://7-meals.vercel.app/"

type MealsShowcaseProps = {
  todayIndex: number
}

/**
 * Companion showcase for the external 7-meals weekly meal planning application.
 */
export function MealsShowcase({ todayIndex }: MealsShowcaseProps) {
  const t = useTranslations("Meals")
  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
    }
  }, [])

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(MEALS_APP_URL)
      setCopied(true)
      toast.success(t("linkCopied"))
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = setTimeout(() => {
        setCopied(false)
      }, 2000)
    } catch {
      toast.error(t("linkCopyError"))
    }
  }

  const features = [
    {
      key: "weekly",
      title: t("features.weeklyTitle"),
      description: t("features.weeklyDesc"),
      icon: CalendarDays,
      accent: "bg-primary/10 text-primary",
    },
    {
      key: "share",
      title: t("features.shareTitle"),
      description: t("features.shareDesc"),
      icon: Users,
      accent: "bg-success/10 text-success",
    },
    {
      key: "variety",
      title: t("features.varietyTitle"),
      description: t("features.varietyDesc"),
      icon: Sparkles,
      accent: "bg-chart-3/10 text-chart-3",
    },
  ]

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Card className="overflow-hidden border bg-card">
        <div className="grid grid-cols-1 lg:grid-cols-12">
          <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div>
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
                  <Utensils className="h-5 w-5" aria-hidden="true" />
                </div>
                <Badge variant="secondary" className="font-medium">
                  {t("badge")}
                </Badge>
              </div>

              <h2 className="mt-5 text-2xl sm:text-3xl font-semibold tracking-tight text-foreground text-balance">
                {t("headline")}
              </h2>

              <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
                {t("description")}
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex flex-wrap items-center gap-2.5">
                <Button asChild size="lg">
                  <a
                    href={MEALS_APP_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t("openApp")}
                    <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
                  </a>
                </Button>

                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="lg">
                      <QrCode className="mr-2 h-4 w-4" aria-hidden="true" />
                      {t("openOnMobile")}
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                      <DialogTitle>{t("qrDialogTitle")}</DialogTitle>
                      <DialogDescription>
                        {t("qrDialogDescription")}
                      </DialogDescription>
                    </DialogHeader>
                    <div className="flex flex-col items-center justify-center py-4 space-y-4">
                      <div className="bg-white p-4 rounded-xl border inline-flex mx-auto">
                        <QRCode value={MEALS_APP_URL} size={184} />
                      </div>
                      <a
                        href={MEALS_APP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-xs text-muted-foreground hover:text-primary hover:underline break-all text-center"
                      >
                        {MEALS_APP_URL}
                      </a>
                    </div>
                  </DialogContent>
                </Dialog>

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-11 w-11"
                  onClick={handleCopyLink}
                  aria-label={t("copyLink")}
                  title={t("copyLink")}
                >
                  {copied ? (
                    <Check className="h-4 w-4 text-success" aria-hidden="true" />
                  ) : (
                    <Copy className="h-4 w-4" aria-hidden="true" />
                  )}
                </Button>
              </div>

              <p className="text-xs text-muted-foreground">
                {t("openAppSubtitle")} · <span className="font-mono">7-meals.vercel.app</span>
              </p>
            </div>
          </div>

          <div className="lg:col-span-6 bg-muted/40 border-t lg:border-t-0 lg:border-l p-5 sm:p-6 flex items-center justify-center">
            <WeeklyPlanPreview todayIndex={todayIndex} appUrl={MEALS_APP_URL} />
          </div>
        </div>
      </Card>

      <div className="grid gap-4 grid-cols-1 md:grid-cols-3">
        {features.map((feature) => (
          <Card key={feature.key}>
            <CardContent className="p-5">
              <div className="flex items-start gap-3.5">
                <div
                  className={cn(
                    "h-9 w-9 rounded-lg flex items-center justify-center shrink-0",
                    feature.accent
                  )}
                >
                  <feature.icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div className="space-y-1 min-w-0">
                  <h3 className="text-sm font-semibold text-foreground leading-snug">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
