export const DEFAULT_VENUE_IMAGES = [
  "/images/venue1.png",
  "/images/venue2.png",
  "/images/venue3.png",
  "/images/default_venue.png",
];

export const getVenueImage = (url, index = 0) => {
  if (!url || url.includes("image1.jpg") || url.includes("image2.jpg") || url.trim() === "") {
    return DEFAULT_VENUE_IMAGES[Math.abs(index) % DEFAULT_VENUE_IMAGES.length];
  }
  if (url.startsWith("data:image")) {
    return url;
  }
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  if (url.startsWith("/")) {
    return url;
  }
  return `/images/${url}`;
};

export const handleImageError = (e, index = 0) => {
  e.target.onerror = null;
  e.target.src = DEFAULT_VENUE_IMAGES[Math.abs(index) % DEFAULT_VENUE_IMAGES.length];
};
