import React, { useState, useEffect, useMemo } from 'react';
import styled, { keyframes } from 'styled-components';
import tee1BlackFrontUrl from '../assets/tee1-black-front.png';
import tee1BlackBackUrl from '../assets/tee1-black-back.png';
import tee1WhiteFrontUrl from '../assets/tee1-white-front.png';
import tee1WhiteBackUrl from '../assets/tee1-white-back.jpg';
import tee1BeigeFrontUrl from '../assets/tee1-beige-front.jpg';
import tee1BeigeBackUrl from '../assets/tee1-beige-back.jpg';
import tee2FrontUrl from '../assets/tee2-front.jpg';
import tee2BackUrl from '../assets/tee2-back.jpg';
import tee2WhiteFrontUrl from '../assets/tee2-white-front.jpg';
import tee2WhiteBackUrl from '../assets/tee2-white-back.jpg';
import { Product, ProductColorway, STORE_DATA } from '../data/content';

interface LookbookModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialView?: 'front' | 'back';
  product?: Product | null;
  onAddToCart?: (name: string, price: number, size: string) => void;
  onOpenSizeGuide?: () => void;
  onOpenWaitlist?: (productName: string) => void;
}

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const slideUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(16px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`;

const ModalOverlay = styled.div<{ $isOpen: boolean }>`
  position: fixed;
  inset: 0;
  background: rgba(5, 6, 10, 0.78);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  z-index: 1200;
  display: ${({ $isOpen }) => ($isOpen ? 'flex' : 'none')};
  align-items: center;
  justify-content: center;
  padding: 20px;
  animation: ${fadeIn} 0.2s ease-out;

  @media (max-width: 860px) {
    padding: 12px;
    align-items: flex-end;
  }
`;

const ModalContainer = styled.div`
  width: 100%;
  max-width: 960px;
  height: min(640px, 90vh);
  background: var(--card-bg);
  border: 1px solid var(--border-medium);
  border-radius: 22px;
  box-shadow: 0 32px 84px rgba(0, 0, 0, 0.65);
  color: var(--text-primary);
  animation: ${slideUp} 0.24s cubic-bezier(0.16, 1, 0.3, 1);
  overflow: hidden;
  display: grid;
  grid-template-columns: 1.05fr 0.95fr;
  grid-template-rows: minmax(0, 1fr);
  position: relative;

  @media (max-width: 860px) {
    grid-template-columns: 1fr;
    grid-template-rows: auto auto;
    height: auto;
    max-height: 92vh;
    overflow-y: auto;
    border-radius: 22px 22px 16px 16px;
  }
`;

const ShowcaseStage = styled.div<{ $isZoomed: boolean; $canZoom: boolean }>`
  position: relative;
  min-height: 0;
  height: 100%;
  background: #c6c9cf;
  overflow: hidden;
  cursor: ${({ $canZoom, $isZoomed }) =>
    !$canZoom ? 'default' : $isZoomed ? 'zoom-out' : 'zoom-in'};
  user-select: none;

  @media (max-width: 860px) {
    height: 360px;
  }

  img.garment-photo {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    display: block;
    transition: transform 0.32s cubic-bezier(0.16, 1, 0.3, 1);
    transform: ${({ $isZoomed }) => ($isZoomed ? 'scale(1.75)' : 'scale(1)')};
  }
`;

const StageControls = styled.div`
  position: absolute;
  inset: 16px;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;

  .bottom-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
  }
`;

const StageGlassButton = styled.button`
  pointer-events: auto;
  height: 34px;
  padding: 0 14px;
  border-radius: 9999px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(12, 14, 20, 0.72);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: #ffffff;
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 0.03em;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  cursor: pointer;
  transition: background 0.18s ease, transform 0.18s ease;

  &:hover {
    background: rgba(12, 14, 20, 0.92);
    transform: translateY(-1px);
  }

  svg {
    width: 14px;
    height: 14px;
    flex-shrink: 0;
  }
