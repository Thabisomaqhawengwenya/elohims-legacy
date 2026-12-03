import React, { useEffect, useState } from 'react';
import styled, { keyframes } from 'styled-components';
import { CartItem } from '../hooks/useCart';
import tee1BlackFrontUrl from '../assets/tee1-black-front.png';
import tee1WhiteFrontUrl from '../assets/tee1-white-front.png';
import tee1BeigeFrontUrl from '../assets/tee1-beige-front.jpg';
import tee2FrontUrl from '../assets/tee2-front.jpg';
import tee2WhiteFrontUrl from '../assets/tee2-white-front.jpg';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  subtotal: number;
  onUpdateQuantity: (name: string, size: string, delta: number) => void;
  onRemoveItem: (name: string, size: string) => void;
  onCheckout: (options?: { deliveryCity?: string; paymentMethod?: string }) => void;
}

const fadeIn = keyframes`
  from { opacity: 0; }
  to { opacity: 1; }
`;

const floatIn = keyframes`
  from {
    opacity: 0;
    transform: translateX(24px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
`;

const Overlay = styled.div<{ $isOpen: boolean }>`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.45);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  z-index: 1000;
  display: ${({ $isOpen }) => ($isOpen ? 'flex' : 'none')};
  justify-content: flex-end;
  align-items: center;
  padding: 20px;
  animation: ${fadeIn} 0.22s ease-out;

  @media (max-width: 600px) {
    padding: 10px;
    align-items: flex-end;
  }
`;

/* Floating Frosted-Glass Card inspired by Pinterest reference (minus 3D model) */
const DrawerCard = styled.div`
  width: 100%;
  max-width: 410px;
  max-height: calc(100vh - 40px);
  background: var(--nav-bg);
  backdrop-filter: blur(24px);
  -webkit-backdrop-filter: blur(24px);
  border: 1px solid var(--border-medium);
  border-radius: 26px;
  box-shadow: 0 24px 70px rgba(0, 0, 0, 0.38);
  display: flex;
  flex-direction: column;
  color: var(--text-primary);
  animation: ${floatIn} 0.28s cubic-bezier(0.16, 1, 0.3, 1);
  overflow: hidden;

  @media (max-width: 600px) {
    max-width: 100%;
    max-height: 88vh;
    border-radius: 24px;
  }
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 22px 26px 16px;
  border-bottom: 1px solid var(--border-light);

  .title-group {
    display: flex;
    align-items: baseline;
    gap: 10px;

    h3 {
      font-family: ${({ theme }) => theme.fonts.display};
      font-size: 1.15rem;
      font-weight: 600;
      letter-spacing: 0.04em;
      text-transform: uppercase;
      margin: 0;
      color: var(--text-primary);
    }

    span.count {
      font-size: 0.78rem;
      color: var(--text-muted);
      font-weight: 500;
    }
  }

  button.close-btn {
    background: transparent;
    border: 1px solid var(--border-light);
    color: var(--text-muted);
    width: 32px;
    height: 32px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-size: 0.85rem;
    transition: all 0.2s ease;

    &:hover {
      color: var(--text-primary);
      border-color: var(--border-medium);
      background: var(--size-btn-bg);
    }
  }
`;

const ItemsBody = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 8px 26px;
  display: flex;
  flex-direction: column;

  &::-webkit-scrollbar {
    width: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background: var(--border-medium);
    border-radius: 4px;
  }
`;

const EmptyState = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 48px 16px;

  h4 {
    font-family: ${({ theme }) => theme.fonts.display};
    font-size: 1rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    margin-bottom: 8px;
    color: var(--text-primary);
  }

  p {
    font-size: 0.84rem;
    color: var(--text-muted);
    line-height: 1.5;
    max-width: 240px;
    margin-bottom: 24px;
  }

  button.browse-btn {
    border: 1px solid var(--border-medium);
    background: var(--btn-primary-bg);
    color: var(--btn-primary-text);
    padding: 11px 26px;
    border-radius: 9999px;
    font-size: 0.78rem;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    cursor: pointer;
    transition: transform 0.2s ease, opacity 0.2s ease;

    &:hover {
      transform: scale(1.03);
    }
  }
`;

