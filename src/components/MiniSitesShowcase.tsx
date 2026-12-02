import { useState, useEffect, useRef, type CSSProperties } from 'react';
import { WHATSAPP_ORDER_URL } from '../types';

/* ============================================================================
   CONFIGURAÇÃO DOS VÍDEOS (MOCKUPS + CARROSSEL DE 3 CELULARES)
   ============================================================================ */

/**
 * Vídeo exibido em loop de 5 segundos nos mockups de computador e celular.
 */
const HERO_DEMO_VIDEO_SRC =
  '/assets/aistudio/Screenrecorder-2026-12-02-09-33-08-176_eb2adb46.mp4';
const HERO_LOOP_SECONDS = 5;

/**
 * 3 celulares do carrossel de Biosites em vídeo.
 * No próximo prompt, basta substituir os caminhos `videoSrc`, `title` e `category`
 * pelos 3 vídeos enviados. Enquanto isso, cada celular já pré-visualiza um trecho
 * diferente do vídeo atual para você validar o layout e o movimento.
 */
export interface CarouselVideoItem {
  id: string;
  title: string;
  category: string;
  videoSrc: string;
  loopStart: number;
  loopEnd: number;
}

const CAROUSEL_VIDEOS: CarouselVideoItem[] = [
  {
    id: 'biosite-video-1',
    title: 'Cosa Nostra Barbearia',
    category: 'Barbearia · Vídeo 01',
    videoSrc: HERO_DEMO_VIDEO_SRC,
    loopStart: 0,
    loopEnd: 5,
  },
  {
    id: 'biosite-video-2',
    title: 'Biosite em Vídeo 02',
    category: 'Aguardando vídeo 02',
    videoSrc: HERO_DEMO_VIDEO_SRC,
    loopStart: 5,
    loopEnd: 10,
  },
  {
    id: 'biosite-video-3',
    title: 'Biosite em Vídeo 03',
    category: 'Aguardando vídeo 03',
    videoSrc: HERO_DEMO_VIDEO_SRC,
    loopStart: 10,
    loopEnd: 15,
  },
];

/* ============================================================================
   COMPONENTE: LoopingDemoVideo (reprodução em loop controlado por trecho)
   ============================================================================ */
interface LoopingDemoVideoProps {
  src: string;
  startTime?: number;
  endTime?: number;
  fullPlayback?: boolean;
  className?: string;
  ariaLabel: string;
}

function LoopingDemoVideo({
  src,
  startTime = 0,
  endTime = HERO_LOOP_SECONDS,
  fullPlayback = false,
  className = '',
  ariaLabel,
}: LoopingDemoVideoProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion && !fullPlayback) {
      video.pause();
      return;
    }

    const startPlayback = () => {
      const targetStart = fullPlayback ? 0 : startTime;
      if (targetStart > 0 && video.duration > targetStart) {
        video.currentTime = targetStart;
      }
      video.play().catch(() => {
        // Ignora bloqueios silenciosos de autoplay do navegador
      });
    };

    const handleTimeUpdate = () => {
      if (fullPlayback) return;
      const limit = video.duration ? Math.min(endTime, video.duration - 0.1) : endTime;
      if (video.currentTime >= limit || video.currentTime < startTime - 0.25) {
        video.currentTime = startTime;
        if (video.paused) {
          video.play().catch(() => {});
        }
      }
    };

    video.addEventListener('loadedmetadata', startPlayback);
    video.addEventListener('timeupdate', handleTimeUpdate);

    if (video.readyState >= 1) {
      startPlayback();
    }

    return () => {
      video.removeEventListener('loadedmetadata', startPlayback);
      video.removeEventListener('timeupdate', handleTimeUpdate);
    };
  }, [src, startTime, endTime, fullPlayback]);

  return (
    <video
      ref={videoRef}
      src={src}
      autoPlay
      muted
      playsInline
      loop
      preload="auto"
      aria-label={ariaLabel}
      className={className}
    />
  );
}

