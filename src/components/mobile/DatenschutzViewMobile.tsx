import { useLanguage } from "../../i18n/context";
import DatenschutzView from "../home/DatenschutzView";

import type { MobileViewState } from "../../types/viewState";

interface DatenschutzViewMobileProps {
  onNavigate: (view: MobileViewState) => void;
}

function DatenschutzViewMobile({
  onNavigate,
}: DatenschutzViewMobileProps) {
  const { t } = useLanguage();

  return (

    <section className="legal-view-mobile view-animation">

      <button
        className="mobile-close"
        aria-label={t("Datenschutz schließen")}
        onClick={() => onNavigate("home")}
      >
        ✕
      </button>

      <DatenschutzView />

    </section>

  );

}

export default DatenschutzViewMobile;