const CartItemRow = styled.div`
  display: flex;
  gap: 14px;
  padding: 16px 0;
  border-bottom: 1px solid var(--border-light);

  &:last-child {
    border-bottom: none;
  }

  .item-thumb {
    width: 64px;
    height: 64px;
    border-radius: 14px;
    background: radial-gradient(circle at 50% 50%, #e4e6ea 0%, #c6cad1 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    flex-shrink: 0;

    img {
      width: 84%;
      height: 84%;
      object-fit: contain;
      filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.2));
    }
  }

  .item-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    min-width: 0;

    .item-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 8px;

      h5 {
        font-family: ${({ theme }) => theme.fonts.display};
        font-size: 0.88rem;
        letter-spacing: 0.03em;
        text-transform: uppercase;
        margin: 0;
        color: var(--text-primary);
        line-height: 1.3;
      }

      span.price {
        font-family: ${({ theme }) => theme.fonts.display};
        font-size: 0.92rem;
        font-weight: 700;
        color: var(--text-primary);
        flex-shrink: 0;
      }
    }

    .item-bottom {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 10px;

      .meta-left {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 0.76rem;
        color: var(--text-muted);

        button.remove-btn {
          background: transparent;
          border: none;
          color: var(--text-muted);
          cursor: pointer;
          padding: 0;
          font-size: 0.72rem;
          text-decoration: underline;
          text-underline-offset: 2px;
          transition: color 0.15s;

          &:hover {
            color: #ef4444;
          }
        }
      }

      .qty-control {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        border: 1px solid var(--border-medium);
        border-radius: 9999px;
        padding: 2px 9px;
        height: 26px;

        button {
          background: transparent;
          border: none;
          color: var(--text-primary);
          font-weight: 600;
          font-size: 0.85rem;
          cursor: pointer;
          padding: 0 2px;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: opacity 0.15s;

          &:hover {
            opacity: 0.65;
          }
        }

        span.qty {
          font-family: ${({ theme }) => theme.fonts.display};
          font-size: 0.76rem;
          min-width: 14px;
          text-align: center;
        }
      }
    }
  }
`;

const OptionsSection = styled.div`
  padding: 14px 26px;
  border-top: 1px solid var(--border-light);
  display: flex;
  flex-direction: column;
  gap: 12px;

  .option-group {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;

    span.opt-label {
      font-size: 0.72rem;
      font-weight: 600;
      color: var(--text-muted);
      text-transform: uppercase;
      letter-spacing: 0.06em;
      flex-shrink: 0;
    }

    .chip-row {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      justify-content: flex-end;

      button.chip {
        background: transparent;
        border: 1px solid var(--border-light);
        color: var(--text-muted);
        font-size: 0.72rem;
        font-weight: 500;
        padding: 4px 10px;
        border-radius: 9999px;
        cursor: pointer;
        transition: all 0.18s ease;

        &.active {
          background: var(--btn-primary-bg);
          color: var(--btn-primary-text);
          border-color: var(--btn-primary-bg);
          font-weight: 600;
        }

        &:hover:not(.active) {
          color: var(--text-primary);
          border-color: var(--border-medium);
        }
      }
    }
  }
`;

const Footer = styled.div`
  padding: 18px 26px 24px;
  border-top: 1px solid var(--border-light);
  display: flex;
  flex-direction: column;
  gap: 14px;

  .summary-row {
    display: flex;
    justify-content: space-between;
    align-items: baseline;

    span.lbl {
      font-size: 0.8rem;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: var(--text-muted);
      font-weight: 600;
    }

    span.val {
      font-family: ${({ theme }) => theme.fonts.display};
      font-size: 1.25rem;
      font-weight: 700;
      color: var(--text-primary);
    }
  }

  button.checkout-btn {
    width: 100%;
    height: 48px;
    border-radius: 9999px;
    border: none;
    background: var(--btn-primary-bg);
    color: var(--btn-primary-text);
    font-weight: 700;
    font-size: 0.84rem;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: transform 0.2s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s ease;

    &:hover {
      transform: scale(1.015);
      opacity: 0.92;
    }

    &:active {
      transform: scale(0.985);
    }

    svg {
      width: 17px;
      height: 17px;
      fill: currentColor;
    }
  }

  .dispatch-note {
    font-size: 0.72rem;
    color: var(--text-muted);
    text-align: center;
    margin: 0;
  }
`;

const DELIVERY_OPTIONS = [
  { label: 'Harare', value: 'Harare (Same-day)' },
  { label: 'Bulawayo', value: 'Bulawayo (Swift)' },
  { label: 'Nationwide', value: 'Nationwide Zim' },
];

