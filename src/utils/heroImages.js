const optimizedHeroImages = {
  '/assets/dental_chair.png': '/assets/hero-dental-chair.webp',
  '/assets/client_photo_2.webp': '/assets/hero-operatory.webp',
  '/assets/client_photo_1.webp': '/assets/hero-treatment-suite.webp',
  '/assets/dental-working-2.PNG': '/assets/hero-dental-working.webp',
  '/assets/dental-working-3.jpeg': '/assets/hero-equipment.webp',
  '/assets/IMG_9692.JPG.jpeg': '/assets/hero-consultation.webp'
};

export function getHeroImageUrl(src) {
  return optimizedHeroImages[src] || src;
}
