import React, { useState, useEffect } from 'react';
import styled from 'styled-components';

interface NavbarProps {
  brandName: string;
  cartCount: number;
  onCartClick: () => void;
  isLight: boolean;
  onToggleTheme: () => void;
  onAdminClick?: () => void;
  onMerchClick?: () => void;
}

const HeaderWrapper = styled.header<{ $isScrolled: boolean }>`
  position: fixed;
  top: ${({ $isScrolled }) => ($isScrolled ? '10px' : '12px')};
  left: 0;
  right: 0;
  margin: 0 auto;
  z-index: 50;
  width: min(100% - 32px, 1140px);
  pointer-events: none;
  transition: top 0.35s cubic-bezier(0.16, 1, 0.3, 1);

  @media (min-width: 768px) {
    width: min(100% - 144px, 1140px);
  }

  @media (min-width: 1560px) {
    width: min(100% - 160px, 1280px);
  }
`;

const HeaderBar = styled.nav<{ $isScrolled: boolean }>`
  pointer-events: auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 0 auto;
  height: 50px;
  width: 100%;
  max-width: ${({ $isScrolled }) => ($isScrolled ? '980px' : '1280px')};
  padding: ${({ $isScrolled }) => ($isScrolled ? '4px 8px 4px 20px' : '4px 0')};
  border-radius: 100px;
  background: ${({ $isScrolled }) => ($isScrolled ? 'var(--nav-bg)' : 'transparent')};
  backdrop-filter: ${({ $isScrolled }) => ($isScrolled ? 'blur(14px)' : 'none')};
  -webkit-backdrop-filter: ${({ $isScrolled }) => ($isScrolled ? 'blur(14px)' : 'none')};
  border: 1px solid ${({ $isScrolled }) => ($isScrolled ? 'var(--border-medium)' : 'transparent')};
  box-shadow: ${({ $isScrolled }) =>
    $isScrolled ? '0 8px 32px rgba(0, 0, 0, 0.16)' : 'none'};
  transition:
    max-width 0.4s cubic-bezier(0.16, 1, 0.3, 1),
    padding 0.35s cubic-bezier(0.16, 1, 0.3, 1),
    background 0.3s ease,
    border-color 0.3s ease,
    box-shadow 0.3s ease;

  @media (min-width: 1560px) {
    max-width: ${({ $isScrolled }) => ($isScrolled ? '1140px' : '1280px')};
  }
`;

const BrandLink = styled.a`
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
  color: var(--text-primary);
  text-shadow: var(--heading-shadow);
  transition: opacity 0.2s ease;

  &:hover {
    opacity: 0.85;
  }

  b {
    font-family: ${({ theme }) => theme.fonts.display};
    font-weight: 400;
    letter-spacing: 0.12em;
    font-size: 1.05rem;
    color: var(--text-primary);
  }
`;

const DesktopControls = styled.div`
  display: none;
  align-items: center;
  gap: 6px;

  @media (min-width: 768px) {
    display: flex;
  }
`;

/* DeepSeek-style ghost pill link with radial ripple hover */
const GhostNavLink = styled.a`
  position: relative;
  overflow: hidden;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 7px 14px;
  border-radius: 100px;
  font-size: 0.86rem;
  font-weight: 500;
  line-height: 1.2;
  color: var(--text-primary);
  border: 1px solid transparent;
  transition:
    border-color 0.2s ease,
    color 0.2s ease;

  &::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 150%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: var(--size-btn-bg);
    transform: translate(-50%, -50%) scale(0);
    transition: transform 0.36s ease-out;
    z-index: -1;
    pointer-events: none;
  }

  &:hover {
    border-color: var(--border-medium);

    &::after {
      transform: translate(-50%, -50%) scale(1);
    }
  }
`;

/* Segmented pill toggle modeled on DeepSeek's locale switcher */
const SegmentedPill = styled.div`
  display: inline-flex;
  align-items: center;
  height: 32px;
  padding: 3px;
  margin-left: 8px;
  border-radius: 100px;
  border: 1px solid var(--border-medium);
  background: var(--size-btn-bg);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  gap: 2px;
`;

const SegmentOption = styled.button<{ $active: boolean }>`
  height: 24px;
  padding: 0 11px;
  border: none;
  border-radius: 100px;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease,
    box-shadow 0.2s ease;
  background: ${({ $active }) => ($active ? 'var(--btn-primary-bg)' : 'transparent')};
  color: ${({ $active }) => ($active ? 'var(--btn-primary-text)' : 'var(--text-muted)')};
  box-shadow: ${({ $active }) => ($active ? '0 1px 4px rgba(0, 0, 0, 0.14)' : 'none')};

  &:hover {
    color: ${({ $active }) => ($active ? 'var(--btn-primary-text)' : 'var(--text-primary)')};
  }
`;

const CartPillBtn = styled.button`
  height: 34px;
  margin-left: 6px;
  padding: 0 16px;
  border-radius: 100px;
  border: 1px solid var(--border-medium);
  background: var(--btn-primary-bg);
  color: var(--btn-primary-text);
  font-size: 0.78rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.12);
  transition:
    transform 0.2s cubic-bezier(0.16, 1, 0.3, 1),
    background 0.2s ease,
    opacity 0.2s ease;

  &:hover {
    transform: scale(1.03);
    background: var(--btn-hover-bg);
  }

  &:active {
    transform: scale(0.97);
  }
`;

const MobileActions = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;

  @media (min-width: 768px) {
    display: none;
  }
