import React, { useState, useMemo } from 'react';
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

const CategorizedStack = styled.div`
  width: 100%;
  max-width: 1280px;
  margin-top: 28px;
  display: flex;
  flex-direction: column;
  gap: 52px;
`;

const CategoryBlock = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;

  .cat-header {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 16px;
    padding-bottom: 12px;
    border-bottom: 1px solid var(--border-light);

    .cat-left {
      display: flex;
      align-items: baseline;
      gap: 12px;

      h3 {
        font-family: ${({ theme }) => theme.fonts.display};
        font-size: clamp(1.5rem, 2.8vw, 2.2rem);
        letter-spacing: 0.04em;
        text-transform: uppercase;
        margin: 0;
        color: var(--text-primary);
      }

      span.count {
        font-size: 0.78rem;
        font-weight: 600;
        color: var(--text-muted);
      }
    }

    span.cat-spec {
      font-size: 0.78rem;
      color: var(--text-muted);

      @media (max-width: 600px) {
        display: none;
      }
    }
  }
`;

const FlatGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 28px 24px;
  width: 100%;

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

function classifyCategory(p: Product): 'tees' | 'sweaters' | 'hoodies' | 'other' {
  const cat = (p.category || '').toLowerCase();
  const name = p.name.toLowerCase();
  if (cat.includes('t-shirt') || cat.includes('tee') || name.includes('tee')) return 'tees';
  if (cat.includes('sweater') || name.includes('sweater')) return 'sweaters';
  if (cat.includes('hoodie') || name.includes('hoodie')) return 'hoodies';
  return 'other';
}

export const ShopSection: React.FC<ShopSectionProps> = ({
  products,
  onAddToCart,
  onOpenLookbook,
  onOpenSizeGuide,
  onOpenWaitlist,
  onNavigateToMerch,
}) => {
  const [layoutMode, setLayoutMode] = useState<'arc' | 'grid'>('arc');

  const sections = useMemo(() => {
    const groups = {
      tees: products.filter((p) => classifyCategory(p) === 'tees'),
      sweaters: products.filter((p) => classifyCategory(p) === 'sweaters'),
      hoodies: products.filter((p) => classifyCategory(p) === 'hoodies'),
      other: products.filter((p) => classifyCategory(p) === 'other'),
    };
    return [
      { key: 'tees', title: 'T-Shirts', spec: '280 GSM Heavyweight Boxy Cotton', items: groups.tees },
      { key: 'sweaters', title: 'Sweaters', spec: '380 GSM Heavy Fleece Crewnecks', items: groups.sweaters },
      { key: 'hoodies', title: 'Hoodies', spec: '420 GSM French Terry Capsules', items: groups.hoodies },
      { key: 'other', title: 'More Pieces', spec: 'Limited Studio Releases', items: groups.other },
    ].filter((s) => s.items.length > 0);
  }, [products]);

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
        <CategorizedStack id="grid">
          {sections.map((section) => (
            <CategoryBlock key={section.key}>
              <div className="cat-header">
                <div className="cat-left">
                  <h3>{section.title}</h3>
                  <span className="count">
                    {section.items.length} {section.items.length === 1 ? 'piece' : 'pieces'}
                  </span>
                </div>
                <span className="cat-spec">{section.spec}</span>
              </div>

              <FlatGrid>
                {section.items.map((product) => (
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
            </CategoryBlock>
          ))}
        </CategorizedStack>
      )}
    </ShopContainer>
  );
};
