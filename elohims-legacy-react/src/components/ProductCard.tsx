import React, { useState, useMemo } from 'react';
import styled from 'styled-components';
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
import { Product, ProductColorway } from '../data/content';

interface ProductCardProps {
  product: Product;
  onAddToCart: (name: string, price: number, size: string) => void;
  onOpenLookbook?: (view: 'front' | 'back', product?: Product) => void;
  onOpenSizeGuide?: () => void;
  onOpenWaitlist?: (productName: string) => void;
}

const CardWrapper = styled.div<{ $soon: boolean; $outOfStock: boolean }>`
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  color: var(--card-text);
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: 20px;
  padding: 10px 10px 14px;
  box-shadow: var(--card-shadow);
  transition:
    transform 0.24s cubic-bezier(0.16, 1, 0.3, 1),
    border-color 0.22s ease,
    box-shadow 0.24s ease;
  opacity: ${({ $soon, $outOfStock }) => ($soon ? 0.92 : $outOfStock ? 0.85 : 1)};

  &:hover {
    transform: translateY(-4px);
    border-color: var(--border-medium);
  }
`;

const SwatchStage = styled.div<{ $showBack?: boolean }>`
  position: relative;
  height: 315px;
  width: 100%;
  border-radius: 14px;
  overflow: hidden;
  background: #0b0c10;
  cursor: pointer;

  img.garment-photo {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: center;
    display: block;
    transition:
      opacity 0.32s ease,
      transform 0.36s cubic-bezier(0.16, 1, 0.3, 1);
  }

  img.garment-photo.front {
    opacity: ${({ $showBack }) => ($showBack ? 0 : 1)};
  }

  img.garment-photo.back {
    opacity: ${({ $showBack }) => ($showBack ? 1 : 0)};
  }

  @media (hover: hover) and (pointer: fine) {
    &:hover img.garment-photo {
      transform: scale(1.03);
    }

    &:hover img.garment-photo.front {
      opacity: 0;
    }

    &:hover img.garment-photo.back {
      opacity: 1;
    }
  }
`;

const FabricPlaceholder = styled.div<{ $hex: string; $isLightFabric: boolean }>`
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
  padding: 20px;

  span.soon-tag {
    font-family: ${({ theme }) => theme.fonts.display};
    font-size: 1.3rem;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  span.drop-tag {
    font-size: 0.72rem;
    letter-spacing: 0.06em;
    opacity: 0.75;
    margin-top: 6px;
    font-weight: 600;
  }
`;

const FlipButton = styled.button`
  position: absolute;
  top: 10px;
  right: 10px;
  background: rgba(12, 14, 20, 0.74);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: #ffffff;
  height: 28px;
  padding: 0 10px;
  border-radius: 9999px;
  font-size: 0.68rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  z-index: 6;
  transition: background 0.18s ease, transform 0.18s ease;

  &:hover {
    background: rgba(12, 14, 20, 0.94);
    transform: scale(1.03);
  }

  &:active {
    transform: scale(0.96);
  }

  svg {
    width: 12px;
    height: 12px;
  }

  @media (hover: hover) and (pointer: fine) {
    display: none;
  }
`;

