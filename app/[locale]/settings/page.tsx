import { DashboardLayout } from "@/components/dashboard-layout"
import {
  NotificationSettings,
  DataSettings,
  AboutSettings
} from "@/components/settings/settings-panel"
import { HeatingSettings } from "@/components/settings/heating-settings"
import { LanguageSwitcher } from "@/components/settings/language-switcher"
import { ThemeSettings } from "@/components/settings/theme-settings"
import { WasteTypeSettings } from "@/components/settings/waste-type-settings"
import { HouseholdMembersSettings } from "@/components/settings/household-members-settings"
import { ModuleSettings } from "@/components/settings/module-settings"
import { UtilityCsvImport } from "@/components/settings/utility-csv-import"
import { ExternalApiSettings } from "@/components/settings/external-api-settings"
import { getApiTokens, getAppConfig, getWasteTypes, getPersons } from "@/lib/actions"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Bell, FileUp, Home, Layers, Shield } from "lucide-react"
import { getTranslations } from "next-intl/server"

export const dynamic = "force-dynamic"

export default async function SettingsPage() {
  const [appConfig, wasteTypes, persons, apiTokens, t] = await Promise.all([
    getAppConfig(),
    getWasteTypes(),
    getPersons(),
    getApiTokens(),
    getTranslations("Settings")
  ])

  return (
    <DashboardLayout
      title={t("title")}
      subtitle={t("subtitle")}
    >
      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="h-auto flex-wrap justify-start">
          <TabsTrigger value="general" className="gap-2">
            <Bell className="h-4 w-4" />
            {t("general")}
          </TabsTrigger>
          <TabsTrigger value="household" className="gap-2">
            <Home className="h-4 w-4" />
            {t("household")}
          </TabsTrigger>
          <TabsTrigger value="modules" className="gap-2">
            <Layers className="h-4 w-4" />
            {t("modulesTab")}
          </TabsTrigger>
          <TabsTrigger value="import" className="gap-2">
            <FileUp className="h-4 w-4" />
            {t("importTab")}
          </TabsTrigger>
          <TabsTrigger value="system" className="gap-2">
            <Shield className="h-4 w-4" />
            {t("system")}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6 max-w-2xl animate-in fade-in-50 duration-500">
          <ThemeSettings />
          <LanguageSwitcher />
          <NotificationSettings />
        </TabsContent>

        <TabsContent value="household" className="space-y-6 animate-in fade-in-50 duration-500">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <div className="md:col-span-1">
              <HouseholdMembersSettings initialPersons={persons} />
            </div>
            <div className="md:col-span-1">
              <HeatingSettings currentType={appConfig.heatingType} />
            </div>
            <div className="md:col-span-1">
              <WasteTypeSettings initialTypes={wasteTypes} />
            </div>
          </div>
        </TabsContent>

        <TabsContent value="modules" className="space-y-6 max-w-2xl animate-in fade-in-50 duration-500">
          <ModuleSettings disabledModules={appConfig.disabledModules} />
        </TabsContent>

        <TabsContent value="import" className="space-y-6 animate-in fade-in-50 duration-500">
          <UtilityCsvImport />
        </TabsContent>

        <TabsContent value="system" className="space-y-6 max-w-2xl animate-in fade-in-50 duration-500">
          <ExternalApiSettings enabled={appConfig.externalApiEnabled} tokens={apiTokens} />
          <DataSettings />
          <AboutSettings />
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  )
}