`;

const HamburgerBtn = styled.button`
  width: 40px;
  height: 40px;
  border: none;
  background: transparent;
  color: var(--text-primary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border-radius: 100px;
  cursor: pointer;
  transition: background 0.2s ease;

  &:hover {
    background: var(--size-btn-bg);
  }
`;

/* Full-screen mobile overlay matching DeepSeek's .ds-mobile-menu */
const MobileMenuOverlay = styled.div<{ $isOpen: boolean }>`
  position: fixed;
  inset: 0;
  z-index: 9990;
  background: var(--bg);
  color: var(--text-primary);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  opacity: ${({ $isOpen }) => ($isOpen ? 1 : 0)};
  pointer-events: ${({ $isOpen }) => ($isOpen ? 'auto' : 'none')};
  transition: opacity 0.2s ease;

  @media (min-width: 768px) {
    display: none;
  }
`;

const MobileMenuHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 24px;
`;

const MobileMenuLinks = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 12px 24px;
  overflow-y: auto;

  a {
    font-size: 1.125rem;
    font-weight: 500;
    color: var(--text-primary);
    padding: 22px 0;
    border-bottom: 1px solid var(--border-light);
    display: flex;
    align-items: center;
    justify-content: space-between;
    transition: color 0.2s ease;

    &:hover {
      color: var(--gold);
    }
  }
`;

const MobileMenuFooter = styled.div`
  padding: 20px 24px 32px;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const Navbar: React.FC<NavbarProps> = ({
  brandName,
  cartCount,
  onCartClick,
  isLight,
  onToggleTheme,
  onAdminClick,
  onMerchClick,
}) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 60);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  const handleMobileNav = (action?: () => void) => {
    setMobileMenuOpen(false);
    action?.();
  };

  return (
    <>
      <HeaderWrapper $isScrolled={isScrolled}>
        <HeaderBar $isScrolled={isScrolled} aria-label="Main navigation">
          <BrandLink
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          >
            <b>{brandName}</b>
          </BrandLink>

          <DesktopControls>
            <GhostNavLink href="#shop">Shop</GhostNavLink>
            <GhostNavLink
              href="#merch"
              onClick={(e) => {
                e.preventDefault();
                onMerchClick?.();
              }}
              title="All Merchandise Archive"
            >
              All Merch
            </GhostNavLink>
            <GhostNavLink href="#contact">Contact</GhostNavLink>
            <GhostNavLink
              href="#admin"
              onClick={(e) => {
                e.preventDefault();
                onAdminClick?.();
              }}
              title="Studio Merch Command & Admin"
            >
              Admin
            </GhostNavLink>

            <SegmentedPill role="group" aria-label="Theme switcher">
              <SegmentOption
                type="button"
                $active={!isLight}
                onClick={() => {
                  if (isLight) onToggleTheme();
                }}
              >
                Dark
              </SegmentOption>
              <SegmentOption
                type="button"
                $active={isLight}
                onClick={() => {
                  if (!isLight) onToggleTheme();
                }}
              >
                Light
              </SegmentOption>
            </SegmentedPill>

            <CartPillBtn id="cart" type="button" onClick={onCartClick}>
              Cart ({cartCount})
            </CartPillBtn>
          </DesktopControls>

          <MobileActions>
            <CartPillBtn id="cart" type="button" onClick={onCartClick}>
              Cart ({cartCount})
            </CartPillBtn>
            <HamburgerBtn
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              >
                <line x1="4" y1="6" x2="20" y2="6" />
                <line x1="4" y1="12" x2="20" y2="12" />
                <line x1="4" y1="18" x2="20" y2="18" />
              </svg>
            </HamburgerBtn>
          </MobileActions>
        </HeaderBar>
      </HeaderWrapper>

      <MobileMenuOverlay $isOpen={mobileMenuOpen} aria-hidden={!mobileMenuOpen}>
        <MobileMenuHeader>
          <BrandLink
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleMobileNav(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
            }}
          >
            <b>{brandName}</b>
          </BrandLink>
          <HamburgerBtn
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
          >
            <svg
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <line x1="6" y1="6" x2="18" y2="18" />
              <line x1="18" y1="6" x2="6" y2="18" />
            </svg>
          </HamburgerBtn>
        </MobileMenuHeader>

        <MobileMenuLinks>
          <a href="#shop" onClick={() => handleMobileNav()}>
            Shop
          </a>
          <a
            href="#merch"
            onClick={(e) => {
              e.preventDefault();
              handleMobileNav(onMerchClick);
            }}
          >
            All Merch
          </a>
          <a href="#contact" onClick={() => handleMobileNav()}>
            Contact
          </a>
          <a
            href="#admin"
            onClick={(e) => {
              e.preventDefault();
              handleMobileNav(onAdminClick);
            }}
          >
            Admin
          </a>
        </MobileMenuLinks>

        <MobileMenuFooter>
          <SegmentedPill role="group" aria-label="Theme switcher" style={{ marginLeft: 0 }}>
            <SegmentOption
              type="button"
              $active={!isLight}
              onClick={() => {
                if (isLight) onToggleTheme();
              }}
            >
              Dark
            </SegmentOption>
            <SegmentOption
              type="button"
              $active={isLight}
              onClick={() => {
                if (!isLight) onToggleTheme();
              }}
            >
              Light
            </SegmentOption>
          </SegmentedPill>
        </MobileMenuFooter>
      </MobileMenuOverlay>
    </>
  );
};
