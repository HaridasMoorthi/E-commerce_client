import { Category, Brand } from '../types';

export const BRANDS: Brand[] = [
  { id: 'b1', name: 'Old Money Tailoring', slug: 'old-money-tailoring', logo: '/images/menswear/black-tie-tuxedo-portrait.jpg', isLuxe: true },
  { id: 'b2', name: 'Brioni Milano', slug: 'brioni', logo: '/images/menswear/lake-como-riviera-blazer.jpg', isLuxe: true },
  { id: 'b3', name: 'Ralph Lauren Purple Label', slug: 'ralph-lauren', logo: '/images/menswear/ivory-gurkha-trousers.jpg', isLuxe: true },
  { id: 'b4', name: 'Tom Ford Tailoring', slug: 'tom-ford', logo: '/images/menswear/western-indigo-overshirt.jpg', isLuxe: true },
  { id: 'b5', name: 'Old Money Essentials', slug: 'old-money-essentials', logo: '/images/menswear/ivory-cashmere-sweater.jpg', isLuxe: true },
  { id: 'b6', name: 'Biella Wool Mill', slug: 'biella-wool', logo: '/images/menswear/navy-knit-polo.jpg' },
  { id: 'b7', name: 'Canali 1934', slug: 'canali', logo: '/images/menswear/charcoal-flannel-trousers.jpg' },
  { id: 'b8', name: 'Huntsman London', slug: 'huntsman', logo: '/images/menswear/camel-chesterfield-overcoat.jpg', isLuxe: true }
];

export const CATEGORIES: Category[] = [
  {
    id: 'c-suits',
    name: 'Suits & Tuxedos',
    slug: 'suits-tuxedos',
    gender: 'men',
    image: '/images/menswear/black-tie-tuxedo-portrait.jpg',
    subcategories: [
      {
        id: 'm-tuxedos',
        name: 'Tuxedos & Dinner Suits',
        slug: 'tuxedos',
        items: ['Black-Tie Tuxedos', 'Velvet Dinner Jackets', 'Double-Breasted Tuxedos', 'Silk Lapel Suits', 'Tuxedo Trousers']
      },
      {
        id: 'm-suits',
        name: 'Formal Suits',
        slug: 'suits',
        items: ['Three-Piece Suits', 'Double-Breasted Suits', 'Classic Two-Piece', 'Wool Flannel Suits', 'Linen Summer Suits']
      },
      {
        id: 'm-blazers',
        name: 'Blazers & Sport Coats',
        slug: 'blazers',
        items: ['Navy Club Blazers', 'Tweed Sport Coats', 'Cashmere Blend Blazers', 'Peak Lapel Jackets']
      }
    ]
  },
  {
    id: 'c-shirts',
    name: 'Shirts & Polos',
    slug: 'shirts-polos',
    gender: 'men',
    image: '/images/menswear/white-western-dress-shirt.jpg',
    subcategories: [
      {
        id: 'm-formal-shirts',
        name: 'Dress Shirts',
        slug: 'formal-shirts',
        items: ['Egyptian Oxford Shirts', 'French Cuff Dress Shirts', 'Spread Collar Shirts', 'Tuxedo Bib Shirts']
      },
      {
        id: 'm-polos',
        name: 'Knitted Polos & Casual',
        slug: 'polos',
        items: ['Silk-Cotton Polos', 'Pique Knit Polos', 'Camp Collar Linen Shirts', 'Cashmere Knit Shirts']
      }
    ]
  },
  {
    id: 'c-tshirts',
    name: 'T-Shirts',
    slug: 't-shirts',
    gender: 'men',
    image: '/images/menswear/supima-crew-tshirt.jpg',
    subcategories: [
      {
        id: 'm-crew-tshirts',
        name: 'Crewneck & Pima T-Shirts',
        slug: 'crewneck-tshirts',
        items: ['Heavyweight Supima Crewnecks', 'Pima Cotton V-Necks', 'Relaxed Linen-Jersey Tees', 'Pocket Knit T-Shirts']
      }
    ]
  },
  {
    id: 'c-trousers',
    name: 'Trousers & Chinos',
    slug: 'trousers-chinos',
    gender: 'men',
    image: '/images/menswear/ivory-gurkha-trousers.jpg',
    subcategories: [
      {
        id: 'm-tailored-trousers',
        name: 'Tailored Trousers',
        slug: 'tailored-trousers',
        items: ['High-Waist Gurkha Trousers', 'Pleated Wool Flannels', 'Side-Tab Dress Pants', 'Italian Cotton Chinos']
      }
    ]
  },
  {
    id: 'c-knitwear',
    name: 'Knitwear & Sweaters',
    slug: 'knitwear-sweaters',
    gender: 'men',
    image: '/images/menswear/ivory-cashmere-sweater.jpg',
    subcategories: [
      {
        id: 'm-cashmere',
        name: 'Cashmere & Wool',
        slug: 'cashmere-wool',
        items: ['Cable-Knit Sweaters', 'Cashmere Crewnecks', 'Merino Wool Cardigans', 'Quarter-Zip Knits']
      },
      {
        id: 'm-outerwear',
        name: 'Overcoats & Trench',
        slug: 'overcoats-trench',
        items: ['Cashmere Overcoats', 'Double-Breasted Trenches', 'Chesterfield Wool Coats', 'Peacoats']
      }
    ]
  },
  {
    id: 'c-shoes',
    name: 'Shoes & Accessories',
    slug: 'shoes-accessories',
    gender: 'men',
    image: '/images/menswear/oxblood-penny-loafers.jpg',
    subcategories: [
      {
        id: 'm-shoes',
        name: 'Fine Footwear',
        slug: 'fine-footwear',
        items: ['Goodyear Penny Loafers', 'Oxford Formal Shoes', 'Monk Strap Shoes', 'Chelsea Boots']
      }
    ]
  }
];
