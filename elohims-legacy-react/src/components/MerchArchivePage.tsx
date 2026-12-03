import React, { useState, useMemo } from 'react';
import styled from 'styled-components';
import { ProductCard } from './ProductCard';
import { Product, StorePromotion } from '../data/content';

interface MerchArchivePageProps {
  products: Product[];
  promotion: StorePromotion;
  onAddToCart: (name: string, price: number, size: string) => void;
  onOpenLookbook?: (view: 'front' | 'back', product?: Product) => void;
  onOpenSizeGuide?: () => void;
  onOpenWaitlist?: (productName: string) => void;
  onBackToStore: () => void;
  onCartClick: () => void;
  cartCount: number;
  isLight: boolean;
  onToggleTheme: () => void;
}

const PageWrapper = styled.div`
  min-height: 100vh;
  background: var(--bg);
  color: var(--text-primary);
  display: flex;
  flex-direction: column;
  position: relative;
  z-index: 20;
  overflow-x: hidden;
`;

const TopBar = styled.header`
  position: sticky;
  top: 0;
  z-index: 100;
  width: 100%;
  background: var(--nav-bg);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-bottom: 1px solid var(--border-light);

  .inner {
    width: min(100% - 48px, 1280px);
    margin: 0 auto;
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
  }

  .left-group {
    display: flex;
    align-items: center;
    gap: 14px;

    button.back-btn {
      height: 34px;
      padding: 0 14px;
      border-radius: 9999px;
      border: 1px solid var(--border-medium);
      background: transparent;
      color: var(--text-primary);
      font-size: 0.76rem;
      font-weight: 600;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      transition: background 0.18s ease, border-color 0.18s ease;

      &:hover {
        background: var(--size-btn-bg);
        border-color: var(--text-primary);
      }

      svg {
        width: 14px;
        height: 14px;
      }
    }

    b.brand {
      font-family: ${({ theme }) => theme.fonts.display};
      font-size: 1.05rem;
      letter-spacing: 0.12em;
      color: var(--text-primary);

      @media (max-width: 680px) {
        display: none;
      }
    }
  }

  .right-group {
    display: flex;
    align-items: center;
    gap: 10px;
  }
`;

const SegmentedPill = styled.div`
  display: inline-flex;
  align-items: center;
  height: 32px;
  padding: 3px;
  border-radius: 9999px;
  border: 1px solid var(--border-medium);
  background: var(--size-btn-bg);
  gap: 2px;

  button {
    height: 24px;
    padding: 0 11px;
    border: none;
    border-radius: 9999px;
    font-size: 0.72rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.18s ease, color 0.18s ease;
    background: transparent;
    color: var(--text-muted);

    &.active {
      background: var(--btn-primary-bg);
      color: var(--btn-primary-text);
    }

    &:hover:not(.active) {
      color: var(--text-primary);
    }
  }
`;

const CartPillBtn = styled.button`
  height: 34px;
  padding: 0 16px;
  border-radius: 9999px;
  border: 1px solid var(--border-medium);
  background: var(--btn-primary-bg);
  color: var(--btn-primary-text);
  font-size: 0.76rem;
  font-weight: 700;
  cursor: pointer;
  transition: transform 0.18s ease, opacity 0.18s ease;

  &:hover {
    transform: scale(1.03);
  }
`;

const ContentContainer = styled.main`
  flex: 1;
  width: min(100% - 48px, 1280px);
  margin: 0 auto;
  padding: 48px 0 80px;
`;

const EditorialHeader = styled.div`
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  align-items: end;
  gap: 24px;
  margin-bottom: 36px;

  @media (max-width: 780px) {
    grid-template-columns: 1fr;
    gap: 14px;
  }

  h1 {
    font-family: ${({ theme }) => theme.fonts.display};
    font-size: clamp(2.8rem, 6vw, 4.8rem);
    letter-spacing: 0.02em;
    text-transform: uppercase;
    line-height: 0.96;
    margin: 0;
    color: var(--text-primary);

    span.o {
      color: transparent;
      -webkit-text-stroke: 1.5px var(--outline-stroke);
    }
  }

  p.lead {
    font-size: 0.92rem;
    line-height: 1.6;
    color: var(--text-secondary);
    max-width: 44ch;
    margin: 0;
    justify-self: end;

    @media (max-width: 780px) {
      justify-self: start;
    }
  }
`;

