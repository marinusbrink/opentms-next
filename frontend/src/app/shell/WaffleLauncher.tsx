import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Grip, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { APPS } from "@/app/apps.config";
import { useAppFeatures } from "@/app/app-features";
import { useIsGrantedChecker } from "@/lib/auth/permissions";
import { useL } from "@/lib/i18n/LocalizationProvider";

/* The office-suite app launcher: waffle button top-left, opening a panel with a search box and the app
 * tiles. The tile list comes exclusively from apps.config.ts; an app with a
 * requiredPermission shows only when it is granted (UI-PERM-002: hide, never disable), and an app whose
 * feature is off, or whose navigation nodes are all off, is not shown ("App features", tenants-and-editions.md). */
/** No requirement, or at least one of the listed permissions granted. */
function hasAnyPermission(required: string | readonly string[] | undefined, isGranted: (policy: string) => boolean) {
  if (required == null) return true;
  return (typeof required === "string" ? [required] : required).some(isGranted);
}

export function WaffleLauncher() {
  const { t } = useL();
  const [open, setOpen] = useState(false);
  const isGranted = useIsGrantedChecker();
  const features = useAppFeatures();
  const [query, setQuery] = useState("");
  const apps = APPS.filter(
    (app) => hasAnyPermission(app.requiredPermission, isGranted) && features.isAppEnabled(app),
  );
  const needle = query.trim().toLowerCase();
  const shown = needle ? apps.filter((app) => t(app.nameKey).toLowerCase().includes(needle)) : apps;

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setQuery("");
      }}
    >
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("Shell:AppLauncher")}
            className="size-12 rounded-none text-app-bar-foreground hover:bg-app-bar-foreground/10 hover:text-app-bar-foreground"
          >
            <Grip className="size-5" />
          </Button>
        }
      />
      <PopoverContent align="start" sideOffset={4} className="w-md rounded-xl p-4 shadow-xl">
        <label className="flex h-9 items-center gap-2 rounded-md bg-muted px-3 text-sm text-muted-foreground">
          <Search className="size-4 shrink-0" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("Shell:FindApps")}
            aria-label={t("Shell:FindApps")}
            className="min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
          />
        </label>
        <div className="mt-3 grid grid-cols-4 gap-1">
          {shown.map((app) => (
            <Link
              key={app.id}
              to={app.path}
              onClick={() => setOpen(false)}
              className="flex flex-col items-center gap-2 rounded-lg px-1 py-3 text-center hover:bg-accent"
            >
              <span
                className={`flex size-11 items-center justify-center rounded-xl text-white shadow-sm ${app.tileClass}`}
              >
                <app.icon className="size-5" />
              </span>
              <span className="text-label leading-tight">{t(app.nameKey)}</span>
            </Link>
          ))}
        </div>
        {shown.length === 0 && <p className="px-1 py-6 text-center text-sm text-muted-foreground">{t("Shell:NoAppsFound")}</p>}
      </PopoverContent>
    </Popover>
  );
}
