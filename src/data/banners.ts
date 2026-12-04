export interface HeroBanner {
  id: string;
  title: string;
  subtitle: string;
  tag: string;
  desktopImage: string;
  mobileImage: string;
  linkText: string;
  ctaCategory?: string;
  accentColor: string;
}

export const HERO_BANNERS: HeroBanner[] = [
  {
    id: 'hb-1',
    title: 'The Black-Tie Evening Edit',
    subtitle: 'Hand-tailored Savile Row Super 150s wool dinner tuxedos with broad silk grosgrain lapels and French cuffs.',
    tag: 'Savile Row Atelier',
    desktopImage: '/images/menswear/hero-black-tie-tuxedo.jpg',
    mobileImage: '/images/menswear/hero-black-tie-tuxedo.jpg',
    linkText: 'Explore Tuxedos & Suits',
    ctaCategory: 'Suits & Tuxedos',
    accentColor: '#121316'
  },
  {
    id: 'hb-2',
    title: 'Quiet Luxury Cashmere & Tailoring',
    subtitle: 'Grade-A Mongolian oatmeal cable-knit polos layered beneath espresso cashmere sport coats and pleated flannels.',
    tag: 'Autumn / Winter Heritage',
    desktopImage: '/images/menswear/hero-cashmere-library.jpg',
    mobileImage: '/images/menswear/hero-cashmere-library.jpg',
    linkText: 'Shop Cashmere & Knits',
    ctaCategory: 'Knitwear & Sweaters',
    accentColor: '#26211D'
  },
  {
    id: 'hb-3',
    title: 'Gurkha & Pleated Wool Trousers',
    subtitle: 'High-waisted twin-buckle ivory Gurkhas, British charcoal flannel side-tabs, and Northampton penny loafers.',
    tag: 'Sartorial Foundations',
    desktopImage: '/images/menswear/ivory-gurkha-trousers.jpg',
    mobileImage: '/images/menswear/ivory-gurkha-trousers.jpg',
    linkText: 'Shop Tailored Trousers',
    ctaCategory: 'Trousers & Chinos',
    accentColor: '#4A121F'
  }
];

export const BANK_OFFERS = [
  'HDFC Bank: Flat ₹1,500 instant discount on Luxury Credit Cards',
  'Amex Sartorial: Extra 15% off on orders above ₹9,999 with code OLDMONEY15',
  'Instant UPI: Assured ₹250 instant cashback on bespoke menswear',
  'Complimentary Signature White-Glove Courier Delivery on all orders'
];

export interface Moodboard {
  id: string;
  title: string;
  description: string;
  image: string;
  category: string;
}

export const MOODBOARDS: Moodboard[] = [
  {
    id: 'mb-1',
    title: 'Mayfair Black-Tie Evening',
    description: 'Double-breasted barathea wool tuxedo with Grosgrain silk lapels and French cuff evening shirting.',
    image: '/images/menswear/hero-black-tie-tuxedo.jpg',
    category: 'Suits & Tuxedos'
  },
  {
    id: 'mb-2',
    title: 'Lake Como Riviera Tailoring',
    description: 'Unlined navy linen-wool sport coats paired with taupe double-pleated trousers and suede loafers.',
    image: '/images/menswear/lake-como-riviera-blazer.jpg',
    category: 'Suits & Tuxedos'
  },
  {
    id: 'mb-3',
    title: 'Scottish Estate Cashmere & Overcoats',
    description: 'Camel Chesterfield wool overcoats, Mongolian cable-knit cashmere sweaters & charcoal flannel trousers.',
    image: '/images/menswear/camel-chesterfield-overcoat.jpg',
    category: 'Knitwear & Sweaters'
  }
];

export const CURATED_MOODBOARDS = MOODBOARDS;