const FilterRail = styled.div`
  border-top: 1px solid var(--border-light);
  border-bottom: 1px solid var(--border-light);
  padding: 14px 0;
  margin-bottom: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;

  .tabs-group {
    display: flex;
    align-items: center;
    gap: 6px;
    flex-wrap: wrap;

    button.tab-btn {
      height: 32px;
      padding: 0 14px;
      border-radius: 9999px;
      border: 1px solid transparent;
      background: transparent;
      color: var(--text-muted);
      font-size: 0.76rem;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.16s ease, color 0.16s ease, border-color 0.16s ease;

      &.active {
        background: var(--btn-primary-bg);
        color: var(--btn-primary-text);
      }

      &:hover:not(.active) {
        color: var(--text-primary);
        border-color: var(--border-medium);
      }
    }
  }

  .color-filter-group {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;

    span.lbl {
      font-size: 0.72rem;
      color: var(--text-muted);
      font-weight: 500;
      margin-right: 2px;
    }

    button.color-pill {
      height: 28px;
      padding: 0 10px;
      border-radius: 9999px;
      border: 1px solid var(--border-light);
      background: transparent;
      color: var(--text-muted);
      font-size: 0.72rem;
      font-weight: 500;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      cursor: pointer;
      transition: border-color 0.16s ease, color 0.16s ease, background 0.16s ease;

      span.dot {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.25);
      }

      &.active {
        border-color: var(--text-primary);
        color: var(--text-primary);
        background: var(--size-btn-bg);
        font-weight: 600;
      }

      &:hover:not(.active) {
        color: var(--text-primary);
        border-color: var(--border-medium);
      }
    }
  }
`;

const CategoryStack = styled.div`
  display: flex;
  flex-direction: column;
  gap: 56px;
`;

const CategorySection = styled.section`
  min-height: auto;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 22px;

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

      h2 {
        font-family: ${({ theme }) => theme.fonts.display};
        font-size: clamp(1.6rem, 3vw, 2.35rem);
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

const CatalogGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 32px 24px;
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

const EmptyFilterState = styled.div`
  padding: 64px 20px;
  text-align: center;
  border: 1px dashed var(--border-medium);
  border-radius: 18px;
  color: var(--text-muted);

  p {
    margin: 0 0 16px 0;
    font-size: 0.9rem;
  }

  button {
    height: 36px;
    padding: 0 18px;
    border-radius: 9999px;
    border: 1px solid var(--border-medium);
    background: transparent;
    color: var(--text-primary);
    font-size: 0.78rem;
    font-weight: 600;
    cursor: pointer;

    &:hover {
      background: var(--size-btn-bg);
    }
  }
`;

const ServiceStrip = styled.div`
  margin-top: 72px;
  padding-top: 32px;
  border-top: 1px solid var(--border-light);
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 28px;

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 20px;
  }

  .service-col {
    display: flex;
    flex-direction: column;
    gap: 8px;

    .head {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.84rem;
      font-weight: 700;
      color: var(--text-primary);

      svg {
        width: 16px;
        height: 16px;
        color: var(--gold);
        flex-shrink: 0;
      }
    }

    p {
      font-size: 0.8rem;
      color: var(--text-muted);
      line-height: 1.5;
      margin: 0;
    }
  }
