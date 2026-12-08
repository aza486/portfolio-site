import { useLanguage } from "../../i18n/context";
import "./HeroSection.css";
import LanguageSwitch from "../shared/LanguageSwitch";

interface HeroSectionProps {
  mobile?: boolean;
  timeline?: number;
  showHello?: boolean;
  showTitle?: boolean;
  showName?: boolean;
}

function HeroSection({
  mobile = false,
  timeline,
  showHello,
  showTitle,
  showName
}: HeroSectionProps) {
  const { t } = useLanguage();

  const helloVisible =
  timeline !== undefined
    ? timeline >= 2
    : showHello;

  const titleVisible =
  timeline
    ? timeline >= 3
    : showTitle;

  const nameVisible =
  timeline
    ? timeline >= 4
    : showName;

  return (
    <div className="hero-section" >
      <div className="hero-name-row">
        <p className={`hero-name cursor-shine cursor-shine--silver ${
          nameVisible
            ? "intro-name show"
            : "intro-name"
        }`}>
        {t("Daniel Podjapolski")}</p>
        {mobile && <LanguageSwitch />}
      </div>

        <h1 className="hero-title">

            <span
                className={
                    helloVisible
                        ? "intro-title cursor-shine cursor-shine--copper show"
                        : "intro-title cursor-shine cursor-shine--copper"
                }
            >
                {t("Hallo")}</span>

            <span
                className={
                    titleVisible
                        ? "intro-title cursor-shine cursor-shine--copper show"
                        : "intro-title cursor-shine cursor-shine--copper"
                }
            >
                {t(", ich bin Designer&Developer")}</span>

        </h1>
    </div>
  );
}

export default HeroSection;
