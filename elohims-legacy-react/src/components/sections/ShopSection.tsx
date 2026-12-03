import React, { useState } from 'react';
import styled from 'styled-components';
import { ProductCard } from '../ProductCard';
import { ArcCarousel } from '../ArcCarousel';
import { Product } from '../../data/content';

interface ShopSectionProps {
  products: Product[];
  onAddToCart: (name: string, price: number, size: string) => void;
  onOpenLookbook?: (view: 'front' | 'back', product?: Product) => void;
  onOpenSizeGuide?: () => void;
  onOpenWaitlist?: (productName: string) => void;
  onNavigateToMerch?: () => void;
}

const ShopContainer = styled.section`
  padding: 10vh 5vw 8vh 5vw;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  overflow: hidden;

  .header-group {
    width: 100%;
    max-width: 1280px;
    margin-bottom: 12px;

    .header-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      flex-wrap: wrap;
      gap: 20px;

      .title-stack {
        display: flex;
        flex-direction: column;
        gap: 6px;

        p.sub {
          margin: 0;
          font-size: 0.88rem;
          color: var(--text-muted);
          line-height: 1.45;
        }
      }

      .actions-cluster {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
      }
    }
  }
`;

const ViewAllMerchButton = styled.button`
  height: 36px;
  padding: 0 16px;
  border-radius: 9999px;
  border: 1px solid var(--border-medium);
  background: transparent;
  color: var(--text-primary);
  font-size: 0.74rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  transition: background 0.18s ease, border-color 0.18s ease, transform 0.18s ease;

  &:hover {
    background: var(--size-btn-bg);
    border-color: var(--text-primary);
    transform: translateY(-1px);
  }

  svg {
    width: 14px;
    height: 14px;
  }
`;

const LayoutSwitcher = styled.div`
  display: inline-flex;
  align-items: center;
  height: 36px;
  padding: 3px;
  background: var(--size-btn-bg);
  border: 1px solid var(--border-medium);
  border-radius: 9999px;
  gap: 2px;

  button {
    height: 28px;
    padding: 0 14px;
    border-radius: 9999px;
    border: none;
    background: transparent;
    color: var(--text-muted);
    font-size: 0.74rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.18s ease, color 0.18s ease;

    &.active {
      background: var(--btn-primary-bg);
      color: var(--btn-primary-text);
      font-weight: 700;
    }

    &:hover:not(.active) {
      color: var(--text-primary);
    }
  }
`;

const FlatGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 28px 24px;
  width: 100%;
  max-width: 1280px;
  margin-top: 28px;

  @media (min-width: 1180px) {
    grid-template-columns: repeat(4, 1fr);
  }

  @media (max-width: 1179px) and (min-width: 640px) {
    grid-template-columns: repeat(2, 1fr);
  }

  @media (max-width: 639px) {
    grid-template-columns: 1fr;
  }
`;

export const ShopSection: React.FC<ShopSectionProps> = ({
  products,
  onAddToCart,
  onOpenLookbook,
  onOpenSizeGuide,
  onOpenWaitlist,
  onNavigateToMerch,
}) => {
  const [layoutMode, setLayoutMode] = useState<'arc' | 'grid'>('arc');

  return (
    <ShopContainer id="shop">
      <div className="header-group rv">
        <div className="header-row">
          <div className="title-stack">
            <h2 className="d" style={{ fontSize: 'clamp(3rem, 7vw, 6.2rem)', margin: 0 }}>
              Shop <span className="o">all</span>
            </h2>
            <p className="sub">
              Heavyweight 280 GSM cotton. Harare same-day dispatch.
            </p>
          </div>

          <div className="actions-cluster">
            {onNavigateToMerch && (
              <ViewAllMerchButton
                type="button"
                onClick={onNavigateToMerch}
                title="View all merchandise archive"
              >
                <span>All Merch ({products.length})</span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </ViewAllMerchButton>
            )}

            <LayoutSwitcher role="group" aria-label="Shop layout mode">
              <button
                type="button"
                className={layoutMode === 'arc' ? 'active' : ''}
                onClick={() => setLayoutMode('arc')}
              >
                Arc
              </button>
              <button
                type="button"
                className={layoutMode === 'grid' ? 'active' : ''}
                onClick={() => setLayoutMode('grid')}
              >
                Grid
              </button>
            </LayoutSwitcher>
          </div>
        </div>
      </div>

      {layoutMode === 'arc' ? (
        <ArcCarousel
          products={products}
          onAddToCart={onAddToCart}
          onOpenLookbook={onOpenLookbook}
          onOpenSizeGuide={onOpenSizeGuide}
          onOpenWaitlist={onOpenWaitlist}
        />
      ) : (
        <FlatGrid className="grid rv" id="grid">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onAddToCart={onAddToCart}
              onOpenLookbook={onOpenLookbook}
              onOpenSizeGuide={onOpenSizeGuide}
              onOpenWaitlist={onOpenWaitlist}
            />
          ))}
        </FlatGrid>
      )}
    </ShopContainer>
  );
};