/* ============================================================================
   COMPONENTE: Marquee (faixa laranja inclinada -2deg com rolagem infinita)
   ============================================================================ */
interface MarqueeProps {
  text: string;
}

export function Marquee({ text }: MarqueeProps) {
  const ribbonItems = [
    { icon: '💈', label: 'BARBEARIA' },
    { icon: '🍺', label: 'BAR' },
    { icon: '🦷', label: 'CLÍNICA' },
    { icon: '🏋️', label: 'ACADEMIA' },
    { icon: '🍽️', label: 'RESTAURANTE' },
  ];

  return (
    <div className="relative w-full overflow-hidden pt-4 pb-6 my-6 sm:my-10">
      <p className="text-center font-mono-label text-[11px] sm:text-xs font-semibold uppercase tracking-[0.26em] text-[#A8A29E] mb-4">
        FAÇO SITES PARA:
      </p>

      <div
        className="-mx-6 sm:-mx-10 -rotate-2 py-3.5 shadow-[0_14px_40px_rgba(249,115,22,0.3)] border-y border-[#FDBA74]/35"
        style={{
          background: 'linear-gradient(90deg, #EA580C 0%, #F97316 50%, #EA580C 100%)',
        }}
      >
        <div className="flex w-max animate-marquee-ribbon">
          {[0, 1].map((dup) => (
            <div
              key={dup}
              aria-hidden={dup === 1}
              className="flex items-center shrink-0 font-display text-sm sm:text-base font-extrabold uppercase tracking-[0.14em] text-white whitespace-nowrap"
            >
              <span className="sr-only">{text}</span>
              {[0, 1].map((rep) => (
                <div key={rep} className="flex items-center">
                  {ribbonItems.map((item) => (
                    <span key={`${rep}-${item.label}`} className="inline-flex items-center">
                      <span className="px-4 inline-flex items-center gap-2">
                        <span aria-hidden="true">{item.icon}</span>
                        <span>{item.label}</span>
                      </span>
                      <span
                        aria-hidden="true"
                        className="w-1.5 h-1.5 bg-white/55 inline-block mx-1"
                      />
                    </span>
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================================
   COMPONENTE: EditorOverlay (Simulação de editor ao vivo em CSS puro)
   ============================================================================ */
interface EditorOverlayProps {
  delaySeconds?: number;
}

const EDITOR_BOXES = [
  {
    label: 'Marca',
    color: '#EC4899', // rosa
    glow: 'rgba(236, 72, 153, 0.55)',
    animClass: 'animate-editor-box-1',
    positionClass: 'top-[14%] left-[9%] right-[9%] h-[13%]',
  },
  {
    label: 'Cores',
    color: '#8B5CF6', // roxo
    glow: 'rgba(139, 92, 246, 0.58)',
    animClass: 'animate-editor-box-2',
    positionClass: 'top-[32%] left-[9%] right-[9%] h-[15%]',
  },
  {
    label: 'Conteúdo',
    color: '#22C55E', // verde
    glow: 'rgba(34, 197, 94, 0.55)',
    animClass: 'animate-editor-box-3',
    positionClass: 'top-[53%] left-[7%] right-[7%] h-[16%]',
  },
  {
    label: 'Link',
    color: '#0EA5E9', // azul
    glow: 'rgba(14, 165, 233, 0.58)',
    animClass: 'animate-editor-box-4',
    positionClass: 'top-[72%] left-[7%] right-[7%] h-[16%]',
  },
];

export function EditorOverlay({ delaySeconds = 0 }: EditorOverlayProps) {
  const delayStyle: CSSProperties =
    delaySeconds !== 0 ? { animationDelay: `${delaySeconds}s` } : {};

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 pointer-events-none z-20 overflow-hidden rounded-[31px]"
    >
      {EDITOR_BOXES.map((box) => (
        <div
          key={box.label}
          className={`absolute ${box.positionClass} ${box.animClass}`}
          style={{
            border: `2px solid ${box.color}`,
            boxShadow: `0 0 18px ${box.glow}, inset 0 0 10px ${box.glow}`,
            ...delayStyle,
          }}
        >
          {/* 4 cantos quadrados coloridos */}
          <span
            className="absolute -top-[4px] -left-[4px] w-[7px] h-[7px]"
            style={{ backgroundColor: box.color }}
          />
          <span
            className="absolute -top-[4px] -right-[4px] w-[7px] h-[7px]"
            style={{ backgroundColor: box.color }}
          />
          <span
            className="absolute -bottom-[4px] -left-[4px] w-[7px] h-[7px]"
            style={{ backgroundColor: box.color }}
          />
          <span
            className="absolute -bottom-[4px] -right-[4px] w-[7px] h-[7px]"
            style={{ backgroundColor: box.color }}
          />

          {/* Etiqueta arredondada colada */}
          <span
            className="absolute -bottom-3 right-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-white leading-tight shadow-lg tracking-wide"
            style={{
              backgroundColor: box.color,
              boxShadow: `0 4px 12px ${box.glow}`,
            }}
          >
            {box.label}
          </span>
        </div>
      ))}

      {/* Cursor SVG em loop via transform */}
      <div
        className="absolute inset-0 pointer-events-none animate-editor-cursor"
        style={delayStyle}
      >
        <svg
          className="w-6 h-6 drop-shadow-[0_4px_10px_rgba(0,0,0,0.85)]"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M4.5 3.5L19.5 11.2L12.6 13.4L10.4 20.5L4.5 3.5Z"
            fill="#F97316"
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
  );
}

/* ============================================================================
   COMPONENTE: PhoneMock (moldura de celular tocando vídeo do Biosite)
   ============================================================================ */
interface PhoneMockProps {
  item: CarouselVideoItem;
  showEditor?: boolean;
  fullPlayback?: boolean;
  editorDelay?: number;
  className?: string;
}

export function PhoneMock({
  item,
  showEditor = false,
  fullPlayback = false,
  editorDelay = 0,
  className = '',
}: PhoneMockProps) {
  return (
    <div
      className={`relative rounded-[40px] p-[7px] bg-[#161315] border-[2px] border-[#332724] shadow-[0_24px_56px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.1)] ${className}`}
    >
      {/* Tela interna com o vídeo do Biosite */}
      <div className="relative w-full h-full rounded-[32px] overflow-hidden bg-[#0A0A0A]">
        {/* Notch discreto */}
        <div
          aria-hidden="true"
          className="absolute top-2 left-1/2 -translate-x-1/2 z-30 w-16 h-3.5 rounded-full bg-black/75 backdrop-blur-sm pointer-events-none"
        />

        {/* Vídeo com recorte limpo que remove barra superior/inferior do Android */}
        <div className="relative w-full h-full overflow-hidden pointer-events-none">
          <LoopingDemoVideo
            src={item.videoSrc}
            startTime={item.loopStart}
            endTime={item.loopEnd}
            fullPlayback={fullPlayback}
            ariaLabel={`Vídeo de demonstração: ${item.title}`}
            className="absolute left-0 w-full h-[123%] -top-[15.5%] object-cover pointer-events-none"
          />
        </div>

        {/* Camada do editor ao vivo (somente no carrossel) */}
        {showEditor && <EditorOverlay delaySeconds={editorDelay} />}
      </div>
    </div>
  );
}

/* ============================================================================
   COMPONENTE: PhoneModal (Modal em tela cheia ao tocar em um dos 3 celulares)
   ============================================================================ */
interface PhoneModalProps {
  item: CarouselVideoItem | null;
  onClose: () => void;
}

export function PhoneModal({ item, onClose }: PhoneModalProps) {
  useEffect(() => {
    if (!item) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Prévia em vídeo em tamanho real de ${item.title}`}
      onClick={onClose}
      className="fixed inset-0 z-[70] flex flex-col items-center justify-center p-4 bg-black/85 backdrop-blur-[8px]"
    >
      {/* Cabeçalho do Modal + Botão X laranja */}
      <div
        className="w-full max-w-[330px] flex items-center justify-between mb-3 px-1"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <p className="font-mono-label text-[10px] uppercase tracking-[0.18em] text-[#F97316]">
            Prévia em tamanho real
          </p>
          <h3 className="font-display text-sm font-bold text-white truncate">{item.title}</h3>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar prévia"
          className="w-10 h-10 rounded-full bg-[#F97316] hover:bg-[#FB923C] text-[#0A0A0A] font-bold flex items-center justify-center shadow-[0_0_20px_rgba(249,115,22,0.45)] active:scale-95 transition-transform cursor-pointer shrink-0"
        >
          <svg
            className="w-5 h-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>
      </div>

      {/* Celular grande e centralizado rodando o vídeo completo sem editor */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="animate-modal-phone-zoom w-full max-w-[325px] h-[min(76vh,630px)]"
      >
        <PhoneMock item={item} showEditor={false} fullPlayback={true} className="w-full h-full" />
      </div>

      <div
        className="mt-4 w-full max-w-[325px] flex flex-col items-center gap-2"
        onClick={(e) => e.stopPropagation()}
      >
        <a
          href={WHATSAPP_ORDER_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-[#F97316] hover:bg-[#FB923C] text-[#0A0A0A] font-display font-extrabold text-xs sm:text-sm shadow-lg active:scale-[0.98] transition-all"
        >
          <span>Quero um Biosite nesse estilo</span>
          <span aria-hidden="true">→</span>
        </a>
        <p className="text-[11px] text-[#A8A29E] text-center">
          Toque fora ou pressione ESC para fechar
        </p>
      </div>
    </div>
  );
}

/* ============================================================================
   SEÇÃO PRINCIPAL: MiniSitesShowcase (Vitrine Completa BiositesAI)
   ============================================================================ */
export default function MiniSitesShowcase() {
  const [selectedVideo, setSelectedVideo] = useState<CarouselVideoItem | null>(null);

  return (
    <section
      id="vitrine-mini-sites"
      className="relative py-14 sm:py-22 overflow-hidden text-white"
      style={{
        background: 'linear-gradient(180deg, #1F1108 0%, #0A0A0A 36%, #0A0A0A 100%)',
      }}
    >
      {/* Brilho ambiente âmbar suave no topo */}
      <div
        aria-hidden="true"
        className="absolute -top-24 left-1/2 -translate-x-1/2 w-[520px] h-[280px] rounded-full bg-[#F97316] opacity-15 blur-[110px] pointer-events-none"
      />

      <div className="relative z-10 container mx-auto max-w-6xl px-4 sm:px-6">
        {/* 1. Etiqueta Mono + 2. Título */}
        <div className="text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <span className="font-mono-label inline-block text-[11px] sm:text-xs font-semibold uppercase tracking-[0.26em] text-[#F97316] mb-3">
            VEJA NA PRÁTICA
          </span>

          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white leading-[1.1] tracking-[-0.025em] text-balance">
            Mini sites que parecem{' '}
            <span className="font-serif-editorial italic font-normal text-[#F97316] tracking-normal text-[2.35rem] sm:text-[3.1rem] md:text-[3.6rem]">
              apps
            </span>
          </h2>

          {/* Destaques rápidos */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <span
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-white"
              style={{
                backgroundColor: 'rgba(249, 115, 22, 0.08)',
                border: '1px solid rgba(249, 115, 22, 0.25)',
              }}
            >
              <span aria-hidden="true">⭐</span>
              <span>Avaliações do Google</span>
            </span>
            <span
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs sm:text-sm font-semibold text-white"
              style={{
                backgroundColor: 'rgba(249, 115, 22, 0.08)',
                border: '1px solid rgba(249, 115, 22, 0.25)',
              }}
            >
              <span aria-hidden="true">🤝</span>
              <span>Sem fidelidade</span>
            </span>
          </div>
        </div>

        {/* ====================================================================
            3. MOCKUP DE NOTEBOOK + CELULAR COM VÍDEO EM LOOP DE 5 SEGUNDOS
            ==================================================================== */}
        <div className="relative mx-auto max-w-[700px] pb-6 sm:pb-8 pr-2 sm:pr-8 mb-8 sm:mb-10">
          {/* Moldura de Notebook (CSS puro) */}
          <div className="w-full">
            <div className="relative rounded-t-[18px] sm:rounded-t-[24px] bg-[#161210] border-[2px] border-[#3B2B22] p-2 sm:p-3 shadow-[0_28px_70px_rgba(0,0,0,0.85)]">
              <div className="flex justify-center mb-1.5 sm:mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#3F332C]" />
              </div>

              <div className="w-full aspect-[16/10] rounded-[10px] sm:rounded-[14px] overflow-hidden bg-[#0A0808] border border-white/10 flex flex-col">
                <div className="h-5 sm:h-6 px-2.5 sm:px-3 bg-[#14100E] border-b border-white/[0.08] flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#EF4444]/80" />
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#F59E0B]/80" />
                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-[#22C55E]/80" />
                  </div>
                  <div className="px-2.5 py-0.5 rounded-full bg-white/[0.06] text-[8px] sm:text-[9px] font-mono-label text-[#A8A29E] tracking-wide">
                    biositesai.com.br
                  </div>
                  <div className="w-6" />
                </div>

                <div className="relative flex-1 w-full overflow-hidden bg-[#0A0808] flex items-center justify-center">
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 overflow-hidden opacity-35 blur-2xl scale-125 pointer-events-none"
                  >
                    <LoopingDemoVideo
                      src={HERO_DEMO_VIDEO_SRC}
                      startTime={0}
                      endTime={HERO_LOOP_SECONDS}
                      ariaLabel=""
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="relative z-10 h-full w-[58%] sm:w-[46%] mr-[18%] sm:mr-[14%] overflow-hidden bg-[#0A0A0A] border-x border-white/10 shadow-[0_0_40px_rgba(0,0,0,0.85)]">
                    <LoopingDemoVideo
                      src={HERO_DEMO_VIDEO_SRC}
                      startTime={0}
                      endTime={HERO_LOOP_SECONDS}
                      ariaLabel="Demonstração em vídeo do BiositesAI no computador em loop de 5 segundos"
                      className="absolute left-0 w-full h-[123%] -top-[15.5%] object-cover pointer-events-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="relative mx-auto w-[104%] -ml-[2%] h-3 sm:h-4 rounded-b-[14px] bg-gradient-to-b from-[#3E322C] via-[#261E1A] to-[#15110F] border-t border-white/15 shadow-[0_14px_30px_rgba(0,0,0,0.85)]">
              <div className="mx-auto w-16 sm:w-24 h-1 sm:h-1.5 rounded-b-full bg-[#0F0C0A]" />
            </div>
          </div>

          {/* Celular sobreposto no canto inferior direito */}
          <div className="absolute right-0 sm:right-2 bottom-0 w-[34%] min-w-[116px] max-w-[198px] z-20">
            <div className="rounded-[24px] sm:rounded-[30px] p-[5px] sm:p-[6px] bg-[#171314] border-[2px] border-[#423229] shadow-[0_20px_50px_rgba(0,0,0,0.92)]">
              <div className="relative w-full aspect-[9/17.5] rounded-[19px] sm:rounded-[24px] overflow-hidden bg-[#0A0A0A]">
                <div
                  aria-hidden="true"
                  className="absolute top-1.5 left-1/2 -translate-x-1/2 z-10 w-10 sm:w-12 h-2.5 rounded-full bg-black/85 pointer-events-none"
                />
                <LoopingDemoVideo
                  src={HERO_DEMO_VIDEO_SRC}
                  startTime={1.8}
                  endTime={HERO_LOOP_SECONDS + 1.8}
                  ariaLabel="Demonstração em vídeo do BiositesAI no celular em loop de 5 segundos"
                  className="absolute left-0 w-full h-[123%] -top-[15.5%] object-cover pointer-events-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* ====================================================================
            4. BOTÃO PRINCIPAL FULL-WIDTH PILL LARANJA
            ==================================================================== */}
        <div className="max-w-md mx-auto mb-6">
          <a
            href={WHATSAPP_ORDER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2.5 min-h-[56px] px-7 py-4 rounded-full text-[#0A0A0A] font-display font-extrabold text-[15px] sm:text-base shadow-[0_14px_40px_rgba(249,115,22,0.42)] hover:shadow-[0_18px_48px_rgba(249,115,22,0.6)] active:scale-[0.98] transition-all cta-shimmer-btn"
            style={{
              background: 'linear-gradient(135deg, #FB923C 0%, #F97316 55%, #FDBA74 100%)',
            }}
          >
            <span aria-hidden="true">💬</span>
            <span>Quero meu mini site pronto hoje</span>
            <span aria-hidden="true" className="text-lg leading-none">
              →
            </span>
          </a>
        </div>
      </div>

      {/* ======================================================================
          5. FAIXA LARANJA INCLINADA (-2deg) COM MARQUEE INFINITO
          ====================================================================== */}
      <Marquee text="FAÇO SITES PARA: BARBEARIA · BAR · CLÍNICA · ACADEMIA · RESTAURANTE" />

      {/* ======================================================================
          6. CARROSSEL COM 3 CELULARES PASSANDO VÍDEO DOS BIOSITES
          ====================================================================== */}
      <div className="relative z-10 container mx-auto max-w-5xl px-4 sm:px-6 mt-4">
        <div
          className="flex items-start lg:justify-center gap-5 sm:gap-7 overflow-x-auto snap-x snap-mandatory no-scrollbar pb-4 px-[13vw] sm:px-4 -mx-4 sm:mx-0"
          aria-label="Carrossel com 3 celulares exibindo vídeos dos Biosites"
        >
          {CAROUSEL_VIDEOS.map((item, idx) => (
            <div
              key={item.id}
              className="shrink-0 w-[72vw] max-w-[272px] sm:w-[272px] min-w-0 snap-center flex flex-col items-center"
            >
              {/* Celular clicável (abre modal em tamanho real) */}
              <button
                type="button"
                onClick={() => setSelectedVideo(item)}
                aria-label={`Abrir vídeo em tamanho real de ${item.title}`}
                className="w-full block text-left group cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F97316] rounded-[42px]"
              >
                <div className="w-full aspect-[9/17.8] transition-transform duration-300 group-hover:-translate-y-1">
                  <PhoneMock
                    item={item}
                    showEditor={true}
                    fullPlayback={false}
                    editorDelay={-(idx * 2.4)}
                    className="w-full h-full"
                  />
                </div>
              </button>

              {/* Legenda limpa abaixo de cada celular */}
              <button
                type="button"
                onClick={() => setSelectedVideo(item)}
                className="mt-4 w-full text-center cursor-pointer group"
              >
                <h3 className="font-display text-base sm:text-lg font-bold text-white leading-tight truncate">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-[#A8A29E] mt-1 truncate">{item.category}</p>
                <span className="mt-2 inline-block text-xs sm:text-sm font-bold text-[#F97316] group-hover:underline">
                  🔍 Toque para ver em tamanho real
                </span>
              </button>
            </div>
          ))}
        </div>

        {/* Indicação abaixo do carrossel */}
        <p className="text-center text-sm font-medium text-[#A8A29E] mt-3">
          👉 Arraste para o lado
        </p>
      </div>

      {/* Modal em tela cheia ao tocar em qualquer celular */}
      <PhoneModal item={selectedVideo} onClose={() => setSelectedVideo(null)} />
    </section>
  );
}