`;

const FabricSwatchStage = styled.div<{ $hex: string; $isLightFabric: boolean }>`
  width: 100%;
  height: 100%;
  background-color: ${({ $hex }) => $hex};
  background-image: repeating-linear-gradient(
      45deg,
      rgba(255, 255, 255, 0.03) 0px,
      rgba(255, 255, 255, 0.03) 1px,
      transparent 1px,
      transparent 4px
    ),
    radial-gradient(circle at 50% 40%, rgba(255, 255, 255, 0.08), rgba(0, 0, 0, 0.22));
  color: ${({ $isLightFabric }) => ($isLightFabric ? '#141720' : '#f7f6f2')};
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 36px;

  span.swatch-eyebrow {
    font-size: 0.74rem;
    font-weight: 600;
    letter-spacing: 0.08em;
    opacity: 0.72;
    margin-bottom: 10px;
  }

  h4 {
    font-family: ${({ theme }) => theme.fonts.display};
    font-size: 2rem;
    letter-spacing: 0.04em;
    text-transform: uppercase;
    margin: 0 0 8px 0;
  }

  p {
    font-size: 0.85rem;
    max-width: 26ch;
    line-height: 1.5;
    opacity: 0.78;
    margin: 0;
  }
`;

const DetailsPanel = styled.div`
  min-height: 0;
  height: 100%;
  overflow-y: auto;
  padding: 28px 32px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 16px;
  background: var(--card-bg);
  border-left: 1px solid var(--border-light);

  @media (max-width: 860px) {
    height: auto;
    overflow-y: visible;
    border-left: none;
    border-top: 1px solid var(--border-light);
    padding: 24px 20px;
  }

  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background: var(--border-medium);
    border-radius: 4px;
  }
`;

const TopBar = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;

  span.category-label {
    font-size: 0.76rem;
    font-weight: 600;
    color: var(--gold);
    letter-spacing: 0.04em;
  }

  button.close-btn {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: 1px solid var(--border-light);
    background: transparent;
    color: var(--text-muted);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    transition: border-color 0.18s ease, color 0.18s ease, background 0.18s ease;

    &:hover {
      color: var(--text-primary);
      border-color: var(--border-medium);
      background: var(--size-btn-bg);
    }

    svg {
      width: 15px;
      height: 15px;
    }
  }
`;

const TitleBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;

  h2 {
    font-family: ${({ theme }) => theme.fonts.display};
    font-size: clamp(1.55rem, 2.2vw, 2rem);
    letter-spacing: 0.03em;
    text-transform: uppercase;
    line-height: 1.08;
    margin: 0;
    color: var(--text-primary);
  }

  .price-line {
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;

    span.current-price {
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--text-primary);
    }

    span.original-price {
      font-size: 0.9rem;
      color: var(--text-muted);
      text-decoration: line-through;
    }

    span.status-text {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.76rem;
      font-weight: 600;
      color: var(--text-secondary);

      i.dot {
        width: 6px;
        height: 6px;
        border-radius: 50%;
        display: inline-block;
        background: currentColor;
      }

      &.live {
        color: #22c55e;
      }

      &.soon {
        color: var(--gold);
      }
    }
  }
`;

const NarrativeBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 6px;

  p.desc {
    font-size: 0.85rem;
    line-height: 1.55;
    color: var(--text-secondary);
    margin: 0;
  }

  p.scripture-note {
    font-size: 0.76rem;
    color: var(--text-muted);
    margin: 0;
  }
`;

