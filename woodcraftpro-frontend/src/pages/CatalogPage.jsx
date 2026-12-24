import React, { useState, useEffect, useMemo } from 'react';
import { Search } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, resolveMediaUrl } from '../services/api';

export default function CatalogPage({ onSelectProductForQuote, onOpenInquiry }) {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [serverProducts, setServerProducts] = useState(null);
  const [serverCategories, setServerCategories] = useState([]);

  useEffect(() => {
    let active = true;
    Promise.all([api.getProducts(), api.getCategories()])
      .then(([prods, cats]) => {
        if (!active) return;
        if (Array.isArray(prods) && prods.length > 0) {
          setServerProducts(prods.filter((p) => p.available !== false));
        }
        if (Array.isArray(cats) && cats.length > 0) {
          setServerCategories(cats);
        }
      })
      .catch(() => {
        // Keep built-in showcase catalog if backend is unreachable
      });
    return () => { active = false; };
  }, []);

  const defaultCarpentryProducts = useMemo(() => [
    { id: '1', title: 'Carved Solid Teak Main Door', category: t('catDoors'), image: '/images/doors/IMG_6930.PNG' },
    { id: '2', title: 'Seasoned Mahogany Bedroom Door', category: t('catDoors'), image: '/images/doors/IMG_7104.PNG' },
    { id: 'd3', title: 'Heavy Timber Double Entrance Door', category: t('catDoors'), image: '/images/doors/IMG_6936.PNG' },
    { id: 'd4', title: 'Modern Fluted & Panel Teak Entrance Door', category: t('catDoors'), image: '/images/doors/IMG_6942.PNG' },
    { id: 'd4_2', title: 'Arched Fanlight Floral Carved Mahogany Door', category: t('catDoors'), image: '/images/doors/IMG_6942_2.PNG' },
    { id: 'd5', title: 'Studded Double Teak Door with Transom Grille', category: t('catDoors'), image: '/images/doors/IMG_6950.PNG' },
    { id: 'd5_2', title: 'Half-Glazed Hardwood Entrance Door with Transom', category: t('catDoors'), image: '/images/doors/IMG_6950_2.PNG' },
    { id: 'd6', title: 'Traditional Sri Lankan Floral Carved Door', category: t('catDoors'), image: '/images/doors/IMG_7110.PNG' },
    { id: 'd6_2', title: 'Classic 3-Panel Natural Teak Bedroom Door', category: t('catDoors'), image: '/images/doors/IMG_7110_2.PNG' },
    { id: 'd7', title: 'Transom Grille Double Panel Hardwood Door', category: t('catDoors'), image: '/images/doors/IMG_7116.PNG' },
    { id: 'd7_2', title: 'Curved Moulding Solid Teak Room Door', category: t('catDoors'), image: '/images/doors/IMG_7116_2.PNG' },
    { id: 'd8', title: 'Arched Fanlight Classical Entrance Door', category: t('catDoors'), image: '/images/doors/IMG_7118.PNG' },
    { id: 'd8_2', title: 'Cathedral Arch Multi-Panel Mahogany Door', category: t('catDoors'), image: '/images/doors/IMG_7118_2.PNG' },
    { id: 'd9', title: 'Rustic Iron-Strapped Solid Teak Villa Door', category: t('catDoors'), image: '/images/doors/IMG_7105.PNG' },
    { id: 'd9_2', title: 'Asymmetric Geometric Panel Walnut Door', category: t('catDoors'), image: '/images/doors/IMG_7105_2.PNG' },
    { id: 'd10', title: 'Circular Medallion Double Teak Door', category: t('catDoors'), image: '/images/doors/IMG_7106.PNG' },
    { id: 'd10_2', title: 'Carved Transom Heritage Mahogany Door', category: t('catDoors'), image: '/images/doors/IMG_7106_2.PNG' },
    { id: 'd11', title: 'Louvered Bottom Double Bedroom Door', category: t('catDoors'), image: '/images/doors/IMG_7111.PNG' },
    { id: 'd12', title: 'Classic 6-Panel Double Timber Door', category: t('catDoors'), image: '/images/doors/IMG_7112.PNG' },
    { id: 'd13', title: 'Brass Diamond Inlay Walnut Room Door', category: t('catDoors'), image: '/images/doors/IMG_7114.PNG' },
    { id: 'd14', title: 'Heritage Iron-Hinge Double Plank Door', category: t('catDoors'), image: '/images/doors/IMG_7115.PNG' },
    { id: '3', title: 'Solid Teak Door Arch & Frame (Uluwahu)', category: t('catDoors'), image: '/images/doors/IMG_6931.PNG' },
    { id: '5', title: 'Modular Teak Kitchen Pantry System', category: t('catPantry'), image: '/images/cupboards/IMG_7175.PNG' },
    { id: '6', title: 'Crafted Hardwood Interior Staircase & Railing', category: t('catStaircases'), image: '/images/stairs/IMG_7203.PNG' },
    { id: 's2', title: 'Solid Teak Floating Tread Staircase', category: t('catStaircases'), image: '/images/stairs/IMG_7160.PNG' },
    { id: 's3', title: 'Grand Curved Mahogany Staircase Suite', category: t('catStaircases'), image: '/images/stairs/IMG_7161.PNG' },
    { id: 's4', title: 'Classic Turned Baluster Timber Railing', category: t('catStaircases'), image: '/images/stairs/IMG_7162.PNG' },
    { id: 's5', title: 'Tempered Glass & Solid Teak Cap Railing', category: t('catStaircases'), image: '/images/stairs/IMG_7168.PNG' },
    { id: 's6', title: 'Contemporary Open-Riser Hardwood Staircase', category: t('catStaircases'), image: '/images/stairs/IMG_7163.PNG' },
    { id: 's7', title: 'Continuous Curved Ramp & Handrail System', category: t('catStaircases'), image: '/images/stairs/IMG_7174.PNG' },
    { id: '9', title: 'Solid Mahogany Pantry & Island Bar Suite', category: t('catPantry'), image: '/images/cupboards/IMG_7176.PNG' },
    { id: '10', title: 'Wall-Mounted Glass-Door Kitchen Wall Cabinet', category: t('catPantry'), image: '/images/cupboards/IMG_7180.PNG' },
    { id: '11', title: 'Custom Hardwood Kitchen Pantry with Plate Rack', category: t('catPantry'), image: '/images/cupboards/IMG_7177.PNG' },
    { id: '12', title: 'L-Shape Solid Wood Kitchen Cabinet Suite', category: t('catPantry'), image: '/images/cupboards/IMG_7185.PNG' },
    { id: '13', title: 'Classic Teak Corner Pantry & Display Shelving', category: t('catPantry'), image: '/images/cupboards/IMG_7189.PNG' },
    { id: '14', title: 'Modern Compact Apartment Pantry Unit', category: t('catPantry'), image: '/images/cupboards/IMG_7178.PNG' },
    { id: '16', title: 'Deep Pantry Storage Drawers & Spice Pull-Out', category: t('catPantry'), image: '/images/cupboards/IMG_7179.PNG' },
    { id: '17', title: 'Full Wall Fitted Tall Pantry Cabinets', category: t('catPantry'), image: '/images/cupboards/IMG_7181.PNG' },
    { id: '18', title: 'Bespoke Central Cooking Island Countertop', category: t('catPantry'), image: '/images/cupboards/IMG_7182.PNG' },
    { id: '19', title: 'Natural Teak Grain Moisture-Sealed Cabinets', category: t('catPantry'), image: '/images/cupboards/IMG_7183.PNG' },
    { id: '20', title: 'Dual-Tone Contemporary Kitchen Pantry Finish', category: t('catPantry'), image: '/images/cupboards/IMG_7184.PNG' },
    { id: '21', title: 'Corner Carousel Wire-Fitting Pantry Cabinet', category: t('catPantry'), image: '/images/cupboards/IMG_7186.PNG' },
    { id: '22', title: 'Solid Wood Breakfast Counter & Pantry Suite', category: t('catPantry'), image: '/images/cupboards/IMG_7187.PNG' },
    { id: '23', title: 'Classic Traditional Sri Lankan Carved Pantry', category: t('catPantry'), image: '/images/cupboards/IMG_7188.PNG' },
    { id: '24', title: 'Integrated Cooker Hood Canopy Wooden Housing', category: t('catPantry'), image: '/images/cupboards/IMG_7199.PNG' },
    { id: '25', title: 'Premium Mortise-and-Tenon Hardwood Pantry Set', category: t('catPantry'), image: '/images/cupboards/IMG_7200.PNG' },
    { id: '26', title: 'Matte Natural Clear Coat Teak Cupboard Suite', category: t('catPantry'), image: '/images/cupboards/IMG_7201.PNG' },
    { id: '27', title: 'Sleek Finger-Pull Handleless Modern Kitchen', category: t('catPantry'), image: '/images/cupboards/IMG_7202.PNG' },
    { id: '28', title: 'Pantry Tall Multi-Shelf Vertical Larder System', category: t('catPantry'), image: '/images/cupboards/IMG_7204.PNG' },
    { id: '29', title: 'High-Gloss Polyurethane Luxury Pantry Suite', category: t('catPantry'), image: '/images/cupboards/IMG_7205.PNG' }
  ], [t]);

  const activeProducts = useMemo(() => {
    if (serverProducts && serverProducts.length > 0) {
      return serverProducts.map((p) => ({
        id: p.id,
        title: p.productName || 'Custom Woodwork',
        productName: p.productName || 'Custom Woodwork',
        category: p.category?.categoryName || 'Custom Furniture',
        woodType: p.woodType || '',
        description: p.description || '',
        featured: Boolean(p.featured),
        displayOrder: Number(p.displayOrder) || 0,
        image: resolveMediaUrl(p.imageUrl) || '/images/doors/IMG_6930.PNG'
      }));
    }
    return defaultCarpentryProducts;
  }, [serverProducts, defaultCarpentryProducts]);

  const categories = useMemo(() => {
    if (serverProducts && serverProducts.length > 0) {
      const catNames = serverCategories.length > 0
        ? serverCategories.map((c) => c.categoryName)
        : Array.from(new Set(activeProducts.map((p) => p.category)));
      return [t('allProducts'), ...catNames];
    }
    return [t('allProducts'), t('catDoors'), t('catPantry'), t('catStaircases')];
  }, [serverProducts, serverCategories, activeProducts, t]);

  const filteredProducts = useMemo(() => {
    return activeProducts
      .filter((p) => {
        const matchesCat = selectedCategory === 'All' || selectedCategory === t('allProducts') || p.category === selectedCategory;
        const q = searchQuery.toLowerCase();
        const matchesSearch = !q || p.title.toLowerCase().includes(q) || (p.woodType || '').toLowerCase().includes(q);
        return matchesCat && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'featured') {
          if (Boolean(b.featured) !== Boolean(a.featured)) return b.featured ? 1 : -1;
          if ((a.displayOrder || 0) !== (b.displayOrder || 0)) return (a.displayOrder || 0) - (b.displayOrder || 0);
        }
        return a.title.localeCompare(b.title);
      });
  }, [activeProducts, selectedCategory, searchQuery, sortBy, t]);

  const handleProductInquiry = (product) => {
    const normalized = {
      ...product,
      productName: product.productName || product.title,
      imageUrl: product.imageUrl || product.image
    };
    if (onSelectProductForQuote) {
      onSelectProductForQuote(normalized);
    } else if (onOpenInquiry) {
      onOpenInquiry();
    }
  };

  return (
    <div className="bg-[#FBF8F3] text-[#2B190E] min-h-screen pb-16 pt-6 w-full">
      <div className="site-container space-y-6">

        {/* Header Bar */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-[#E8DEC8] pb-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#2B190E]">{t('catalogTitle')}</h1>
            <p className="text-xs text-[#7A6252] mt-0.5">{t('catalogSubtitle')}</p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <input
                type="text"
                placeholder={t('searchPlaceholder')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-white border border-[#E8DEC8] rounded-xl text-xs text-[#2B190E] outline-none focus:border-[#8B5E3C]"
              />
              <Search className="w-4 h-4 text-[#7A6252] absolute left-3 top-2.5" />
            </div>

            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#7A6252]">
              <span>{t('sortBy')}</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-white border border-[#E8DEC8] text-[#2B190E] text-xs font-bold rounded-xl px-3 py-2 outline-none focus:border-[#8B5E3C]"
              >
                <option value="featured">Featured</option>
                <option value="name">{t('nameAZ')}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">

          {/* Sidebar */}
          <div className="md:col-span-3 xl:col-span-2 md:sticky md:top-24 lg:top-28 self-start z-20 bg-white border border-[#E8DEC8] rounded-2xl p-4 space-y-1 shadow-sm">
            <h3 className="text-xs font-bold text-[#7A6252] uppercase tracking-wider px-3 py-2 mb-1">{t('categories')}</h3>
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat || (cat === t('allProducts') && selectedCategory === 'All');
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat === t('allProducts') ? 'All' : cat)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between cursor-pointer ${
                    isSelected
                      ? 'bg-[#FAF4EB] text-[#8B5E3C] border border-[#E8DEC8]'
                      : 'text-[#2B190E] hover:bg-[#FAF4EB]/60'
                  }`}
                >
                  <span>{cat}</span>
                  {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-[#8B5E3C]"></span>}
                </button>
              );
            })}
          </div>

          {/* Product Grid */}
          <div className="md:col-span-9 xl:col-span-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-5">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((p) => (
                <div key={p.id} className="bg-white border border-[#E8DEC8] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
                  <div className="h-48 sm:h-52 overflow-hidden bg-[#FAF4EB] relative">
                    <img src={p.image} alt={p.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
                    {p.featured && (
                      <span className="absolute top-2 left-2 bg-amber-500 text-[#180E07] text-[10px] font-black px-2 py-0.5 rounded-md shadow">
                        Featured
                      </span>
                    )}
                  </div>
                  <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-[#8B5E3C] bg-[#FAF4EB] px-2 py-0.5 rounded-md">{p.category}</span>
                      <h3 className="font-bold text-sm text-[#2B190E] line-clamp-2">{p.title}</h3>
                      {p.woodType && (
                        <p className="text-[11px] text-[#7A6252]">{p.woodType}</p>
                      )}
                    </div>
                    <div className="pt-2 border-t border-[#E8DEC8]">
                      <button
                        type="button"
                        onClick={() => handleProductInquiry(p)}
                        className="w-full bg-[#3D2415] hover:bg-[#8B5E3C] text-white py-2 rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer active:scale-95"
                      >
                        {t('inquireQuote')}
                      </button>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full bg-white border border-[#E8DEC8] rounded-2xl p-8 text-center text-xs text-[#7A6252]">
                {t('noProductsFound')}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
