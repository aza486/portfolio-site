import { useLanguage } from "../../../i18n/context";
import "./ProfileImage.css";
import { useEffect, useState } from "react";

import profile from "../../../assets/profile/profile.webp";
import wave1 from "../../../assets/profile/wave1.webp";
import wave2 from "../../../assets/profile/wave2.webp";

import coffee from "../../../assets/profile/coffee.webp";
import sleeping from "../../../assets/profile/sleeping.webp";
import thinking from "../../../assets/profile/thinking.webp";
import thumbsup from "../../../assets/profile/thumbsup.webp";
import watch from "../../../assets/profile/watch.webp";

interface ProfileImageProps {
  timeline?: number;
}

const images = [
  profile,
  wave1,
  wave2,
];

const idleImages = [
  coffee,
  sleeping,
  thinking,
  thumbsup,
  watch,
];

function ProfileImage({
  timeline,
}: ProfileImageProps) {
  const { t } = useLanguage();

  const visible =
    timeline === undefined
      ? true
      : timeline >= 1;

  const introReady =
    timeline !== undefined &&
    timeline >= 2;

  const [frame, setFrame] = useState(0);
  const [idleImage, setIdleImage] =
    useState<string | null>(null);

  /*
   * PRELOAD
   */
  useEffect(() => {

    const allImages = [
      ...images,
      ...idleImages,
    ];

    allImages.forEach((src) => {
      const img = new Image();
      img.src = src;
    });

  }, []);


  /*
   * INTRO / WINKEN
   */
  useEffect(() => {

    if (timeline !== 2) {
      return;
    }

    const sequence = [
      1, 2,
      1, 2,
      1, 2,
      1, 2,
      0,
    ];

    const timers = sequence.map((image, index) =>
      window.setTimeout(() => {
        setFrame(image);
      }, (index + 1) * 400)
    );

    return () => {
      timers.forEach(clearTimeout);
    };

  }, [timeline]);


  /*
   * IDLE-ANIMATION
   */
  useEffect(() => {

    if (!introReady) {
      return;
    }

    let idleTimer: number | undefined;
    let resetTimer: number | undefined;

    let lastIndex = -1;

    const startIdleAnimation = () => {

      let randomIndex;

      do {
        randomIndex =
          Math.floor(
            Math.random() * idleImages.length
          );
      } while (
        idleImages.length > 1 &&
        randomIndex === lastIndex
      );

      lastIndex = randomIndex;

      setIdleImage(idleImages[randomIndex]);

      /*
       * Gesamte Crossfade-Dauer:
       * 6.6 Sekunden
       */
      resetTimer = window.setTimeout(() => {

        setIdleImage(null);

        idleTimer = window.setTimeout(
          startIdleAnimation,
          15000
        );

      }, 6600);
    };

    /*
     * Erste Idle-Animation nach 15 Sekunden
     */
    idleTimer = window.setTimeout(
      startIdleAnimation,
      15000
    );

    return () => {

      if (idleTimer !== undefined) {
        window.clearTimeout(idleTimer);
      }

      if (resetTimer !== undefined) {
        window.clearTimeout(resetTimer);
      }

    };

  }, [introReady]);


  return (
    <div
      className={`profile-image-wrapper ${
        visible
          ? "profile-image-show"
          : "profile-image-hidden"
      } ${
        introReady && idleImage
          ? "idle-active"
          : ""
      }`}
    >

      {/* Basisbild */}
      <img
        className="profile-image base-image"
        src={images[timeline === 2 ? frame : 0]}
        loading="eager"
        fetchPriority="high"
        alt={t("Daniel Podjapolski")}
      />

      {/* Idle-Bild */}
      {introReady && idleImage && (
        <img
          className="profile-image idle-image"
          src={idleImage}
          loading="eager"
          alt=""
        />
      )}

    </div>
  );
}

export default ProfileImage;
