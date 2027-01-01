"use client"

import { useTranslations } from "next-intl"
import { ArrowUpRight, Clock, Users } from "lucide-react"
import { cn } from "@/lib/utils"

const DAY_KEYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const

type WeeklyPlanPreviewProps = {
  todayIndex: number
  appUrl: string
}

/**
 * Renders a localized, theme-aware sample weekly meal plan preview card for 7-meals.
 */
export function WeeklyPlanPreview({ todayIndex, appUrl }: WeeklyPlanPreviewProps) {
  const t = useTranslations("Meals")

  return (
    <div className="w-full rounded-xl border bg-card shadow-sm overflow-hidden">
      {/* Browser/app chrome bar */}
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b bg-muted/40">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex items-center gap-1 shrink-0" aria-hidden="true">
            <span className="h-2 w-2 rounded-full bg-border" />
            <span className="h-2 w-2 rounded-full bg-border" />
            <span className="h-2 w-2 rounded-full bg-border" />
          </div>
          <span className="font-mono text-[11px] text-muted-foreground truncate">
            7-meals.vercel.app
          </span>
        </div>
        <span className="bg-success/10 text-success text-[11px] font-medium px-2 py-0.5 rounded-full shrink-0">
          {t("preview.plannedCount")}
        </span>
      </div>

      {/* Weekly meal rows */}
      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {t("preview.header")}
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
            <Users className="h-3 w-3" aria-hidden="true" />
            {t("preview.sharedBadge")}
          </span>
        </div>

        <ul role="list" className="space-y-1.5">
          {DAY_KEYS.map((day, index) => {
            const isToday = index === todayIndex

            return (
              <li
                key={day}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg border px-3 py-2 transition-colors",
                  isToday
                    ? "border-primary/25 bg-primary/5"
                    : "border-transparent bg-muted/30 hover:bg-muted/60"
                )}
              >
                <span
                  className={cn(
                    "w-9 shrink-0 font-mono text-xs font-medium",
                    isToday ? "text-primary" : "text-muted-foreground"
                  )}
                >
                  {t(`preview.days.${day}.short`)}
                </span>
                <span className="text-xs sm:text-sm font-medium text-foreground truncate flex-1">
                  {t(`preview.days.${day}.meal`)}
                </span>
                {isToday && (
                  <span className="bg-primary/10 text-primary text-[10px] font-semibold px-1.5 py-0.5 rounded shrink-0">
                    {t("preview.today")}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground tabular-nums shrink-0">
                  <Clock className="h-3 w-3 hidden sm:inline" aria-hidden="true" />
                  {t(`preview.days.${day}.duration`)}
                </span>
              </li>
            )
          })}
        </ul>
      </div>

      {/* Preview footer */}
      <div className="px-4 py-2.5 border-t bg-muted/20 flex items-center justify-between gap-2">
        <span className="text-[11px] text-muted-foreground truncate">
          {t("preview.footerHint")}
        </span>
        <a
          href={appUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline shrink-0"
        >
          {t("preview.launch")}
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  )
}
