const MAX_SIDE = 1200;
const MAX_CHARACTERS = 850000;

/** Makes a picture small enough for the website and returns it as text. */
export const shrinkPicture = async (file) => {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    let side = Math.min(MAX_SIDE, Math.max(image.naturalWidth, image.naturalHeight) || MAX_SIDE);
    for (let attempt = 0; attempt < 5; attempt += 1) {
      const scale = side / (Math.max(image.naturalWidth, image.naturalHeight) || side);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round((image.naturalWidth || side) * scale);
      canvas.height = Math.round((image.naturalHeight || side) * scale);
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height);
      const data = canvas.toDataURL('image/webp', 0.86);
      if (data.length <= MAX_CHARACTERS) return data;
      side = Math.round(side * 0.75);
    }
    throw new Error('The picture is too large');
  } finally {
    URL.revokeObjectURL(url);
  }
};
