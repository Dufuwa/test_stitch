import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

interface StitchPageProps {
  readonly htmlContent: string;
}

// Icon name -> route
const ICON_ROUTES: Record<string, string> = {
  'shopping_bag': '/cart',
  'search': '/search',
  'favorite': '/wishlist',
  'favorite_border': '/wishlist',
  'person': '/login',
  'person_outline': '/login',
  'home': '/',
};

// Text keyword -> route (longest match first)
const TEXT_ROUTES: [string, string][] = [
  ['shop collection', '/essentials'],
  ['view lookbook', '/about'],
  ['shop all', '/essentials'],
  ['new arrivals', '/essentials'],
  ['view all', '/essentials'],
  ['add to bag', '/cart'],
  ['continue to payment', '/checkout'],
  ['place order', '/confirmation'],
  ['order history', '/orders'],
  ['order confirmation', '/confirmation'],
  ['sign up', '/login'],
  ['sign in', '/login'],
  ['contact us', '/contact'],
  ['about us', '/about'],
  ['support center', '/support'],
  ['home', '/'],
  ['shop', '/essentials'],
  ['essentials', '/essentials'],
  ['wishlist', '/wishlist'],
  ['checkout', '/checkout'],
  ['confirmation', '/confirmation'],
  ['orders', '/orders'],
  ['support', '/support'],
  ['contact', '/contact'],
  ['journal', '/about'],
  ['about', '/about'],
  ['login', '/login'],
  ['account', '/login'],
  ['search', '/search'],
];

function extractBodyContent(html: string): string {
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  return bodyMatch ? bodyMatch[1] : html;
}

function getIconName(el: HTMLElement): string | null {
  // Check data-icon attribute on the element or any ancestor up to 3 levels
  let cur: HTMLElement | null = el;
  for (let i = 0; i < 4; i++) {
    if (!cur) break;
    const icon = cur.getAttribute('data-icon');
    if (icon) return icon;
    cur = cur.parentElement;
  }
  // Also check children
  const child = el.querySelector('[data-icon]');
  if (child) return child.getAttribute('data-icon');
  return null;
}

export const StitchPage: React.FC<StitchPageProps> = ({ htmlContent }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const bodyContent = extractBodyContent(htmlContent);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;

      // Find the closest interactive element (button or anchor)
      const clickable = target.closest('a, button') as HTMLElement | null;
      if (!clickable) return;

      // 1. Icon-based routing (data-icon attribute)
      const iconName = getIconName(target);
      if (iconName && ICON_ROUTES[iconName]) {
        e.preventDefault();
        navigate(ICON_ROUTES[iconName]);
        return;
      }

      // 2. Text-based routing
      const text = (clickable.textContent || '').toLowerCase().trim();
      for (const [keyword, route] of TEXT_ROUTES) {
        if (text.includes(keyword)) {
          e.preventDefault();
          navigate(route);
          return;
        }
      }

      // 3. Product card clicks -> product detail
      const isProductCard = clickable.closest('[class*="aspect-square"], [class*="product"]');
      if (isProductCard) {
        e.preventDefault();
        navigate('/product');
        return;
      }

      // 4. Prevent dead # links from reloading
      const href = clickable.getAttribute('href');
      if (href === '#' || href === '') {
        e.preventDefault();
      }
    };

    container.addEventListener('click', handleClick);
    return () => container.removeEventListener('click', handleClick);
  }, [navigate]);

  return (
    <div
      ref={containerRef}
      dangerouslySetInnerHTML={{ __html: bodyContent }}
    />
  );
};

export default StitchPage;
