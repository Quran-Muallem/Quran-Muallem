import { useI18n, type CopyKey } from "@/lib/i18n";
import type { HifdhReason } from "@/lib/hifdhCorrection";

/** v58: how the Sheikh helps in the Hifdh modes (setup of «المراجعة الحرة» and «رفيق الصلاة»). */
export function HifdhRuleNote() {
  const { t } = useI18n();
  return (
    <div className="rounded-2xl sx-chip px-3.5 py-3 text-[0.92rem] leading-relaxed sx-ink" data-hifdh-rules="">
      <p className="font-bold">{t("hifdhRulesTitle")}</p>
      <ul className="mt-1.5 list-disc space-y-1 ps-5 sx-ink-soft">
        <li>{t("hifdhRuleWord")}</li>
        <li>{t("hifdhRuleAyah")}</li>
        <li>{t("hifdhRuleAgain")}</li>
      </ul>
    </div>
  );
}

const REASON: Record<HifdhReason, CopyKey> = {
  missingWord: "hifdhWhyMissingWord",
  skippedAyah: "hifdhWhySkippedAyah",
  wrongWords: "hifdhWhyWrongWords",
  stallInVerse: "hifdhWhyStallInVerse",
  stallNextAyah: "hifdhWhyStallNextAyah",
};

/** «The Sheikh recites …» with why (shown while he recites). */
export function HifdhPromptLine({ reason, className, data }: { reason: HifdhReason | null; className?: string; data: Record<string, string> }) {
  const { t } = useI18n();
  return (
    <p className={className} {...data} data-hifdh-reason={reason ?? undefined}>
      {t("salatPrompting")}{reason ? ` • ${t(REASON[reason])}` : ""}
    </p>
  );
}