`;

const COLOR_FILTERS = [
  { id: 'all', name: 'All', hex: '' },
  { id: 'washed-black', name: 'Washed Black', hex: '#171719' },
  { id: 'bone-white', name: 'Bone White', hex: '#EFECE6' },
  { id: 'sand-beige', name: 'Sand Beige', hex: '#D3C3AE' },
  { id: 'earth-brown', name: 'Earth Brown', hex: '#4E3B2C' },
];

function classifyCategory(p: Product): 'tees' | 'sweaters' | 'hoodies' | 'other' {
  const cat = (p.category || '').toLowerCase();
  const name = p.name.toLowerCase();
  if (cat.includes('t-shirt') || cat.includes('tee') || name.includes('tee')) return 'tees';
  if (cat.includes('sweater') || name.includes('sweater')) return 'sweaters';
  if (cat.includes('hoodie') || name.includes('hoodie')) return 'hoodies';
  return 'other';
}

export const MerchArchivePage: React.FC<MerchArchivePageProps> = ({
  products,
  onAddToCart,
  onOpenLookbook,
  onOpenSizeGuide,
  onOpenWaitlist,
  onBackToStore,
  onCartClick,
  cartCount,
  isLight,
  onToggleTheme,
}) => {
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'tees' | 'sweaters' | 'hoodies' | 'instock'>('all');
  const [selectedColor, setSelectedColor] = useState<string>('all');

  const counts = useMemo(() => {
    return {
      all: products.length,
      tees: products.filter((p) => classifyCategory(p) === 'tees').length,
      sweaters: products.filter((p) => classifyCategory(p) === 'sweaters').length,
      hoodies: products.filter((p) => classifyCategory(p) === 'hoodies').length,
      instock: products.filter((p) => p.status === 'in_stock' || p.status === 'available').length,
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const cat = classifyCategory(p);
      const catMatch =
        selectedFilter === 'all' ||
        (selectedFilter === 'instock' && (p.status === 'in_stock' || p.status === 'available')) ||
        selectedFilter === cat;

      if (!catMatch) return false;
      if (selectedColor === 'all') return true;
      return Boolean(p.colorways?.some((cw) => cw.id === selectedColor));
    });
  }, [products, selectedFilter, selectedColor]);

  const sections = useMemo(() => {
    const groups = {
      tees: filteredProducts.filter((p) => classifyCategory(p) === 'tees'),
      sweaters: filteredProducts.filter((p) => classifyCategory(p) === 'sweaters'),
      hoodies: filteredProducts.filter((p) => classifyCategory(p) === 'hoodies'),
      other: filteredProducts.filter((p) => classifyCategory(p) === 'other'),
    };
    return [
      { key: 'tees', title: 'T-Shirts', spec: '280 GSM Heavyweight Boxy Cotton', items: groups.tees },
      { key: 'sweaters', title: 'Sweaters', spec: '380 GSM Heavy Fleece Crewnecks', items: groups.sweaters },
      { key: 'hoodies', title: 'Hoodies', spec: '420 GSM French Terry Capsules', items: groups.hoodies },
      { key: 'other', title: 'More Pieces', spec: 'Limited Studio Releases', items: groups.other },
    ].filter((s) => s.items.length > 0);
  }, [filteredProducts]);

  return (
    <PageWrapper>
      <TopBar>
        <div className="inner">
          <div className="left-group">
            <button
              type="button"
              className="back-btn"
              onClick={onBackToStore}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
              </svg>
              <span>Back to Store</span>
            </button>
            <b className="brand">ELOHIM'S LEGACY</b>
          </div>

          <div className="right-group">
            <SegmentedPill role="group" aria-label="Theme switcher">
              <button
                type="button"
                className={!isLight ? 'active' : ''}
                onClick={() => {
                  if (isLight) onToggleTheme();
                }}
              >
                Dark
              </button>
              <button
                type="button"
                className={isLight ? 'active' : ''}
                onClick={() => {
                  if (!isLight) onToggleTheme();
                }}
              >
                Light
              </button>
            </SegmentedPill>
            <CartPillBtn type="button" onClick={onCartClick}>
              Cart ({cartCount})
            </CartPillBtn>
          </div>
        </div>
      </TopBar>

      <ContentContainer>
        <EditorialHeader>
          <h1>
            All <span className="o">Merch</span>
          </h1>
          <p className="lead">
            Heavyweight 280 to 420 GSM cotton garments cut for relaxed drape. New colorways in Bone White, Sand Beige, and Earth Brown arriving soon.
          </p>
        </EditorialHeader>

        <FilterRail>
          <div className="tabs-group">
            <button
              type="button"
              className={`tab-btn ${selectedFilter === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedFilter('all')}
            >
              All ({counts.all})
            </button>
            <button
              type="button"
              className={`tab-btn ${selectedFilter === 'tees' ? 'active' : ''}`}
              onClick={() => setSelectedFilter('tees')}
            >
              T-Shirts ({counts.tees})
            </button>
            <button
              type="button"
              className={`tab-btn ${selectedFilter === 'sweaters' ? 'active' : ''}`}
              onClick={() => setSelectedFilter('sweaters')}
            >
              Sweaters ({counts.sweaters})
            </button>
            <button
              type="button"
              className={`tab-btn ${selectedFilter === 'hoodies' ? 'active' : ''}`}
              onClick={() => setSelectedFilter('hoodies')}
            >
              Hoodies ({counts.hoodies})
            </button>
            <button
              type="button"
              className={`tab-btn ${selectedFilter === 'instock' ? 'active' : ''}`}
              onClick={() => setSelectedFilter('instock')}
            >
              In Stock ({counts.instock})
            </button>
          </div>

          <div className="color-filter-group">
            <span className="lbl">Color:</span>
            {COLOR_FILTERS.map((cf) => (
              <button
                key={cf.id}
                type="button"
                className={`color-pill ${selectedColor === cf.id ? 'active' : ''}`}
                onClick={() => setSelectedColor(cf.id)}
              >
                {cf.hex && <span className="dot" style={{ backgroundColor: cf.hex }} />}
                <span>{cf.name}</span>
              </button>
            ))}
          </div>
        </FilterRail>

        {sections.length > 0 ? (
          <CategoryStack>
            {sections.map((section) => (
              <CategorySection key={section.key} id={`cat-${section.key}`}>
                <div className="cat-header">
                  <div className="cat-left">
                    <h2>{section.title}</h2>
                    <span className="count">
                      {section.items.length} {section.items.length === 1 ? 'piece' : 'pieces'}
                    </span>
                  </div>
                  <span className="cat-spec">{section.spec}</span>
                </div>

                <CatalogGrid>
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
                </CatalogGrid>
              </CategorySection>
            ))}
          </CategoryStack>
        ) : (
          <EmptyFilterState>
            <p>No garments match that filter combination.</p>
            <button
              type="button"
              onClick={() => {
                setSelectedFilter('all');
                setSelectedColor('all');
              }}
            >
              Reset filters
            </button>
          </EmptyFilterState>
        )}

        <ServiceStrip>
          <div className="service-col">
            <div className="head">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="3" width="15" height="13" />
                <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
                <circle cx="5.5" cy="18.5" r="2.5" />
                <circle cx="18.5" cy="18.5" r="2.5" />
              </svg>
              <span>Harare Same-Day Dispatch</span>
            </div>
            <p>
              Orders placed before 2 PM dispatch the same day across Harare, with Swift and Courier Connect delivery nationwide.
            </p>
          </div>

          <div className="service-col">
            <div className="head">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                <line x1="1" y1="10" x2="23" y2="10" />
              </svg>
              <span>Local Payment Options</span>
            </div>
            <p>
              Pay with EcoCash USD, InnBucks, or USD cash on delivery. Confirmed directly via WhatsApp.
            </p>
          </div>

          <div className="service-col">
            <div className="head">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.38 3.46L16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z" />
              </svg>
              <span>Heavyweight Boxy Cut</span>
            </div>
            <p>
              Custom-milled 280 GSM combed cotton tees and upcoming 380 to 420 GSM fleece capsules.
            </p>
          </div>
        </ServiceStrip>
      </ContentContainer>
    </PageWrapper>
  );
};