const ColorwaySection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;

  .label-row {
    display: flex;
    align-items: baseline;
    gap: 6px;
    font-size: 0.78rem;

    span.key {
      color: var(--text-muted);
      font-weight: 500;
    }

    span.val {
      color: var(--text-primary);
      font-weight: 600;
    }
  }

  .swatch-row {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  button.color-swatch {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    border: 1px solid rgba(255, 255, 255, 0.22);
    cursor: pointer;
    padding: 0;
    transition: transform 0.16s ease, box-shadow 0.16s ease;

    &:hover {
      transform: scale(1.08);
    }

    &.active {
      box-shadow: 0 0 0 2px var(--card-bg), 0 0 0 3.5px var(--text-primary);
    }
  }
`;

const SizeSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;

  .size-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 0.78rem;

    span.key {
      color: var(--text-muted);
      font-weight: 500;
    }

    button.size-guide-btn {
      background: transparent;
      border: none;
      color: var(--text-secondary);
      font-size: 0.76rem;
      font-weight: 600;
      text-decoration: underline;
      text-underline-offset: 3px;
      cursor: pointer;
      padding: 0;

      &:hover {
        color: var(--text-primary);
      }
    }
  }

  .size-row {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 8px;

    button.size-btn {
      height: 38px;
      border-radius: 10px;
      border: 1px solid var(--border-medium);
      background: transparent;
      color: var(--text-primary);
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;

      &:hover:not(.active) {
        border-color: var(--text-primary);
      }

      &.active {
        background: var(--btn-primary-bg);
        color: var(--btn-primary-text);
        border-color: var(--btn-primary-bg);
        font-weight: 700;
      }
    }
  }
`;

const SpecsLine = styled.div`
  padding: 10px 0;
  border-top: 1px solid var(--border-light);
  border-bottom: 1px solid var(--border-light);
  font-size: 0.75rem;
  color: var(--text-muted);
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;

  span.sep {
    opacity: 0.4;
  }
`;

const ActionsBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 10px;

  button.primary-cta {
    width: 100%;
    height: 46px;
    border-radius: 12px;
    border: none;
    background: var(--btn-primary-bg);
    color: var(--btn-primary-text);
    font-size: 0.84rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: opacity 0.18s ease, transform 0.18s ease, background 0.18s ease;

    &:hover {
      opacity: 0.92;
      transform: translateY(-1px);
    }

    &:active {
      transform: scale(0.99);
    }

    &.added {
      background: #16a34a;
      color: #ffffff;
    }

    svg {
      width: 16px;
      height: 16px;
    }
  }

  button.secondary-cta {
    width: 100%;
    height: 46px;
    border-radius: 12px;
    border: 1px solid var(--border-medium);
    background: transparent;
    color: var(--text-primary);
    font-size: 0.84rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.18s ease, border-color 0.18s ease;

    &:hover {
      background: var(--size-btn-bg);
      border-color: var(--text-primary);
    }
  }

  .sub-links {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    flex-wrap: wrap;
    font-size: 0.74rem;
    color: var(--text-muted);

    a.wa-link {
      color: var(--text-secondary);
      font-weight: 600;
      text-decoration: underline;
      text-underline-offset: 3px;

      &:hover {
        color: var(--text-primary);
      }
    }
  }
`;

function isLightHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.65;
}

function resolveImageAsset(
  key: string | undefined,
  fallbackIsTee2: boolean,
  side: 'front' | 'back'
): string | null {
  if (!key) return null;
  if (key.startsWith('http') || key.startsWith('data:') || key.startsWith('/')) {
    return key;
  }
  if (key === 'front' || key === 'tee1-black-front') return tee1BlackFrontUrl;
  if (key === 'back' || key === 'tee1-black-back') return tee1BlackBackUrl;
  if (key === 'tee1-white-front') return tee1WhiteFrontUrl;
  if (key === 'tee1-white-back') return tee1WhiteBackUrl;
  if (key === 'tee1-beige-front') return tee1BeigeFrontUrl;
  if (key === 'tee1-beige-back') return tee1BeigeBackUrl;
  if (key === 'tee2-front') return tee2FrontUrl;
  if (key === 'tee2-back') return tee2BackUrl;
  if (key === 'tee2-white-front') return tee2WhiteFrontUrl;
  if (key === 'tee2-white-back') return tee2WhiteBackUrl;
  return fallbackIsTee2
    ? side === 'front'
      ? tee2FrontUrl
      : tee2BackUrl
    : side === 'front'
      ? tee1BlackFrontUrl
      : tee1BlackBackUrl;
}

export const LookbookModal: React.FC<LookbookModalProps> = ({
  isOpen,
  onClose,
  initialView = 'front',
  product,
  onAddToCart,
  onOpenSizeGuide,
  onOpenWaitlist,
}) => {
  const resolvedProduct = useMemo(
    () => product ?? STORE_DATA.catalog[0],
    [product]
  );

  const [activeView, setActiveView] = useState<'front' | 'back'>(initialView);
  const [isZoomed, setIsZoomed] = useState<boolean>(false);
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [selectedColorId, setSelectedColorId] = useState<string>('');
  const [isAdded, setIsAdded] = useState<boolean>(false);

  const isTee2 =
    resolvedProduct.id === 'lord-i-cant-tee' ||
    resolvedProduct.frontImage === 'tee2-front' ||
    resolvedProduct.name.toLowerCase().includes('lord') ||
    resolvedProduct.name.toLowerCase().includes("can't");

  const isTee =
    resolvedProduct.category?.toLowerCase().includes('t-shirt') ||
    resolvedProduct.category?.toLowerCase().includes('tee') ||
    resolvedProduct.name.toLowerCase().includes('tee');

  const colorways: ProductColorway[] = useMemo(
    () => resolvedProduct.colorways ?? [],
    [resolvedProduct.colorways]
  );

  const activeColorway: ProductColorway | null = useMemo(() => {
    if (colorways.length === 0) return null;
    return colorways.find((c) => c.id === selectedColorId) ?? colorways[0];
  }, [colorways, selectedColorId]);

  const availableSizes = useMemo(
    () =>
      resolvedProduct.sizes && resolvedProduct.sizes.length > 0
        ? resolvedProduct.sizes
        : ['S', 'M', 'L', 'XL'],
    [resolvedProduct.sizes]
  );

  useEffect(() => {
    if (!isOpen) return;
    setActiveView(initialView);
    setIsZoomed(false);
    setIsAdded(false);
    if (colorways.length > 0) {
      setSelectedColorId(colorways[0].id);
    } else {
      setSelectedColorId('');
    }
    if (availableSizes.length > 0 && !availableSizes.includes(selectedSize)) {
      setSelectedSize(availableSizes[0]);
    }
  }, [initialView, isOpen, resolvedProduct, colorways, availableSizes, selectedSize]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  const isProductInStock =
    resolvedProduct.status === 'in_stock' ||
    resolvedProduct.status === 'available';
  const isOutOfStock = resolvedProduct.status === 'out_of_stock';
  const isColorwayInStock = activeColorway
    ? activeColorway.status === 'in_stock'
    : true;
  const canPurchase = isProductInStock && isColorwayInStock && resolvedProduct.price !== null;

  const frontSrc = activeColorway
    ? resolveImageAsset(activeColorway.frontImage, isTee2, 'front')
    : isTee
      ? resolveImageAsset(resolvedProduct.frontImage || (isTee2 ? 'tee2-front' : 'front'), isTee2, 'front')
      : null;

  const backSrc = activeColorway
    ? resolveImageAsset(activeColorway.backImage, isTee2, 'back')
    : isTee
      ? resolveImageAsset(resolvedProduct.backImage || (isTee2 ? 'tee2-back' : 'back'), isTee2, 'back')
      : null;

  const activePhotoSrc = activeView === 'front' ? frontSrc : backSrc ?? frontSrc;
  const canShowPhoto = Boolean(activePhotoSrc) && (isProductInStock || isOutOfStock);

  const displayName = resolvedProduct.name;
  const price = resolvedProduct.price;
  const originalPrice = resolvedProduct.originalPrice;

  const handleAddToCart = () => {
    if (!onAddToCart || !canPurchase || price === null) return;
    const itemLabel = activeColorway
      ? `${displayName} (${activeColorway.name})`
      : displayName;
    onAddToCart(itemLabel, price, selectedSize);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
    }, 2000);
  };

  const cleanPhone = STORE_DATA.whatsAppNumber.replace(/[^0-9]/g, '');
  const orderTarget = activeColorway
    ? `${displayName} (${activeColorway.name})`
    : displayName;
  const whatsAppText = encodeURIComponent(
    `Grace & Peace! I'd like to order ${orderTarget}, size ${selectedSize} ($${price ?? 25} USD).`
  );
  const whatsAppUrl = `https://wa.me/${cleanPhone}?text=${whatsAppText}`;

  return (
    <ModalOverlay
      $isOpen={isOpen}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`${displayName} details`}
    >
      <ModalContainer onClick={(e) => e.stopPropagation()}>
        <ShowcaseStage
          $isZoomed={isZoomed}
          $canZoom={canShowPhoto}
          onClick={() => {
            if (canShowPhoto) setIsZoomed((prev) => !prev);
          }}
        >
          {canShowPhoto && activePhotoSrc ? (
            <>
              <img
                className="garment-photo"
                src={activePhotoSrc}
                alt={`${displayName} ${activeView} view`}
              />
              <StageControls>
                <div className="bottom-row">
                  {frontSrc && backSrc ? (
                    <StageGlassButton
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsZoomed(false);
                        setActiveView((prev) => (prev === 'front' ? 'back' : 'front'));
                      }}
                    >
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                        <path d="M3 3v5h5" />
                        <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                        <path d="M16 16h5v5" />
                      </svg>
                      <span>{activeView === 'front' ? 'Show Back' : 'Show Front'}</span>
                    </StageGlassButton>
                  ) : (
                    <span />
                  )}

                  <StageGlassButton
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsZoomed((prev) => !prev);
                    }}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="11" cy="11" r="8" />
                      <line x1="21" y1="21" x2="16.65" y2="16.65" />
                      {isZoomed ? (
                        <line x1="8" y1="11" x2="14" y2="11" />
                      ) : (
                        <>
                          <line x1="11" y1="8" x2="11" y2="14" />
                          <line x1="8" y1="11" x2="14" y2="11" />
                        </>
                      )}
                    </svg>
                    <span>{isZoomed ? 'Reset' : 'Zoom'}</span>
                  </StageGlassButton>
                </div>
              </StageControls>
            </>
          ) : (
            <FabricSwatchStage
              $hex={activeColorway?.hex || '#171719'}
              $isLightFabric={isLightHex(activeColorway?.hex || '#171719')}
            >
              <span className="swatch-eyebrow">
                {activeColorway ? 'Upcoming Colorway' : 'Next Capsule Drop'}
              </span>
              <h4>{activeColorway ? activeColorway.name : displayName}</h4>
              <p>
                {activeColorway
                  ? `Studio photography for ${activeColorway.name} drops with the next batch.`
                  : resolvedProduct.specs || 'Heavyweight cotton capsule release.'}
              </p>
            </FabricSwatchStage>
          )}
        </ShowcaseStage>

        <DetailsPanel>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <TopBar>
              <span className="category-label">
                {resolvedProduct.category || 'Heavyweight Tee'}
              </span>
              <button
                type="button"
                className="close-btn"
                onClick={onClose}
                aria-label="Close quick view"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </TopBar>

            <TitleBlock>
              <h2>{displayName}</h2>
              <div className="price-line">
                <span className="current-price">
                  {price !== null ? `$${price}` : 'TBA'}
                </span>
                {originalPrice && price !== null && originalPrice > price && (
                  <span className="original-price">${originalPrice}</span>
                )}
                <span className={`status-text ${canPurchase ? 'live' : 'soon'}`}>
                  <i className="dot" />
                  {canPurchase
                    ? 'In stock, Harare dispatch'
                    : isOutOfStock
                      ? 'Out of stock'
                      : 'Coming soon'}
                </span>
              </div>
            </TitleBlock>

            <NarrativeBlock>
              <p className="desc">
                {resolvedProduct.description ||
                  'Heavyweight combed cotton with a relaxed boxy shoulder drape and durable plastisol screenprint.'}
              </p>
              {isTee && (
                <p className="scripture-note">
                  {isTee2
                    ? 'Scripture seals: 2 Cor 12:9, Isa 40:29, Matt 19:26, Phil 4:13, Ex 14:14.'
                    : 'Back print: Matthew 6:9-13 (The Lord\u2019s Prayer).'}
                </p>
              )}
            </NarrativeBlock>

            {colorways.length > 0 && (
              <ColorwaySection>
                <div className="label-row">
                  <span className="key">Color:</span>
                  <span className="val">
                    {activeColorway?.name}
                    {activeColorway?.status === 'soon' ? ' (Upcoming)' : ''}
                  </span>
                </div>
                <div className="swatch-row">
                  {colorways.map((cw) => (
                    <button
                      key={cw.id}
                      type="button"
                      className={`color-swatch ${activeColorway?.id === cw.id ? 'active' : ''}`}
                      style={{ backgroundColor: cw.hex }}
                      onClick={() => {
                        setSelectedColorId(cw.id);
                        setIsZoomed(false);
                      }}
                      title={`${cw.name}${cw.status === 'soon' ? ' (Coming soon)' : ''}`}
                      aria-label={`Select color ${cw.name}`}
                    />
                  ))}
                </div>
              </ColorwaySection>
            )}

            {canPurchase && (
              <SizeSection>
                <div className="size-header">
                  <span className="key">Size: {selectedSize}</span>
                  {onOpenSizeGuide && (
                    <button
                      type="button"
                      className="size-guide-btn"
                      onClick={() => {
                        onClose();
                        onOpenSizeGuide();
                      }}
                    >
                      Size guide
                    </button>
                  )}
                </div>
                <div className="size-row">
                  {availableSizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      className={`size-btn ${selectedSize === size ? 'active' : ''}`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </SizeSection>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <SpecsLine>
              <span>280 GSM cotton</span>
              <span className="sep">/</span>
              <span>Boxy fit</span>
              <span className="sep">/</span>
              <span>Reinforced collar</span>
            </SpecsLine>

            <ActionsBlock>
              {canPurchase ? (
                <button
                  type="button"
                  className={`primary-cta ${isAdded ? 'added' : ''}`}
                  onClick={handleAddToCart}
                >
                  {isAdded ? (
                    <>
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>Added ({selectedSize})</span>
                    </>
                  ) : (
                    <span>Add to Bag - ${price}</span>
                  )}
                </button>
              ) : (
                <button
                  type="button"
                  className="secondary-cta"
                  onClick={() => {
                    const target = activeColorway
                      ? `${displayName} (${activeColorway.name})`
                      : displayName;
                    onClose();
                    onOpenWaitlist?.(target);
                  }}
                >
                  {isOutOfStock
                    ? 'Notify me on restock'
                    : `Notify when ${activeColorway ? activeColorway.name : displayName} drops`}
                </button>
              )}

              <div className="sub-links">
                <span>Harare same-day. EcoCash, InnBucks, USD Cash.</span>
                {canPurchase && (
                  <a
                    href={whatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="wa-link"
                  >
                    Order via WhatsApp
                  </a>
                )}
              </div>
            </ActionsBlock>
          </div>
        </DetailsPanel>
      </ModalContainer>
    </ModalOverlay>
  );
};