const PAYMENT_OPTIONS = [
  { label: 'EcoCash', value: 'EcoCash USD' },
  { label: 'InnBucks', value: 'InnBucks' },
  { label: 'Cash', value: 'Cash on Delivery' },
];

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  subtotal,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}) => {
  const [selectedCity, setSelectedCity] = useState<string>('Harare (Same-day)');
  const [selectedPayment, setSelectedPayment] = useState<string>('EcoCash USD');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  const totalCount = items.reduce((s, i) => s + i.quantity, 0);

  return (
    <Overlay $isOpen={isOpen} onClick={onClose} role="dialog" aria-modal="true">
      <DrawerCard onClick={(e) => e.stopPropagation()}>
        <Header>
          <div className="title-group">
            <h3>Bag</h3>
            <span className="count">
              {totalCount} {totalCount === 1 ? 'item' : 'items'}
            </span>
          </div>
          <button
            type="button"
            className="close-btn"
            onClick={onClose}
            aria-label="Close cart"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </Header>

        <ItemsBody>
          {items.length === 0 ? (
            <EmptyState>
              <h4>Your Bag Is Empty</h4>
              <p>
                Select your size on any tee to begin your order.
              </p>
              <button
                type="button"
                className="browse-btn"
                onClick={() => {
                  onClose();
                  const target = document.getElementById('shop');
                  if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
              >
                Browse Merch
              </button>
            </EmptyState>
          ) : (
            items.map((item) => {
              const isTee2 =
                item.name.toLowerCase().includes('lord') ||
                item.name.toLowerCase().includes("can't");
              const isWhite = item.name.toLowerCase().includes('white');
              const isBeige = item.name.toLowerCase().includes('beige');
              const itemThumb = isTee2
                ? isWhite
                  ? tee2WhiteFrontUrl
                  : tee2FrontUrl
                : isBeige
                  ? tee1BeigeFrontUrl
                  : isWhite
                    ? tee1WhiteFrontUrl
                    : tee1BlackFrontUrl;

              return (
                <CartItemRow key={`${item.name}-${item.size}`}>
                  <div className="item-thumb">
                    <img src={itemThumb} alt={item.name} />
                  </div>
                  <div className="item-info">
                    <div className="item-top">
                      <h5>{item.name}</h5>
                      <span className="price">${item.price * item.quantity}</span>
                    </div>
                    <div className="item-bottom">
                      <div className="meta-left">
                        <span>Size {item.size}</span>
                        <button
                          type="button"
                          className="remove-btn"
                          onClick={() => onRemoveItem(item.name, item.size)}
                        >
                          Remove
                        </button>
                      </div>
                      <div className="qty-control">
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.name, item.size, -1)
                          }
                          aria-label="Decrease quantity"
                        >
                          –
                        </button>
                        <span className="qty">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateQuantity(item.name, item.size, 1)
                          }
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>
                </CartItemRow>
              );
            })
          )}
        </ItemsBody>

        {items.length > 0 && (
          <>
            <OptionsSection>
              <div className="option-group">
                <span className="opt-label">Delivery</span>
                <div className="chip-row">
                  {DELIVERY_OPTIONS.map((city) => (
                    <button
                      key={city.value}
                      type="button"
                      className={`chip ${selectedCity === city.value ? 'active' : ''}`}
                      onClick={() => setSelectedCity(city.value)}
                    >
                      {city.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="option-group">
                <span className="opt-label">Payment</span>
                <div className="chip-row">
                  {PAYMENT_OPTIONS.map((pm) => (
                    <button
                      key={pm.value}
                      type="button"
                      className={`chip ${selectedPayment === pm.value ? 'active' : ''}`}
                      onClick={() => setSelectedPayment(pm.value)}
                    >
                      {pm.label}
                    </button>
                  ))}
                </div>
              </div>
            </OptionsSection>

            <Footer>
              <div className="summary-row">
                <span className="lbl">Total</span>
                <span className="val">${subtotal} USD</span>
              </div>
              <button
                type="button"
                className="checkout-btn"
                onClick={() =>
                  onCheckout({
                    deliveryCity: selectedCity,
                    paymentMethod: selectedPayment,
                  })
                }
              >
                <svg viewBox="0 0 24 24">
                  <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0012.04 2zm5.78 14.07c-.24.68-1.4 1.29-1.93 1.37-.5.08-1.15.11-3.32-.78-2.77-1.15-4.57-3.95-4.71-4.14-.14-.19-1.12-1.49-1.12-2.85 0-1.35.71-2.02.96-2.29.25-.28.55-.35.74-.35.18 0 .37 0 .53.01.17.01.4.06.62.53.24.52.82 2 .89 2.15.07.15.11.33.02.53-.1.19-.15.31-.29.49-.15.18-.31.39-.45.53-.15.15-.31.31-.13.62.18.31.79 1.3 1.7 2.11 1.17 1.04 2.15 1.37 2.46 1.52.31.15.49.13.67-.08.19-.21.79-.92 1-1.24.21-.31.43-.26.71-.16.29.1 1.83.86 2.15 1.02.31.16.52.24.6.37.07.13.07.76-.17 1.44z" />
                </svg>
                Order via WhatsApp · ${subtotal}
              </button>
              <p className="dispatch-note">
                Harare same-day dispatch · EcoCash, InnBucks & USD Cash
              </p>
            </Footer>
          </>
        )}
      </DrawerCard>
    </Overlay>
  );
};
