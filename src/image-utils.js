// Outils partagés : décodage d'image et bandeau d'erreur.

// Décode un fichier image et le réduit pour que son plus grand côté fasse au plus maxSide px.
// Renvoie un canvas. L'orientation EXIF (photos de téléphone) est respectée.
export async function decodeImage(file, maxSide = 1600) {
  const src = await loadSource(file);
  const sw = src.width;
  const sh = src.height;
  if (!sw || !sh) throw new Error('image vide ou illisible');
  const k = Math.min(1, maxSide / Math.max(sw, sh));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(sw * k));
  c.height = Math.max(1, Math.round(sh * k));
  c.getContext('2d', { willReadFrequently: true }).drawImage(src, 0, 0, c.width, c.height);
  if (src.close) src.close();
  return c;
}

async function loadSource(file) {
  if (typeof createImageBitmap === 'function') {
    try {
      return await createImageBitmap(file, { imageOrientation: 'from-image' });
    } catch {
      // navigateur ancien ou option non gérée : on retente via <img>
    }
  }
  return loadViaImgElement(file);
}

function loadViaImgElement(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(wrapImg(img));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('format non reconnu' + (file.type ? ` (${file.type})` : '')));
    };
    img.src = url;
  });
}

// Un <img> chargé se dessine directement ; on expose juste width/height naturels.
function wrapImg(img) {
  img.width = img.naturalWidth;
  img.height = img.naturalHeight;
  return img;
}

export function showError(msg) {
  const el = document.getElementById('err');
  if (!el) {
    console.error(msg);
    return;
  }
  el.textContent = msg;
  el.hidden = false;
  el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

export function clearError() {
  const el = document.getElementById('err');
  if (el) {
    el.textContent = '';
    el.hidden = true;
  }
}
