export function readFavorites() {
  try {
    const stored = JSON.parse(localStorage.getItem("favorite"));
    return { photos: stored?.photos ?? {}, videos: stored?.videos ?? {} };
  } catch {
    return { photos: {}, videos: {} };
  }
}
