const photoData = [
  ["photo-banner-1", 300, 200, "Yellow wildflowers under a blue sky", "flowers nature", "yellow"],
  ["photo-banner-2", 250, 360, "Portrait in a green forest", "people trees nature", "green"],
  ["photo-banner-3", 500, 375, "Yellow sunflower close-up", "flowers nature garden", "yellow"],
  ["photo-banner-4", 250, 375, "Meadow at sunset", "flowers field nature landscape", "orange"],
  ["photo-banner-5", 360, 240, "Green valley at sunset", "mountains landscape nature", "green"],
  ["photo-banner-6", 360, 248, "Sunlit mountain valley", "mountains landscape nature", "green"],
  ["collection-banner-1", 320, 220, "Red flower close-up", "flowers nature garden", "red"],
  ["collection-banner-3", 500, 280, "Red and teal building with white windows", "architecture city urban", "red"],
  ["collection-banner-4", 240, 280, "Woman in a red outfit", "portrait people fashion", "red"],
  ["card-media-1", 160, 121, "Golden grass in evening light", "field sunset nature", "orange"],
  ["card-media-2", 160, 173, "Tabby cat reaching up", "cats kitten pets animals", "turquoise"],
  ["card-media-3", 160, 160, "Green iguana among leaves", "lizard reptile wildlife animals nature", "green"],
  ["card-media-4", 160, 113, "Tiger resting by a tree", "cats wildlife animals nature", "orange"],
  ["card-media-5", 160, 156, "Dandelion in a green meadow", "flowers field nature garden", "green"],
  ["card-media-6", 160, 209, "Lone tree at sunset", "landscape field nature", "orange"],
  ["card-media-7", 160, 101, "Meal served at a restaurant table", "food dinner dining", "brown"],
  ["card-media-8", 160, 159, "Plates of food on a dining table", "restaurant dinner meal", "brown"],
  ["card-media-9", 160, 234, "Portrait against a blue background", "people person studio", "blue"],
  ["card-media-10", 160, 118, "Smiling person wearing sunglasses", "portrait people fashion", "brown"],
];

const videoData = [
  ["video-banner-1", 480, 360, "Alarm clock on a yellow set", "studio retro objects"],
  ["video-banner-2", 360, 640, "Person posing in a dark outfit", "portrait people fashion"],
  ["video-banner-3", 480, 360, "Retro television on a yellow set", "studio vintage technology"],
  ["video-banner-4", 360, 640, "Train at a subway platform", "city urban transport travel"],
  ["video-banner-5", 640, 360, "Pancakes on a breakfast plate", "food cooking restaurant meal"],
  ["video-banner-6", 480, 360, "Black boots on a yellow set", "fashion footwear studio"],
  ["collection-banner-2", 360, 420, "Person looking out over mountains", "people landscape nature travel"],
  ["collection-banner-5", 640, 360, "Fruit and peppers on a pink background", "food ingredients cooking"],
  ["collection-banner-6", 640, 338, "People dancing in red light", "people music dance nightlife"],
];

const photos = photoData.map(([file, width, height, alt, keywords, color]) => {
  const image = `/assets/images/${file}.jpg`;
  return {
    id: `sample-${file}`, type: "Photo", width, height, alt, keywords, color,
    avg_color: "#252525", source: "sample", src: { original: image, large: image, large2x: image },
  };
});

const videos = videoData.map(([file, width, height, title, keywords]) => ({
  id: `sample-${file}`, type: "Video", width, height, title, keywords, source: "sample",
  image: `/assets/images/video-posters/${file}.jpg`,
  video_files: [{
    width, height, quality: "sd", file_type: "video/mp4", link: `/assets/videos/${file}.mp4`,
  }],
}));

const media = [...photos, ...videos];
const collections = [
  ["nature", "Nature and landscapes", /\bnature\b/],
  ["portraits", "People and portraits", /\bpeople\b/],
  ["food", "Food and dining", /\bfood\b/],
  ["wildlife", "Animals and wildlife", /\banimals\b/],
  ["studio", "Studio and everyday objects", /\bstudio\b/],
].map(([id, title, topic]) => {
  const items = media.filter(({ keywords }) => topic.test(keywords));
  return { id: `sample-${id}`, title, media_count: items.length, items };
});

function paginated(key, items, params) {
  const page = Math.max(1, Number.parseInt(params.get("page"), 10) || 1);
  const perPage = Math.min(80, Math.max(1, Number.parseInt(params.get("per_page"), 10) || 15));
  const start = (page - 1) * perPage;
  return { source: "sample", total_results: items.length, [key]: items.slice(start, start + perPage) };
}

const palette = {
  yellow: [255, 220, 30],
  orange: [230, 125, 45],
  green: [50, 140, 55],
  red: [210, 40, 45],
  turquoise: [65, 185, 180],
  blue: [35, 105, 205],
  brown: [120, 80, 55],
};

function colorGroup(color) {
  if (!/^#[0-9a-f]{6}$/.test(color ?? "")) return color;
  const rgb = color.slice(1).match(/../g).map((part) => Number.parseInt(part, 16));
  const distance = (channels) =>
    channels.reduce((sum, channel, index) => sum + (channel - rgb[index]) ** 2, 0);
  return Object.entries(palette).sort(([, a], [, b]) => distance(a) - distance(b))[0][0];
}

function search(items, params) {
  const words = params.get("query")?.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  const orientation = params.get("orientation");
  const size = params.get("size");
  const color = colorGroup(params.get("color")?.toLowerCase());

  return items.filter((item) => {
    const caption = `${item.alt ?? item.title} ${item.keywords}`.toLowerCase();
    const shape = item.width === item.height ? "square" : item.width > item.height ? "landscape" : "portrait";
    const longest = Math.max(item.width, item.height);
    const itemSize = longest >= 1080 ? "large" : longest >= 720 ? "medium" : "small";

    return words.every((word) => caption.includes(word))
      && (!orientation || orientation === shape)
      && (!size || size === itemSize)
      && (!color || color === item.color);
  });
}

export function readSampleCatalog(route, params) {
  switch (route) {
    case "v1/curated":
      return paginated("photos", photos, params);
    case "v1/search":
      return paginated("photos", search(photos, params), params);
    case "v1/videos/popular":
      return paginated("videos", videos, params);
    case "v1/videos/search":
      return paginated("videos", search(videos, params), params);
    case "v1/collections/featured":
      return paginated("collections", collections.map(({ items, ...collection }) => collection), params);
    default: {
      const id = route.split("/").at(-1);
      if (route.startsWith("v1/photos/")) return photos.find((photo) => photo.id === id);
      if (route.startsWith("v1/videos/videos/")) return videos.find((video) => video.id === id);
      const collection = collections.find((item) => item.id === id);
      return collection && paginated("media", collection.items, params);
    }
  }
}
