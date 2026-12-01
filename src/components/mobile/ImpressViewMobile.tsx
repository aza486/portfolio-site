import ImpressumView from "../home/ImpressView";

import type { MobileViewState } from "../../types/viewState";

interface ImpressumViewMobileProps {
  onNavigate: (view: MobileViewState) => void;
}

function ImpressumViewMobile({
  onNavigate,
}: ImpressumViewMobileProps) {

  return (

    <section className="legal-view-mobile view-animation">

      <button
        className="mobile-close"
        aria-label="Impressum schließen"
        onClick={() => onNavigate("home")}
      >
        ✕
      </button>

      <ImpressumView />

    </section>

  );

}

export default ImpressumViewMobile;