const CardBody = styled.div`
  display: flex;
  flex-direction: column;
  padding: 12px 4px 0;
  gap: 10px;

  .title-price-row {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 10px;

    h4.product-title {
      font-family: ${({ theme }) => theme.fonts.body};
      font-weight: 700;
      font-size: 0.88rem;
      letter-spacing: 0.01em;
      color: var(--card-text);
      line-height: 1.3;
      margin: 0;
      cursor: pointer;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;

      &:hover {
        color: var(--gold);
      }
    }

    .price-box {
      display: flex;
      align-items: baseline;
      gap: 6px;
      flex-shrink: 0;

      span.price {
        font-size: 0.9rem;
        font-weight: 700;
        color: var(--card-text);
      }

      span.orig-price {
        font-size: 0.76rem;
        color: var(--text-muted);
        text-decoration: line-through;
      }
    }
  }

  .meta-controls-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    min-height: 24px;

    .swatches {
      display: inline-flex;
      align-items: center;
      gap: 6px;

      button.swatch-dot {
        width: 14px;
        height: 14px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.25);
        cursor: pointer;
        padding: 0;
        transition: transform 0.15s ease, box-shadow 0.15s ease;

        &:hover {
          transform: scale(1.15);
        }

        &.active {
          box-shadow: 0 0 0 1.5px var(--card-bg), 0 0 0 3px var(--text-primary);
        }
      }
    }

    .sizes-inline {
      display: inline-flex;
      align-items: center;
      gap: 2px;
      margin-left: auto;

      button.size-chip {
        border: none;
        background: transparent;
        color: var(--text-muted);
        font-size: 0.7rem;
        font-weight: 600;
        padding: 3px 6px;
        border-radius: 6px;
        cursor: pointer;
        transition: background 0.15s ease, color 0.15s ease;

        &.active {
          background: var(--btn-primary-bg);
          color: var(--btn-primary-text);
          font-weight: 700;
        }

        &:hover:not(.active) {
          color: var(--text-primary);
        }
      }
    }
  }

  button.cta-btn {
    width: 100%;
    height: 40px;
    border-radius: 12px;
    border: none;
    background: var(--btn-primary-bg);
    color: var(--btn-primary-text);
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.04em;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    transition: opacity 0.18s ease, transform 0.18s ease, background 0.18s ease;

    &:hover:not(:disabled) {
      opacity: 0.92;
      transform: translateY(-1px);
    }

    &:active:not(:disabled) {
      transform: scale(0.98);
    }

    &.added {
      background: #16a34a;
      color: #ffffff;
    }

    &.soon-btn {
      background: transparent;
      border: 1px solid var(--border-medium);
      color: var(--text-primary);

      &:hover {
        background: var(--size-btn-bg);
        border-color: var(--text-primary);
      }
    }

    svg {
      width: 14px;
      height: 14px;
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

function resolveCardImage(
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

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  onAddToCart,
  onOpenLookbook,
  onOpenWaitlist,
}) => {
  const isProductInStock = product.status === 'available' || product.status === 'in_stock';
  const isOutOfStock = product.status === 'out_of_stock';
  const isSoon = product.status === 'soon';
  const availableSizes = useMemo(
    () => (product.sizes && product.sizes.length > 0 ? product.sizes : ['S', 'M', 'L', 'XL']),
    [product.sizes]
  );

  const colorways: ProductColorway[] = useMemo(
    () => product.colorways ?? [],
    [product.colorways]
  );

  const isTee =
    product.category?.toLowerCase().includes('t-shirt') ||
    product.category?.toLowerCase().includes('tee') ||
    product.name.toLowerCase().includes('tee');

  const isTee2 =
    product.id === 'lord-i-cant-tee' ||
    product.frontImage === 'tee2-front' ||
    product.name.toLowerCase().includes('lord') ||
    product.name.toLowerCase().includes("can't");

  const [activeView, setActiveView] = useState<'front' | 'back'>('front');
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [selectedColorId, setSelectedColorId] = useState<string>(
    colorways[0]?.id ?? ''
  );
  const [isAdded, setIsAdded] = useState<boolean>(false);

  const activeColorway = useMemo(() => {
    if (colorways.length === 0) return null;
    return colorways.find((c) => c.id === selectedColorId) ?? colorways[0];
  }, [colorways, selectedColorId]);

  const isColorwayInStock = activeColorway ? activeColorway.status === 'in_stock' : true;
  const canPurchase = isProductInStock && isColorwayInStock && product.price !== null;
  const hasDiscount = Boolean(
    product.originalPrice && product.price && product.originalPrice > product.price
  );

  const frontSrc = activeColorway
    ? resolveCardImage(activeColorway.frontImage, isTee2, 'front')
    : isTee
      ? resolveCardImage(product.frontImage || (isTee2 ? 'tee2-front' : 'front'), isTee2, 'front')
      : null;

  const backSrc = activeColorway
    ? resolveCardImage(activeColorway.backImage, isTee2, 'back')
    : isTee
      ? resolveCardImage(product.backImage || (isTee2 ? 'tee2-back' : 'back'), isTee2, 'back')
      : null;

  const hasFrontAndBack = Boolean(frontSrc && backSrc);
  const showPhoto = Boolean(frontSrc || backSrc) && (isProductInStock || isOutOfStock);

  const handleToggleView = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setActiveView((prev) => (prev === 'front' ? 'back' : 'front'));
  };

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!canPurchase || product.price === null) return;
    const itemName = activeColorway
      ? `${product.name} (${activeColorway.name})`
      : product.name;
    onAddToCart(itemName, product.price, selectedSize);
    setIsAdded(true);
    setTimeout(() => {
      setIsAdded(false);
    }, 1200);
  };

  return (
    <CardWrapper
      $soon={isSoon}
      $outOfStock={isOutOfStock}
      className="card"
    >
      <SwatchStage
        className="sw"
        $showBack={hasFrontAndBack && activeView === 'back'}
        onClick={() => {
          onOpenLookbook?.(activeView, product);
        }}
      >
        {showPhoto && (frontSrc || backSrc) ? (
          <>
            {hasFrontAndBack && (
              <FlipButton
                type="button"
                onClick={handleToggleView}
                aria-label={`Switch to ${activeView === 'front' ? 'back' : 'front'} view`}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                  <path d="M3 3v5h5" />
                  <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                  <path d="M16 16h5v5" />
                </svg>
                <span>{activeView === 'front' ? 'Back' : 'Front'}</span>
              </FlipButton>
            )}

            {hasFrontAndBack ? (
              <>
                <img
                  className="garment-photo front"
                  src={frontSrc!}
                  alt={`${product.name} front`}
                  loading="eager"
                />
                <img
                  className="garment-photo back"
                  src={backSrc!}
                  alt={`${product.name} back`}
                  loading="eager"
                />
              </>
            ) : (
              <img
                className="garment-photo"
                src={(frontSrc || backSrc)!}
                alt={product.name}
                loading="eager"
              />
            )}
          </>
        ) : (
          <FabricPlaceholder
            $hex={activeColorway?.hex || '#171719'}
            $isLightFabric={isLightHex(activeColorway?.hex || '#171719')}
          >
            <span className="soon-tag">
              {activeColorway ? activeColorway.name : 'Coming Soon'}
            </span>
            <span className="drop-tag">
              {activeColorway ? 'Upcoming Colorway' : product.meta || 'Next Drop'}
            </span>
          </FabricPlaceholder>
        )}
      </SwatchStage>

      <CardBody>
        <div className="title-price-row">
          <h4
            className="product-title"
            onClick={() => onOpenLookbook?.(activeView, product)}
            title={product.name}
          >
            {product.name}
          </h4>
          <div className="price-box">
            <span className="price">
              {product.price !== null ? `$${product.price}` : 'TBA'}
            </span>
            {hasDiscount && (
              <span className="orig-price">${product.originalPrice}</span>
            )}
          </div>
        </div>

        <div className="meta-controls-row">
          {colorways.length > 0 && (
            <div className="swatches" onClick={(e) => e.stopPropagation()}>
              {colorways.map((cw) => (
                <button
                  key={cw.id}
                  type="button"
                  className={`swatch-dot ${activeColorway?.id === cw.id ? 'active' : ''}`}
                  style={{ backgroundColor: cw.hex }}
                  onClick={() => setSelectedColorId(cw.id)}
                  title={`${cw.name}${cw.status === 'soon' ? ' (Upcoming)' : ''}`}
                  aria-label={`Preview ${cw.name}`}
                />
              ))}
            </div>
          )}

          {canPurchase && (
            <div className="sizes-inline" onClick={(e) => e.stopPropagation()}>
              {availableSizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  className={`size-chip ${selectedSize === size ? 'active' : ''}`}
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </button>
              ))}
            </div>
          )}
        </div>

        {canPurchase ? (
          <button
            type="button"
            onClick={handleAdd}
            className={`cta-btn ${isAdded ? 'added' : ''}`}
          >
            {isAdded ? (
              <>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>Added ({selectedSize})</span>
              </>
            ) : (
              <span>Add to Bag</span>
            )}
          </button>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              const label = activeColorway
                ? `${product.name} (${activeColorway.name})`
                : isOutOfStock
                  ? `${product.name} (Restock Alert)`
                  : product.name;
              onOpenWaitlist?.(label);
            }}
            className="cta-btn soon-btn"
          >
            {isOutOfStock
              ? 'Notify on Restock'
              : activeColorway
                ? `Notify: ${activeColorway.name}`
                : 'Join Waitlist'}
          </button>
        )}
      </CardBody>
    </CardWrapper>
  );
};
