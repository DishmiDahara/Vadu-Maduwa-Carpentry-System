import React, { useState, useEffect, useMemo } from 'react';
import { Eye, X, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { api, resolveMediaUrl } from '../services/api';

export default function GalleryPage({ onSelectProductForQuote }) {
  const { t } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [serverGallery, setServerGallery] = useState(null);

  useEffect(() => {
    let active = true;
    api.getGallery()
      .then((items) => {
        if (!active) return;
        if (Array.isArray(items) && items.length > 0) {
          setServerGallery(items);
        }
      })
      .catch(() => {
        // Retain built-in workshop gallery when backend is unreachable
      });
    return () => { active = false; };
  }, []);

  const fallbackGalleryPhotos = useMemo(() => [
    // AUTHENTIC WORKSHOP WOODEN DOORS
    { id: 'd1', title: 'Carved Teak Traditional Main Entrance Door', category: t('catDoors'), image: '/images/doors/IMG_6930.PNG' },
    { id: 'd2', title: 'Solid Mahogany Fluted Arch Room Door', category: t('catDoors'), image: '/images/doors/IMG_6931.PNG' },
    { id: 'd3', title: 'Double Sash Heritage Verandah Door', category: t('catDoors'), image: '/images/doors/IMG_6932.jpg' },
    { id: 'd4', title: 'Geometric 6-Panel Solid Wood Door', category: t('catDoors'), image: '/images/doors/IMG_6934.PNG' },
    { id: 'd5', title: 'Contemporary Minimalist Teak Door', category: t('catDoors'), image: '/images/doors/IMG_6935.PNG' },
    { id: 'd6', title: 'Royal Sunburst Carved Entrance Door', category: t('catDoors'), image: '/images/doors/IMG_6936.PNG' },
    { id: 'd7', title: 'Modern Fluted & Panel Teak Entrance Door', category: t('catDoors'), image: '/images/doors/IMG_6942.PNG' },
    { id: 'd7_2', title: 'Arched Fanlight Floral Carved Mahogany Door', category: t('catDoors'), image: '/images/doors/IMG_6942_2.PNG' },
    { id: 'd8', title: 'Studded Double Teak Door with Transom Grille', category: t('catDoors'), image: '/images/doors/IMG_6950.PNG' },
    { id: 'd8_2', title: 'Half-Glazed Hardwood Entrance Door with Transom', category: t('catDoors'), image: '/images/doors/IMG_6950_2.PNG' },
    { id: 'd9', title: 'Grand Double Teak Entrance Suite with Sidelights', category: t('catDoors'), image: '/images/doors/IMG_7104.PNG' },
    { id: 'd10', title: 'Rustic Iron-Strapped Solid Teak Villa Door', category: t('catDoors'), image: '/images/doors/IMG_7105.PNG' },
    { id: 'd10_2', title: 'Asymmetric Geometric Panel Walnut Door', category: t('catDoors'), image: '/images/doors/IMG_7105_2.PNG' },
    { id: 'd11', title: 'Circular Medallion Double Teak Door', category: t('catDoors'), image: '/images/doors/IMG_7106.PNG' },
    { id: 'd11_2', title: 'Carved Transom Heritage Mahogany Door', category: t('catDoors'), image: '/images/doors/IMG_7106_2.PNG' },
    { id: 'd12', title: 'Single-Panel Dark Espresso Timber Door', category: t('catDoors'), image: '/images/doors/IMG_7109.PNG' },
    { id: 'd12_2', title: '3-Panel Dark Espresso Bedroom Door', category: t('catDoors'), image: '/images/doors/IMG_7109_2.PNG' },
    { id: 'd12_3', title: '6-Panel Classic Walnut Room Door', category: t('catDoors'), image: '/images/doors/IMG_7109_3.PNG' },
    { id: 'd13', title: 'Single-Panel Natural Teak Grain Door', category: t('catDoors'), image: '/images/doors/IMG_7110.PNG' },
    { id: 'd13_2', title: '3-Panel Golden Teak Bedroom Door', category: t('catDoors'), image: '/images/doors/IMG_7110_2.PNG' },
    { id: 'd13_3', title: '6-Panel Natural Finish Timber Door', category: t('catDoors'), image: '/images/doors/IMG_7110_3.PNG' },
    { id: 'd14', title: 'Louvered Bottom Double Bedroom Door', category: t('catDoors'), image: '/images/doors/IMG_7111.PNG' },
    { id: 'd15', title: 'Classic 6-Panel Double Timber Door', category: t('catDoors'), image: '/images/doors/IMG_7112.PNG' },
    { id: 'd15_2', title: 'Circular Arch Double Mahogany Door', category: t('catDoors'), image: '/images/doors/IMG_7112_2.PNG' },
    { id: 'd16', title: 'Brass Diamond Inlay Walnut Room Door', category: t('catDoors'), image: '/images/doors/IMG_7114.PNG' },
    { id: 'd16_2', title: '3-Panel Teak Door with Vertical Flutes', category: t('catDoors'), image: '/images/doors/IMG_7114_2.PNG' },
    { id: 'd16_3', title: '6-Panel Teak Interior Bedroom Door', category: t('catDoors'), image: '/images/doors/IMG_7114_3.PNG' },
    { id: 'd17', title: 'Heritage Iron-Hinge Double Plank Door', category: t('catDoors'), image: '/images/doors/IMG_7115.PNG' },
    { id: 'd17_2', title: 'Fluted Panel Door with Louvered Transom', category: t('catDoors'), image: '/images/doors/IMG_7115_2.PNG' },
    { id: 'd17_3', title: '8-Panel Square Medallion Double Door', category: t('catDoors'), image: '/images/doors/IMG_7115_3.PNG' },
    { id: 'd18', title: 'Transom Grille Double Panel Hardwood Door', category: t('catDoors'), image: '/images/doors/IMG_7116.PNG' },
    { id: 'd18_2', title: 'Curved Moulding Solid Teak Room Door', category: t('catDoors'), image: '/images/doors/IMG_7116_2.PNG' },
    { id: 'd19', title: 'Diagonal Fluted Geometric Teak Door', category: t('catDoors'), image: '/images/doors/IMG_7117.PNG' },
    { id: 'd19_2', title: 'Sunburst Medallion Double Teak Door', category: t('catDoors'), image: '/images/doors/IMG_7117_2.PNG' },
    { id: 'd20', title: 'Arched Fanlight Classical Entrance Door', category: t('catDoors'), image: '/images/doors/IMG_7118.PNG' },
    { id: 'd20_2', title: 'Cathedral Arch Multi-Panel Mahogany Door', category: t('catDoors'), image: '/images/doors/IMG_7118_2.PNG' },
    { id: 'd21', title: 'Diamond Rosette Carved Mahogany Door', category: t('catDoors'), image: '/images/doors/IMG_7119.PNG' },
    { id: 'd21_2', title: 'Arched Carved Transom Double Teak Door', category: t('catDoors'), image: '/images/doors/IMG_7119_2.PNG' },
    { id: 'd22', title: 'Fortress Studded Double Entrance Door', category: t('catDoors'), image: '/images/doors/IMG_7122.PNG' },
    { id: 'd22_2', title: '8-Panel Teak Double Door with Transom', category: t('catDoors'), image: '/images/doors/IMG_7122_2.PNG' },
    { id: 'd23', title: '12-Lite Frosted Glass Timber Door', category: t('catDoors'), image: '/images/doors/IMG_7123.PNG' },
    { id: 'd23_2', title: 'Louvered Arch Double Mahogany Door', category: t('catDoors'), image: '/images/doors/IMG_7123_2.PNG' },
    { id: 'd24', title: 'Asymmetric Double Leaf Mahogany Door', category: t('catDoors'), image: '/images/doors/IMG_7124.PNG' },
    { id: 'd25', title: '8-Panel Mahogany Door with Lion Knocker', category: t('catDoors'), image: '/images/doors/IMG_7125.PNG' },
    { id: 'd26', title: 'Arched French Glass Double Teak Door', category: t('catDoors'), image: '/images/doors/IMG_7126.PNG' },
    { id: 'd26_2', title: 'Floral Fanlight Carved Double Teak Door', category: t('catDoors'), image: '/images/doors/IMG_7126_2.PNG' },
    { id: 'd27', title: 'Frosted Sidelight Mahogany Entrance Door', category: t('catDoors'), image: '/images/doors/IMG_7128.PNG' },
    { id: 'd27_2', title: 'Two-Tone Parquet Block Modern Timber Door', category: t('catDoors'), image: '/images/doors/IMG_7128_2.PNG' },
    { id: 'd28', title: 'Dual Sidelight Classic 4-Panel Entrance Suite', category: t('catDoors'), image: '/images/doors/IMG_7129.PNG' },
    { id: 'd28_2', title: 'Horizontal 4-Panel Golden Teak Room Door', category: t('catDoors'), image: '/images/doors/IMG_7129_2.PNG' },
    { id: 'd29', title: 'Hand-Polished Teak Entrance Door', category: t('catDoors'), image: '/images/doors/07889A89-9286-42DF-93E0-DC977F31C135.jpg' },
    { id: 'd30', title: 'Custom Fitted Solid Wood Room Door', category: t('catDoors'), image: '/images/doors/3AB3F8DD-DE2B-4F19-8A35-4FA1F9C2A213.JPG' },
    { id: 'd31', title: 'Crafted Solid Mahogany Front Door', category: t('catDoors'), image: '/images/doors/95881523-536A-4F48-AA1C-FEBDA96E3BED.jpg' },
    { id: 'd32', title: 'Artisan Carved Single Entrance Door', category: t('catDoors'), image: '/images/doors/D027E213-2136-4E54-84B3-658AED56AB74.jpg' },
    { id: 'd33', title: 'Modern Clean-Line Interior Door', category: t('catDoors'), image: '/images/doors/F3A24679-4C1D-45C5-A741-00C8ABBEE902.jpg' },

    // PANTRY CUPBOARDS
    { id: 'p1', title: 'Modular L-Shape Teak Pantry Suite', category: t('catPantry'), image: '/images/cupboards/IMG_7175.PNG' },
    { id: 'p2', title: 'Luxury Mahogany Pantry & Wine Rack', category: t('catPantry'), image: '/images/cupboards/IMG_7176.PNG' },
    { id: 'p3', title: 'Solid Wood Pantry with Plate Rack', category: t('catPantry'), image: '/images/cupboards/IMG_7177.PNG' },
    { id: 'p4', title: 'Modern Compact Apartment Pantry', category: t('catPantry'), image: '/images/cupboards/IMG_7178.PNG' },
    { id: 'p5', title: 'Deep Pantry Drawers & Storage Units', category: t('catPantry'), image: '/images/cupboards/IMG_7179.PNG' },
    { id: 'p6', title: 'Overhead Wall-Mounted Glass Cabinets', category: t('catPantry'), image: '/images/cupboards/IMG_7180.PNG' },
    { id: 'p7', title: 'Full Wall Fitted Pantry Cupboards', category: t('catPantry'), image: '/images/cupboards/IMG_7181.PNG' },
    { id: 'p8', title: 'Bespoke Island Countertop Unit', category: t('catPantry'), image: '/images/cupboards/IMG_7182.PNG' },
    { id: 'p9', title: 'Natural Teak Grain Pantry Finish', category: t('catPantry'), image: '/images/cupboards/IMG_7183.PNG' },
    { id: 'p10', title: 'Dual-Tone Contemporary Kitchen Cabinets', category: t('catPantry'), image: '/images/cupboards/IMG_7184.PNG' },
    { id: 'p11', title: 'Custom Tall Unit Oven & Microwave Housing', category: t('catPantry'), image: '/images/cupboards/IMG_7185.PNG' },
    { id: 'p12', title: 'Corner Carousel Pantry Cabinet', category: t('catPantry'), image: '/images/cupboards/IMG_7186.PNG' },
    { id: 'p13', title: 'Solid Wood Breakfast Counter & Pantry', category: t('catPantry'), image: '/images/cupboards/IMG_7187.PNG' },
    { id: 'p14', title: 'Classic Traditional Sri Lankan Pantry', category: t('catPantry'), image: '/images/cupboards/IMG_7188.PNG' },
    { id: 'p15', title: 'Under-Sink Moisture Resistant Cabinets', category: t('catPantry'), image: '/images/cupboards/IMG_7189.PNG' },
    { id: 'p16', title: 'Open Display Shelving Kitchen Unit', category: t('catPantry'), image: '/images/cupboards/IMG_7198.PNG' },
    { id: 'p17', title: 'Integrated Cooker Hood Canopy Enclosure', category: t('catPantry'), image: '/images/cupboards/IMG_7199.PNG' },
    { id: 'p18', title: 'Premium Hardwood Pantry Assembly', category: t('catPantry'), image: '/images/cupboards/IMG_7200.PNG' },
    { id: 'p19', title: 'Matte Natural Sealed Teak Cabinets', category: t('catPantry'), image: '/images/cupboards/IMG_7201.PNG' },
    { id: 'p20', title: 'Sleek Finger-Pull Kitchen Cupboards', category: t('catPantry'), image: '/images/cupboards/IMG_7202.PNG' },
    { id: 'p21', title: 'Pantry Tall Larder Storage System', category: t('catPantry'), image: '/images/cupboards/IMG_7204.PNG' },
    { id: 'p22', title: 'High-Gloss Luxury Pantry Cupboard Finish', category: t('catPantry'), image: '/images/cupboards/IMG_7205.PNG' },

    // STAIRCASES & RAILINGS
    { id: 's1', title: 'Solid Teak Floating Tread Staircase', category: t('catStaircases'), image: '/images/stairs/IMG_7160.PNG' },
    { id: 's2', title: 'Grand Curved Mahogany Staircase Suite', category: t('catStaircases'), image: '/images/stairs/IMG_7161.PNG' },
    { id: 's3', title: 'Classic Turned Baluster Timber Railing', category: t('catStaircases'), image: '/images/stairs/IMG_7162.PNG' },
    { id: 's4', title: 'Contemporary Open-Riser Hardwood Staircase', category: t('catStaircases'), image: '/images/stairs/IMG_7163.PNG' },
    { id: 's5', title: 'Heavy Timber Newel Post & Handrail Set', category: t('catStaircases'), image: '/images/stairs/IMG_7164.PNG' },
    { id: 's6', title: 'Modern Geometric Slat Balustrade', category: t('catStaircases'), image: '/images/stairs/IMG_7165.PNG' },
    { id: 's7', title: 'Luxury Duplex Teak Staircase Installation', category: t('catStaircases'), image: '/images/stairs/IMG_7166.PNG' },
    { id: 's8', title: 'Rustic Natural Grain Hardwood Treads', category: t('catStaircases'), image: '/images/stairs/IMG_7167.PNG' },
    { id: 's9', title: 'Tempered Glass & Solid Teak Cap Railing', category: t('catStaircases'), image: '/images/stairs/IMG_7168.PNG' },
    { id: 's10', title: 'Spiral Solid Timber Space-Saver Staircase', category: t('catStaircases'), image: '/images/stairs/IMG_7169.PNG' },
    { id: 's11', title: 'Under-Stair Custom Timber Storage & Cladding', category: t('catStaircases'), image: '/images/stairs/IMG_7170.PNG' },
    { id: 's12', title: 'Heritage Villa Traditional Timber Balustrade', category: t('catStaircases'), image: '/images/stairs/IMG_7171.PNG' },
    { id: 's13', title: 'Cantilever Floating Timber Tread Steps', category: t('catStaircases'), image: '/images/stairs/IMG_7172.PNG' },
    { id: 's14', title: 'High-Gloss Polished Teak Landing Cladding', category: t('catStaircases'), image: '/images/stairs/IMG_7173.PNG' },
    { id: 's15', title: 'Continuous Curved Ramp & Handrail System', category: t('catStaircases'), image: '/images/stairs/IMG_7174.PNG' },
    { id: 's16', title: 'Crafted Hardwood Interior Staircase & Railing', category: t('catStaircases'), image: '/images/stairs/IMG_7203.PNG' }
  ], [t]);

  const galleryPhotos = useMemo(() => {
    if (serverGallery && serverGallery.length > 0) {
      return serverGallery.map((g) => ({
        id: g.id,
        title: g.title || 'Workshop Project',
        category: g.category || 'Wooden Doors',
        image: resolveMediaUrl(g.imageUrl) || '/images/doors/IMG_6930.PNG',
        description: g.description || '',
        completedDate: g.completedDate || ''
      }));
    }
    return fallbackGalleryPhotos;
  }, [serverGallery, fallbackGalleryPhotos]);

  const categories = useMemo(() => {
    const counts = new Map();
    galleryPhotos.forEach((p) => {
      counts.set(p.category, (counts.get(p.category) || 0) + 1);
    });
    return [
      { key: 'All', label: t('all'), count: galleryPhotos.length },
      ...Array.from(counts.entries()).map(([cat, count]) => ({
        key: cat,
        label: cat,
        count
      }))
    ];
  }, [galleryPhotos, t]);

  const filteredPhotos = selectedCategory === 'All'
    ? galleryPhotos
    : galleryPhotos.filter((p) => p.category === selectedCategory);

  const activePhoto = lightboxIndex !== null ? filteredPhotos[lightboxIndex] : null;

  return (
    <div className="bg-[#FBF8F3] text-[#2B190E] min-h-screen pb-16 pt-6 w-full overflow-x-hidden">
      <div className="site-container space-y-6">

        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E8DEC8] pb-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-[#2B190E]">{t('galleryTitle')}</h1>
            <p className="text-xs sm:text-sm text-[#7A6252] mt-0.5 font-medium">{t('gallerySubtitle')}</p>
          </div>
          <div className="text-xs font-bold text-[#8B5E3C] bg-[#FAF4EB] border border-[#E8DEC8] px-3.5 py-1.5 rounded-xl self-start sm:self-auto">
            Showing {filteredPhotos.length} {selectedCategory === 'All' ? 'Workshop Projects' : `${selectedCategory} Photos`}
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
          {categories.map((cat) => {
            const isSel = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => { setSelectedCategory(cat.key); setLightboxIndex(null); }}
                className={`px-4 py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                  isSel
                    ? 'bg-[#3D2415] text-white shadow-sm'
                    : 'bg-white text-[#2B190E] border border-[#E8DEC8] hover:bg-[#FAF4EB]'
                }`}
              >
                <span>{cat.label}</span>
                {cat.count > 0 && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                    isSel ? 'bg-[#8B5E3C] text-white' : 'bg-[#FAF4EB] text-[#8B5E3C]'
                  }`}>
                    {cat.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Photo Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 sm:gap-4 lg:gap-5">
          {filteredPhotos.map((photo, index) => (
            <div
              key={photo.id}
              onClick={() => setLightboxIndex(index)}
              className="group relative h-56 sm:h-64 md:h-72 lg:h-80 rounded-2xl overflow-hidden border border-[#E8DEC8] bg-[#FAF4EB] cursor-pointer shadow-sm hover:shadow-md transition-all flex flex-col justify-end"
            >
              <img
                src={photo.image}
                alt={photo.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 absolute inset-0"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-3 text-white">
                <div className="self-end bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] font-bold flex items-center gap-1">
                  <Eye className="w-3.5 h-3.5 text-amber-300" />
                  <span>{t('view')}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-amber-300 uppercase tracking-wider">{photo.category}</span>
                  <h4 className="text-xs font-bold line-clamp-2 text-white">{photo.title}</h4>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Interactive Lightbox Viewer Modal with Next/Prev Arrows */}
      {activePhoto && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-w-5xl lg:max-w-6xl xl:max-w-7xl w-full bg-[#1D1109] border border-[#4A2E1B] rounded-2xl overflow-hidden shadow-2xl p-3 sm:p-4 text-white space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-2 border-b border-[#3D2415]">
              <div className="flex items-center gap-2">
                <span className="bg-[#8B5E3C] text-white text-xs font-bold px-2.5 py-0.5 rounded-md">
                  Photo {lightboxIndex + 1} of {filteredPhotos.length}
                </span>
                <span className="text-xs text-amber-300/80 uppercase font-semibold">
                  {activePhoto.category}
                </span>
                <h3 className="font-bold text-sm sm:text-base text-amber-100 truncate max-w-md hidden sm:block">
                  {activePhoto.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Main Image with Navigation Arrows */}
            <div className="relative flex items-center justify-center bg-black/50 rounded-xl overflow-hidden min-h-[50vh] max-h-[72vh]">
              <img
                src={activePhoto.image}
                alt={activePhoto.title}
                className="w-full h-auto max-h-[72vh] object-contain"
              />

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((prev) => (prev === 0 ? filteredPhotos.length - 1 : prev - 1));
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center transition-all cursor-pointer border border-white/20"
                title="Previous photo"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((prev) => (prev === filteredPhotos.length - 1 ? 0 : prev + 1));
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center transition-all cursor-pointer border border-white/20"
                title="Next photo"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>

            {/* Details Footer */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div>
                <h3 className="font-bold text-xs sm:text-sm text-amber-200">{activePhoto.title}</h3>
                {activePhoto.description && (
                  <p className="text-[11px] text-amber-200/70 mt-0.5">{activePhoto.description}</p>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[11px] text-gray-400">
                  {activePhoto.completedDate || activePhoto.category}
                </span>
                {onSelectProductForQuote && (
                  <button
                    type="button"
                    onClick={() => {
                      const chosen = activePhoto;
                      setLightboxIndex(null);
                      onSelectProductForQuote({
                        productName: chosen.title,
                        category: chosen.category,
                        imageUrl: chosen.image
                      });
                    }}
                    className="bg-[#8B5E3C] hover:bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>{t('inquireQuote') || 'Inquire / Order'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
