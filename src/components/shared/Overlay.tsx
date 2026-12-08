import { useLanguage } from "../../i18n/context";
import { useEffect } from "react";
import "./Overlay.css";

interface OverlayProps {
  children: React.ReactNode;
  onClose: () => void;

  size?: "portfolio" | "contact" | "legal";
}

function Overlay({
  children,
  onClose,
  size = "portfolio",
}: OverlayProps) {
  const { t } = useLanguage();

  useEffect(() => {
    const handleKeyDown = (
      event: KeyboardEvent
    ) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [onClose]);

  return (
      <div
        className="overlay-backdrop"
        onClick={() => {
          console.log("BACKDROP CLICK");
          onClose();
        }}
      >
      <div
        className={`overlay-content overlay-${size} view-animation`}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="overlay-close"
          onClick={onClose}
          aria-label={t("Overlay schließen")}
        >
          ✕
        </button>

        {children}
      </div>
    </div>
  );
}

export default Overlay;
