import { useLanguage } from "../../i18n/context";
import ImpressumView from "../home/ImpressView";

import type { MobileViewState } from "../../types/viewState";

interface ImpressumViewMobileProps {
  onNavigate: (view: MobileViewState) => void;
}

function ImpressumViewMobile({
  onNavigate,
}: ImpressumViewMobileProps) {
  const { t } = useLanguage();

  return (

    <section className="legal-view-mobile view-animation">

      <button
        className="mobile-close"
        aria-label={t("Impressum schließen")}
        onClick={() => onNavigate("home")}
      >
        ✕
      </button>

      <ImpressumView />

    </section>

  );

}

export default ImpressumViewMobile;
