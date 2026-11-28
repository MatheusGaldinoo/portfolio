import type { MediaAsset } from '../types/content';
export const media = {
  portrait: { src: '/IMG_20260209_184246.jpeg', alt: 'Apresenta\u00e7\u00e3o de projeto com microfone no palco', width: 4000, height: 2646, available: true },
  teamwork: {
    src: '/media/CampusMobile_20260202-225.jpeg',
    webpSrc: '/media/optimized/campus-equipe-6766.webp',
    alt: 'Equipe trabalhando em conjunto no Campus Mobile',
    width: 6766, height: 4386, available: true, position: '61% 38%',
  },
  medal: { src: '/media/medalha-opi.jpg', alt: 'Cerimônia de premiação da Olimpíada Paraibana de Informática', width: 1220, height: 1896, available: true, position: '50% 50%' },
  twinpulse: { src: '/Captura de tela de 2026-11-16 15-50-15.png', alt: 'TwinPulse: análise e pré-processamento de dados', width: 1851, height: 932, available: true },
} satisfies Record<string, MediaAsset>;
export const videos = { beethere: '/media/v5 (final) - BeeThere Apresentation(1).mp4' };
