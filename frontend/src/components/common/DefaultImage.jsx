import { useState } from "react";

import defaultAvatar from "../../assets/images/default-avatar.svg";
import defaultPoster from "../../assets/images/default-poster.svg";
import defaultBanner from "../../assets/images/default-banner.svg";
import defaultArtist from "../../assets/images/default-artist.svg";

const fallbackImages = {
  avatar: defaultAvatar,
  poster: defaultPoster,
  banner: defaultBanner,
  artist: defaultArtist,
};

function DefaultImage({
  src,
  type = "poster",
  alt = "Eventify image",
  className = "",
}) {
  const [imageError, setImageError] = useState(false);

  const fallback = fallbackImages[type] || defaultPoster;

  return (
    <img
      src={src && !imageError ? src : fallback}
      alt={alt}
      className={className}
      onError={() => setImageError(true)}
    />
  );
}

export default DefaultImage;
