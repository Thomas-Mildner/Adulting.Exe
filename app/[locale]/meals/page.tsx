import { DashboardLayout } from "@/components/dashboard-layout"
import { MealsShowcase } from "@/components/meals/meals-showcase"
import { getTranslations } from "next-intl/server"

export const dynamic = "force-dynamic"

export default async function MealsPage() {
  const t = await getTranslations("Meals")
  // Monday = 0 .. Sunday = 6
  const todayIndex = (new Date().getDay() + 6) % 7

  return (
    <DashboardLayout
      title={t("title")}
      subtitle={t("subtitle")}
    >
      <MealsShowcase todayIndex={todayIndex} />
    </DashboardLayout>
  )
}
