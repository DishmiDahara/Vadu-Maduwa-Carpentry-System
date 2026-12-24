import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  ArrowRight, 
  ChevronLeft, 
  ChevronRight, 
  ShieldCheck, 
  Award, 
  Hammer, 
  Truck, 
  Wrench, 
  Paintbrush, 
  Package,
  Eye,
  X,
  DoorOpen,
  Grid2x2,
  Layers,
  Columns3,
  Leaf,
  Trees
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function HomePage({ setActiveTab, onSelectProductForQuote, onOpenInquiry }) {
  const { t } = useLanguage();
  const [wishlist, setWishlist] = useState({});
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [pantryLightboxIndex, setPantryLightboxIndex] = useState(null);
  const [showAllPantryPhotos, setShowAllPantryPhotos] = useState(false);
  const [doorLightboxIndex, setDoorLightboxIndex] = useState(null);
  const [showAllDoorPhotos, setShowAllDoorPhotos] = useState(false);
  const [staircaseLightboxIndex, setStaircaseLightboxIndex] = useState(null);
  const [showAllStaircasePhotos, setShowAllStaircasePhotos] = useState(false);

  // All 16 authentic staircase project photos from "images\wadu maduwa\Wadu maduwa 3"
  const allStaircasePhotos = [
    { id: 1, src: '/images/stairs/IMG_7160.PNG', title: 'Solid Teak Floating Tread Staircase', desc: 'Minimalist cantilever wooden steps with polyurethane finish' },
    { id: 2, src: '/images/stairs/IMG_7161.PNG', title: 'Grand Curved Mahogany Staircase Suite', desc: 'Bespoke architectural curved flight with handcrafted risers' },
    { id: 3, src: '/images/stairs/IMG_7162.PNG', title: 'Classic Turned Baluster Timber Railing', desc: 'Traditional fluted balusters and smooth ergonomic handrail' },
    { id: 4, src: '/images/stairs/IMG_7163.PNG', title: 'Contemporary Open-Riser Hardwood Staircase', desc: 'Allows ambient daylight to flow between floors with solid teak steps' },
    { id: 5, src: '/images/stairs/IMG_7164.PNG', title: 'Heavy Timber Newel Post & Handrail Set', desc: 'Carved decorative master newel post with solid brass fittings' },
    { id: 6, src: '/images/stairs/IMG_7165.PNG', title: 'Modern Geometric Slat Balustrade', desc: 'Vertical timber batten screen railing for modern residences' },
    { id: 7, src: '/images/stairs/IMG_7166.PNG', title: 'Luxury Duplex Teak Staircase Installation', desc: 'Complete dual-flight staircase with intermediate landing platform' },
    { id: 8, src: '/images/stairs/IMG_7167.PNG', title: 'Rustic Natural Grain Hardwood Treads', desc: 'Anti-slip routed nosing profiles with deep natural grain protection' },
    { id: 9, src: '/images/stairs/IMG_7168.PNG', title: 'Tempered Glass & Solid Teak Cap Railing', desc: 'Modern frameless glass panels fitted with solid teak groove capping' },
    { id: 10, src: '/images/stairs/IMG_7169.PNG', title: 'Spiral Solid Timber Space-Saver Staircase', desc: 'Artisan turned central column with fan-shaped wooden treads' },
    { id: 11, src: '/images/stairs/IMG_7170.PNG', title: 'Under-Stair Custom Timber Storage & Cladding', desc: 'Seamless matching wood paneling and integrated pull-out cabinets' },
    { id: 12, src: '/images/stairs/IMG_7171.PNG', title: 'Heritage Villa Traditional Timber Balustrade', desc: 'Colonial Sri Lankan style turned timber spindles and handrails' },
    { id: 13, src: '/images/stairs/IMG_7172.PNG', title: 'Cantilever Floating Timber Tread Steps', desc: 'Steel core embedded solid teak treads with heavy lacquer coat' },
    { id: 14, src: '/images/stairs/IMG_7173.PNG', title: 'High-Gloss Polished Teak Landing Cladding', desc: 'Mirror finish polyurethane coating designed for high foot traffic' },
    { id: 15, src: '/images/stairs/IMG_7174.PNG', title: 'Continuous Curved Ramp & Handrail System', desc: 'Hand-carved curved transition volute and smooth gooseneck joints' },
    { id: 16, src: '/images/stairs/IMG_7203.PNG', title: 'Crafted Hardwood Interior Staircase & Railing', desc: 'Seasoned timber structure with mortise joinery and safety balusters' }
  ];

  // All authentic wooden door photos displayed as individual single-door cards
  const allWoodenDoorPhotos = [
    { id: 1, src: '/images/doors/IMG_6930.PNG', title: 'Carved Teak Traditional Main Entrance Door', desc: 'Handcrafted traditional Sri Lankan floral carving with raised border mouldings' },
    { id: 2, src: '/images/doors/IMG_6931.PNG', title: 'Solid Mahogany Fluted Arch Room Door', desc: 'Sleek fluted timber panels with durable polyurethane polish' },
    { id: 3, src: '/images/doors/IMG_6932.jpg', title: 'Double Sash Heritage Verandah Door', desc: 'Classic bungalow style twin doors with solid brass fittings' },
    { id: 4, src: '/images/doors/IMG_6934.PNG', title: 'Geometric 6-Panel Solid Wood Door', desc: 'Seasoned timber construction with clean bevelled panel details' },
    { id: 5, src: '/images/doors/IMG_6935.PNG', title: 'Contemporary Minimalist Teak Door', desc: 'Smooth horizontal grain finish with subtle shadow line grooves' },
    { id: 6, src: '/images/doors/IMG_6936.PNG', title: 'Royal Sunburst Carved Entrance Door', desc: 'Intricate radial ray carving on heavy duty seasoned teak' },
    { id: 7, src: '/images/doors/IMG_6942.PNG', title: 'Modern Fluted & Panel Teak Entrance Door', desc: 'Full height solid teak door with fluted upper panels and transom frame' },
    { id: 701, src: '/images/doors/IMG_6942_2.PNG', title: 'Arched Fanlight Floral Carved Mahogany Door', desc: 'Handcrafted arched top fanlight with central floral medallion carving' },
    { id: 8, src: '/images/doors/IMG_6950.PNG', title: 'Studded Double Teak Door with Transom Grille', desc: 'Hand-shaped double entrance door with lattice top transom' },
    { id: 801, src: '/images/doors/IMG_6950_2.PNG', title: 'Half-Glazed Hardwood Entrance Door with Transom', desc: 'Upper arched glass viewing panel with solid lower timber panels' },
    { id: 9, src: '/images/doors/IMG_7104.PNG', title: 'Grand Double Teak Entrance Suite with Sidelights', desc: 'Luxury arched header with matching glass sidelight frames' },
    { id: 10, src: '/images/doors/IMG_7105.PNG', title: 'Rustic Iron-Strapped Solid Teak Villa Door', desc: 'Heavy plank timber door with wrought-iron strap hardware' },
    { id: 1001, src: '/images/doors/IMG_7105_2.PNG', title: 'Asymmetric Geometric Panel Walnut Door', desc: 'Mortise & tenon joinery in seasoned mahogany for indoor bedrooms' },
    { id: 11, src: '/images/doors/IMG_7106.PNG', title: 'Circular Medallion Double Teak Door', desc: 'Twin entrance doors with central circular arch routing' },
    { id: 1101, src: '/images/doors/IMG_7106_2.PNG', title: 'Carved Transom Heritage Mahogany Door', desc: 'Intricately carved floral centerpiece and top fretwork transom' },
    { id: 12, src: '/images/doors/IMG_7109.PNG', title: 'Single-Panel Dark Espresso Timber Door', desc: 'Deep recessed single panel door in dark walnut finish' },
    { id: 1201, src: '/images/doors/IMG_7109_2.PNG', title: '3-Panel Dark Espresso Bedroom Door', desc: 'Balanced three-panel solid wood interior door' },
    { id: 1202, src: '/images/doors/IMG_7109_3.PNG', title: '6-Panel Classic Walnut Room Door', desc: 'Traditional six-panel raised bevel timber door' },
    { id: 13, src: '/images/doors/IMG_7110.PNG', title: 'Single-Panel Natural Teak Grain Door', desc: 'Showcases rich vertical teak heartwood grain' },
    { id: 1301, src: '/images/doors/IMG_7110_2.PNG', title: '3-Panel Golden Teak Bedroom Door', desc: 'Warm golden teak finish with three raised panels' },
    { id: 1302, src: '/images/doors/IMG_7110_3.PNG', title: '6-Panel Natural Finish Timber Door', desc: 'Classic colonial six-panel solid wood door' },
    { id: 14, src: '/images/doors/IMG_7111.PNG', title: 'Louvered Bottom Double Bedroom Door', desc: 'Fluted upper panels with ventilated lower louver grille' },
    { id: 15, src: '/images/doors/IMG_7112.PNG', title: 'Classic 6-Panel Double Timber Door', desc: 'Weatherproof exterior PU sealant designed for Sri Lankan climate' },
    { id: 1501, src: '/images/doors/IMG_7112_2.PNG', title: 'Circular Arch Double Mahogany Door', desc: 'Heavy double door with sculpted circular center panels' },
    { id: 16, src: '/images/doors/IMG_7114.PNG', title: 'Brass Diamond Inlay Walnut Room Door', desc: 'Six-panel dark timber door with decorative diamond accents' },
    { id: 1601, src: '/images/doors/IMG_7114_2.PNG', title: '3-Panel Teak Door with Vertical Flutes', desc: 'Precision fitted to seasoned 4x3 teak door frame' },
    { id: 1602, src: '/images/doors/IMG_7114_3.PNG', title: '6-Panel Teak Interior Bedroom Door', desc: 'Clean bevelled six-panel solid teak construction' },
    { id: 17, src: '/images/doors/IMG_7115.PNG', title: 'Heritage Iron-Hinge Double Plank Door', desc: 'Traditional slatted transom with wrought-iron strap hinges' },
    { id: 1701, src: '/images/doors/IMG_7115_2.PNG', title: 'Fluted Panel Door with Louvered Transom', desc: 'Vertical fluted panels with overhead ventilation grille' },
    { id: 1702, src: '/images/doors/IMG_7115_3.PNG', title: '8-Panel Square Medallion Double Door', desc: 'Symmetrical coffered panels with brass lever handle' },
    { id: 18, src: '/images/doors/IMG_7116.PNG', title: 'Transom Grille Double Panel Hardwood Door', desc: 'Lattice top window above 8-panel studded double doors' },
    { id: 1801, src: '/images/doors/IMG_7116_2.PNG', title: 'Curved Moulding Solid Teak Room Door', desc: 'Flowing contoured arch rails with high-gloss PU polish' },
    { id: 19, src: '/images/doors/IMG_7117.PNG', title: 'Diagonal Fluted Geometric Teak Door', desc: 'Machined precision diagonal grooves with satin polyurethane coating' },
    { id: 1901, src: '/images/doors/IMG_7117_2.PNG', title: 'Sunburst Medallion Double Teak Door', desc: 'Radial carved centerpiece on solid double entrance doors' },
    { id: 20, src: '/images/doors/IMG_7118.PNG', title: 'Arched Fanlight Classical Entrance Door', desc: 'Fluted columns and radial fanlight arch entrance suite' },
    { id: 2001, src: '/images/doors/IMG_7118_2.PNG', title: 'Cathedral Arch Multi-Panel Mahogany Door', desc: 'Deep-moulded arch top panels with brass mortise lock' },
    { id: 21, src: '/images/doors/IMG_7119.PNG', title: 'Diamond Rosette Carved Mahogany Door', desc: 'Hand-carved central floral diamond relief on dark mahogany' },
    { id: 2101, src: '/images/doors/IMG_7119_2.PNG', title: 'Arched Carved Transom Double Teak Door', desc: 'Natural golden teak double door with carved fanlight arch' },
    { id: 22, src: '/images/doors/IMG_7122.PNG', title: 'Fortress Studded Double Entrance Door', desc: 'Grilled peep windows and brass strap fittings on solid timber' },
    { id: 2201, src: '/images/doors/IMG_7122_2.PNG', title: '8-Panel Teak Double Door with Transom', desc: 'Glass-and-louver top transom over classic 8-panel double doors' },
    { id: 23, src: '/images/doors/IMG_7123.PNG', title: '12-Lite Frosted Glass Timber Door', desc: 'Daylight glass grid upper section with solid lower panels' },
    { id: 2301, src: '/images/doors/IMG_7123_2.PNG', title: 'Louvered Arch Double Mahogany Door', desc: 'Curved louver fanlight with carved panel double doors' },
    { id: 24, src: '/images/doors/IMG_7124.PNG', title: 'Asymmetric Double Leaf Mahogany Door', desc: 'Wide main leaf and narrow side leaf with sculpted arch panels' },
    { id: 25, src: '/images/doors/IMG_7125.PNG', title: '8-Panel Mahogany Door with Lion Knocker', desc: ' Brass lion-head ring knocker on deep coffered mahogany panels' },
    { id: 26, src: '/images/doors/IMG_7126.PNG', title: 'Arched French Glass Double Teak Door', desc: 'Full-height glass pane double doors with arched top rail' },
    { id: 2601, src: '/images/doors/IMG_7126_2.PNG', title: 'Floral Fanlight Carved Double Teak Door', desc: 'Openwork floral carved arch above contoured double doors' },
    { id: 27, src: '/images/doors/IMG_7128.PNG', title: 'Frosted Sidelight Mahogany Entrance Door', desc: 'Single 3-panel door paired with vertical frosted glass sidelight' },
    { id: 2701, src: '/images/doors/IMG_7128_2.PNG', title: 'Two-Tone Parquet Block Modern Timber Door', desc: 'Contemporary geometric wood-grain block inlay with bar pull' },
    { id: 28, src: '/images/doors/IMG_7129.PNG', title: 'Dual Sidelight Classic 4-Panel Entrance Suite', desc: 'Full entrance ensemble with twin 5-lite glass sidelights' },
    { id: 2801, src: '/images/doors/IMG_7129_2.PNG', title: 'Horizontal 4-Panel Golden Teak Room Door', desc: 'Clean horizontal raised panels in warm natural teak' },
    { id: 29, src: '/images/doors/07889A89-9286-42DF-93E0-DC977F31C135.jpg', title: 'Hand-Polished Teak Entrance Door', desc: 'Mirror PU finish showing exquisite grain and golden tones' },
    { id: 30, src: '/images/doors/3AB3F8DD-DE2B-4F19-8A35-4FA1F9C2A213.JPG', title: 'Custom Fitted Solid Wood Room Door', desc: 'Installed on site with mortise lock and premium hinges' },
    { id: 31, src: '/images/doors/95881523-536A-4F48-AA1C-FEBDA96E3BED.jpg', title: 'Crafted Solid Mahogany Front Door', desc: 'Heavy duty timber core with termite-proof treatment' },
    { id: 32, src: '/images/doors/D027E213-2136-4E54-84B3-658AED56AB74.jpg', title: 'Artisan Carved Single Entrance Door', desc: 'Detailed hand chiseled floral ornamentation by master carpenters' },
    { id: 33, src: '/images/doors/F3A24679-4C1D-45C5-A741-00C8ABBEE902.jpg', title: 'Modern Clean-Line Interior Door', desc: 'Minimalist aesthetic for modern apartment or hotel interiors' }
  ];

  // All 23 authentic project photos from "images\wadu maduwa\Wadu maduwa 2"
  const allPantryCupboardPhotos = [
    { id: 1, src: '/images/cupboards/IMG_7175.PNG', title: 'Modular L-Shape Teak Pantry Suite', desc: 'Granite countertop with overhead glass display cupboards' },
    { id: 2, src: '/images/cupboards/IMG_7176.PNG', title: 'Luxury Mahogany Pantry & Wine Rack', desc: 'Hanging wine glass rack with solid timber island counter' },
    { id: 3, src: '/images/cupboards/IMG_7177.PNG', title: 'Solid Wood Pantry with Plate Rack', desc: 'Integrated stainless steel drainage rack and seasoning cabinets' },
    { id: 4, src: '/images/cupboards/IMG_7178.PNG', title: 'Modern Compact Apartment Pantry', desc: 'Space-saving modular cupboards with soft-close hinges' },
    { id: 5, src: '/images/cupboards/IMG_7179.PNG', title: 'Deep Pantry Drawers & Storage Units', desc: 'Heavy-duty soft close drawer runners and spice pull-out' },
    { id: 6, src: '/images/cupboards/IMG_7180.PNG', title: 'Overhead Wall-Mounted Glass Cabinets', desc: 'Frosted glass doors with built-in LED ambient under-lighting' },
    { id: 7, src: '/images/cupboards/IMG_7181.PNG', title: 'Full Wall Fitted Pantry Cupboards', desc: 'Floor-to-ceiling storage units with solid teak handles' },
    { id: 8, src: '/images/cupboards/IMG_7182.PNG', title: 'Bespoke Island Countertop Unit', desc: 'Central cooking island with breakfast bar seating overhang' },
    { id: 9, src: '/images/cupboards/IMG_7183.PNG', title: 'Natural Teak Grain Pantry Finish', desc: 'Moisture resistant polyurethane sealed natural teak grain' },
    { id: 10, src: '/images/cupboards/IMG_7184.PNG', title: 'Dual-Tone Contemporary Kitchen Cabinets', desc: 'Modern minimalist finish with flush cabinetry panels' },
    { id: 11, src: '/images/cupboards/IMG_7185.PNG', title: 'Custom Tall Unit Oven & Microwave Housing', desc: 'Built-in appliance column with upper and lower storage' },
    { id: 12, src: '/images/cupboards/IMG_7186.PNG', title: 'Corner Carousel Pantry Cabinet', desc: 'Maximum corner accessibility with revolving wire basket fittings' },
    { id: 13, src: '/images/cupboards/IMG_7187.PNG', title: 'Solid Wood Breakfast Counter & Pantry', desc: 'Warm mahogany breakfast bar adjoining main pantry unit' },
    { id: 14, src: '/images/cupboards/IMG_7188.PNG', title: 'Classic Traditional Sri Lankan Pantry', desc: 'Handcrafted timber mouldings and fluted wooden pillars' },
    { id: 15, src: '/images/cupboards/IMG_7189.PNG', title: 'Under-Sink Moisture Resistant Cabinets', desc: 'Specially treated water-resistant teak carcass for sink area' },
    { id: 16, src: '/images/cupboards/IMG_7198.PNG', title: 'Open Display Shelving Kitchen Unit', desc: 'Decorative solid timber floating spice and cup shelves' },
    { id: 17, src: '/images/cupboards/IMG_7199.PNG', title: 'Integrated Cooker Hood Canopy Enclosure', desc: 'Timber framed extraction hood housing matching cupboard finish' },
    { id: 18, src: '/images/cupboards/IMG_7200.PNG', title: 'Premium Hardwood Pantry Assembly', desc: 'Precision mortise and tenon joinery on solid cabinet frames' },
    { id: 19, src: '/images/cupboards/IMG_7201.PNG', title: 'Matte Natural Sealed Teak Cabinets', desc: 'Scratch resistant PU matte clear coat preserving authentic texture' },
    { id: 20, src: '/images/cupboards/IMG_7202.PNG', title: 'Sleek Finger-Pull Kitchen Cupboards', desc: 'Handle-less modern profile groove doors in solid teak' },
    { id: 21, src: '/images/cupboards/IMG_7204.PNG', title: 'Pantry Tall Larder Storage System', desc: 'Multi-shelf vertical storage for dry goods and kitchenware' },
    { id: 22, src: '/images/cupboards/IMG_7205.PNG', title: 'High-Gloss Luxury Pantry Cupboard Finish', desc: 'Mirror finish polyurethane gloss polish with granite counters' }
  ];

  // Hero Slides Data using images from /images/home/
  const heroSlides = [
    {
      image: '/images/home/IMG_7211.PNG',
      badge: t('heroBadge1'),
      titleLine1: t('heroTitle1_1'),
      titleLine2: t('heroTitle1_2'),
      descLine1: t('heroDesc1_1'),
      descLine2: t('heroDesc1_2')
    },
    {
      image: '/images/home/IMG_7215.PNG',
      badge: t('heroBadge3'),
      titleLine1: t('heroTitle3_1'),
      titleLine2: t('heroTitle3_2'),
      descLine1: t('heroDesc3_1'),
      descLine2: t('heroDesc3_2')
    },
    {
      image: '/images/home/IMG_7216.PNG',
      badge: t('heroBadge4'),
      titleLine1: t('heroTitle4_1'),
      titleLine2: t('heroTitle4_2'),
      descLine1: t('heroDesc4_1'),
      descLine2: t('heroDesc4_2')
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlideIndex(prev => (prev + 1) % heroSlides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const nextSlide = () => {
    setCurrentSlideIndex(prev => (prev + 1) % heroSlides.length);
  };

  const prevSlide = () => {
    setCurrentSlideIndex(prev => (prev - 1 + heroSlides.length) % heroSlides.length);
  };

  const toggleWishlist = (id) => {
    setWishlist(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const currentSlide = heroSlides[currentSlideIndex];

  // Actual Carpentry Featured Items
  const featuredCarpentryItems = [
    {
      id: 'c1',
      title: 'Carved Solid Teak Main Door',
      image: '/images/doors/IMG_6930.PNG',
    },
    {
      id: 'c2',
      title: 'Fitted Teak Pantry Cupboards',
      image: '/images/cupboards/IMG_7176.PNG',
    },
    {
      id: 'c3',
      title: 'Teak Wooden Staircase & Handrail',
      image: '/images/stairs/IMG_7160.PNG',
    },
    {
      id: 'c4',
      title: 'Seasoned Teak Door Arch & Frame (Uluwahu)',
      image: '/images/doors/IMG_6931.PNG',
    }
  ];

  return (
    <div className="bg-[#FAF8F5] text-[#2B190E] font-sans pb-12 w-full">
      <div className="site-container space-y-4 sm:space-y-6 pt-2.5 sm:pt-3">

        {/* 1. HERO SLIDER BANNER */}
        <section className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl border border-[#E8DEC8] bg-[#1C120C] min-h-[340px] sm:min-h-[370px] md:min-h-[390px] lg:min-h-[410px] xl:min-h-[430px] 2xl:min-h-[470px] flex items-center">
          {/* Full background image without box clipping */}
          <div 
            key={currentSlideIndex}
            className="absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-1000 animate-fade-in"
            style={{ backgroundImage: `url('${currentSlide.image}')` }}
          ></div>

          {/* Premium dark gradient overlay ensuring 100% image visibility while keeping text crisp */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/60 to-black/35 md:bg-gradient-to-r md:from-black/90 md:via-black/60 md:to-black/20"></div>

          <button 
            onClick={prevSlide}
            aria-label="Previous Slide"
            className="absolute left-2 sm:left-3.5 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/40 hover:bg-black/70 border border-white/30 text-white backdrop-blur-md flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <button 
            onClick={nextSlide}
            aria-label="Next Slide"
            className="absolute right-2 sm:right-3.5 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/40 hover:bg-black/70 border border-white/30 text-white backdrop-blur-md flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          <div className="relative z-10 w-full max-w-2xl lg:max-w-3xl xl:max-w-4xl px-5 sm:px-9 lg:px-12 xl:px-14 py-5 sm:py-7 lg:py-8 space-y-2.5 sm:space-y-3.5 text-white">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-bold text-amber-300 uppercase tracking-widest bg-amber-950/80 border border-amber-500/40 px-3 py-1 rounded-full shadow-md backdrop-blur-md">
              <Leaf className="w-3 h-3 text-amber-400" />
              <span>{currentSlide.badge}</span>
            </div>

            <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-[40px] xl:text-[44px] font-extrabold font-heading text-white leading-[1.15] drop-shadow-md">
              {currentSlide.titleLine1} <br />
              <span className="text-amber-400">{currentSlide.titleLine2}</span>
            </h1>

            <p className="text-xs sm:text-sm text-gray-200 leading-relaxed font-medium drop-shadow-sm max-w-2xl lg:max-w-3xl">
              {currentSlide.descLine1}<br />
              {currentSlide.descLine2}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-2.5 sm:gap-3">
              <button
                onClick={() => setActiveTab('catalog')}
                className="bg-amber-700 hover:bg-amber-600 text-white px-5 sm:px-6 py-2.5 rounded-xl font-bold text-xs transition-all shadow-lg flex items-center gap-2 active:scale-95 cursor-pointer border border-amber-500/40"
              >
                <span>{t('getStarted')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                onClick={() => setActiveTab('custom-order')}
                className="bg-white/15 hover:bg-white/25 text-white border border-white/40 px-5 sm:px-6 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 shadow-md backdrop-blur-md active:scale-95 cursor-pointer"
              >
                <Package className="w-4 h-4 text-amber-300" />
                <span>{t('customOrderBtn')}</span>
              </button>
            </div>

            <div className="pt-3 sm:pt-4 grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3 border-t border-white/20 text-[11px] sm:text-xs text-gray-200">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <span className="font-bold block text-white">{t('expYears')}</span>
                  <span className="text-[10px] text-gray-300">{t('expSub')}</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <span className="font-bold block text-white">{t('premQuality')}</span>
                  <span className="text-[10px] text-gray-300">{t('premSub')}</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <Hammer className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <span className="font-bold block text-white">{t('customMade')}</span>
                  <span className="text-[10px] text-gray-300">{t('customSub')}</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <span className="font-bold block text-white">{t('ontimeDelivery')}</span>
                  <span className="text-[10px] text-gray-300">{t('ontimeSub')}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
            {heroSlides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlideIndex(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`transition-all duration-300 cursor-pointer ${
                  currentSlideIndex === idx
                    ? 'w-6 h-2 rounded-full bg-amber-400'
                    : 'w-2 h-2 rounded-full bg-white/40 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        </section>

        {/* 2. CARPENTRY SERVICES QUICK ICONS BAR */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-8 bg-white border border-[#E8DEC8] rounded-2xl p-3 shadow-sm flex items-center justify-around overflow-x-auto no-scrollbar gap-2">
            <div 
              onClick={() => {
                const el = document.getElementById('doors-section');
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth' });
                } else {
                  setActiveTab('catalog');
                }
              }}
              className="flex items-center gap-2.5 p-2 hover:bg-[#FAF4EB] rounded-xl cursor-pointer transition-colors shrink-0 group border border-transparent hover:border-[#E8DEC8]"
            >
              <div className="w-10 h-10 rounded-xl bg-[#FAF4EB] group-hover:bg-[#8B5E3C] group-hover:text-white text-[#8B5E3C] flex items-center justify-center transition-colors border border-[#E8DEC8]">
                <DoorOpen className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#2B190E]">{t('svcDoors')}</h4>
                <p className="text-[10px] text-[#7A6252]">Main & Room Doors</p>
              </div>
            </div>

            <div 
              onClick={() => setActiveTab('catalog')}
              className="flex items-center gap-2.5 p-2 hover:bg-[#FAF4EB] rounded-xl cursor-pointer transition-colors shrink-0 group border border-transparent hover:border-[#E8DEC8]"
            >
              <div className="w-10 h-10 rounded-xl bg-[#FAF4EB] group-hover:bg-[#8B5E3C] group-hover:text-white text-[#8B5E3C] flex items-center justify-center transition-colors border border-[#E8DEC8]">
                <Grid2x2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#2B190E]">{t('svcWindows')}</h4>
                <p className="text-[10px] text-[#7A6252]">Frames & Glass</p>
              </div>
            </div>

            <div 
              onClick={() => {
                const el = document.getElementById('staircases-section');
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth' });
                } else {
                  setActiveTab('catalog');
                }
              }}
              className="flex items-center gap-2.5 p-2 hover:bg-[#FAF4EB] rounded-xl cursor-pointer transition-colors shrink-0 group border border-transparent hover:border-[#E8DEC8]"
            >
              <div className="w-10 h-10 rounded-xl bg-[#FAF4EB] group-hover:bg-[#8B5E3C] group-hover:text-white text-[#8B5E3C] flex items-center justify-center transition-colors border border-[#E8DEC8]">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#2B190E]">{t('svcStaircases')}</h4>
                <p className="text-[10px] text-[#7A6252]">Steps & Railings</p>
              </div>
            </div>

            <div 
              onClick={() => {
                const el = document.getElementById('pantry-cupboard-section');
                if (el) {
                  el.scrollIntoView({ behavior: 'smooth' });
                } else {
                  setActiveTab('catalog');
                }
              }}
              className="flex items-center gap-2.5 p-2 hover:bg-[#FAF4EB] rounded-xl cursor-pointer transition-colors shrink-0 group border border-transparent hover:border-[#E8DEC8]"
            >
              <div className="w-10 h-10 rounded-xl bg-[#FAF4EB] group-hover:bg-[#8B5E3C] group-hover:text-white text-[#8B5E3C] flex items-center justify-center transition-colors border border-[#E8DEC8]">
                <Columns3 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#2B190E]">{t('svcPantry')}</h4>
                <p className="text-[10px] text-[#7A6252]">Kitchen Cabinets</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-4 bg-[#1D1109] text-white border border-[#3D2415] rounded-2xl p-4 shadow-sm flex items-center justify-between">
            <div className="space-y-1.5">
              <h3 className="font-bold text-xs text-white">{t('needSomethingUnique')}</h3>
              <p className="text-[10px] text-amber-200/70">{t('designIn3D')}</p>
              <button
                onClick={() => setActiveTab('custom-order')}
                className="mt-1 bg-[#8B5E3C] hover:bg-[#734A2E] text-white px-3.5 py-1.5 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1.5 active:scale-95 cursor-pointer"
              >
                <span>{t('designNow')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="w-16 h-16 rounded-xl bg-[#2B190E] border border-[#4A2E1B] text-[#E2B784] flex items-center justify-center shadow shrink-0">
              <Trees className="w-7 h-7" />
            </div>
          </div>
        </section>

        {/* 2.5 ABOUT US SHOWCASE SECTION */}
        <section className="bg-white border border-[#E8DEC8] rounded-3xl p-6 sm:p-8 lg:p-10 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-4xl xl:max-w-5xl">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold font-heading text-[#2B190E]">
              {t('aboutHeader')}
            </h2>
            <p className="text-xs sm:text-sm md:text-base text-[#5C4535] leading-relaxed font-medium">
              {t('aboutSub')}
            </p>
          </div>

          <button
            onClick={() => setActiveTab('about')}
            className="bg-[#3D2415] hover:bg-[#8B5E3C] text-white px-7 py-3 rounded-xl font-bold text-xs sm:text-sm transition-all shadow flex items-center gap-2 shrink-0 cursor-pointer active:scale-95"
          >
            <span>{t('aboutUs')}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>

        {/* 2.7 DEDICATED WOODEN DOORS SHOWCASE SECTION (33 REAL WORKSHOP PHOTOS) */}
        <section id="doors-section" className="scroll-mt-20 bg-white border border-[#E8DEC8] rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E8DEC8] pb-5">
            <div className="space-y-2 max-w-4xl xl:max-w-5xl">
              <h2 className="text-xl sm:text-2xl font-extrabold font-heading text-[#2B190E]">
                {t('svcDoors')}
              </h2>
              <p className="text-xs sm:text-sm text-[#7A6252] font-medium leading-relaxed">
                Handcrafted solid Teak, Mahogany, and Nadun timber main entrance doors, interior bedroom doors, and double arch doors with traditional Sri Lankan hand carvings.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                onClick={() => setShowAllDoorPhotos(prev => !prev)}
                className="bg-[#FAF4EB] hover:bg-[#E8DEC8] text-[#2B190E] border border-[#E8DEC8] px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>{showAllDoorPhotos ? 'Show Top 8 Photos' : 'View All 33 Photos'}</span>
              </button>
              <button
                onClick={() => setActiveTab('custom-order')}
                className="bg-[#3D2415] hover:bg-[#8B5E3C] text-white px-5 py-2.5 rounded-xl font-bold text-xs transition-all shadow flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <span>Custom Order</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 33 Door Photos Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-3 sm:gap-4 lg:gap-5">
            {(showAllDoorPhotos ? allWoodenDoorPhotos : allWoodenDoorPhotos.slice(0, 8)).map((photo, index) => (
              <div
                key={photo.id}
                onClick={() => setDoorLightboxIndex(index)}
                className="group relative rounded-2xl overflow-hidden border border-[#E8DEC8] bg-[#FAF4EB] cursor-pointer shadow-sm hover:shadow-md transition-all duration-300 flex flex-col"
              >
                <div className="relative h-56 sm:h-64 md:h-72 lg:h-80 overflow-hidden bg-[#FAF4EB]">
                  <img
                    src={photo.src}
                    alt={photo.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                    <div className="bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow">
                      <Eye className="w-3.5 h-3.5 text-amber-300" />
                      <span>View Photo</span>
                    </div>
                  </div>
                  <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                    #{index + 1}
                  </div>
                </div>

                <div className="p-3 bg-white space-y-0.5 border-t border-[#E8DEC8]">
                  <h4 className="text-xs font-bold text-[#2B190E] line-clamp-1 group-hover:text-[#8B5E3C] transition-colors">
                    {photo.title}
                  </h4>
                  <p className="text-[10px] text-[#7A6252] line-clamp-1">
                    {photo.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Expand Bar */}
          {!showAllDoorPhotos && (
            <div className="text-center pt-2">
              <button
                onClick={() => setShowAllDoorPhotos(true)}
                className="bg-[#FAF4EB] hover:bg-[#8B5E3C] hover:text-white text-[#2B190E] border border-[#E8DEC8] px-6 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer inline-flex items-center gap-2"
              >
                <span>Browse All 33 Real Workshop Photos</span>
                <span className="bg-[#8B5E3C] text-white text-[10px] px-2 py-0.5 rounded-full">33</span>
              </button>
            </div>
          )}
        </section>

        {/* 2.8 DEDICATED PANTRY CUPBOARDS & KITCHEN CABINETS SHOWCASE SECTION (22 REAL WORKSHOP PHOTOS) */}
        <section id="pantry-cupboard-section" className="scroll-mt-20 bg-white border border-[#E8DEC8] rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E8DEC8] pb-5">
            <div className="space-y-2 max-w-4xl xl:max-w-5xl">
              <h2 className="text-xl sm:text-2xl font-extrabold font-heading text-[#2B190E]">
                {t('svcPantry')}
              </h2>
              <p className="text-xs sm:text-sm text-[#7A6252] font-medium leading-relaxed">
                Handcrafted modular kitchen pantries, teak cupboards, wall cabinets, and custom island units manufactured right in our workshop.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                onClick={() => setShowAllPantryPhotos(prev => !prev)}
                className="bg-[#FAF4EB] hover:bg-[#E8DEC8] text-[#2B190E] border border-[#E8DEC8] px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <span>{showAllPantryPhotos ? 'Show Top 8 Photos' : 'View All 22 Photos'}</span>
              </button>
              <button
                onClick={() => setActiveTab('custom-order')}
                className="bg-[#3D2415] hover:bg-[#8B5E3C] text-white px-5 py-2.5 rounded-xl font-bold text-xs transition-all shadow flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <span>Custom Order</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* 22 Photos Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-5">
            {(showAllPantryPhotos ? allPantryCupboardPhotos : allPantryCupboardPhotos.slice(0, 8)).map((photo, index) => (
              <div
                key={photo.id}
                onClick={() => setPantryLightboxIndex(index)}
                className="group relative rounded-2xl overflow-hidden border border-[#E8DEC8] bg-[#FAF4EB] cursor-pointer shadow-sm hover:shadow-md transition-all duration-300 flex flex-col"
              >
                <div className="relative h-48 sm:h-52 md:h-56 lg:h-60 overflow-hidden bg-[#FAF4EB]">
                  <img
                    src={photo.src}
                    alt={photo.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                    <div className="bg-white/20 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow">
                      <Eye className="w-3.5 h-3.5 text-amber-300" />
                      <span>View Photo</span>
                    </div>
                  </div>
                  <div className="absolute top-2 left-2 bg-black/60 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-md">
                    #{index + 1}
                  </div>
                </div>

                <div className="p-3 bg-white space-y-0.5 border-t border-[#E8DEC8]">
                  <h4 className="text-xs font-bold text-[#2B190E] line-clamp-1 group-hover:text-[#8B5E3C] transition-colors">
                    {photo.title}
                  </h4>
                  <p className="text-[10px] text-[#7A6252] line-clamp-1">
                    {photo.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Expand Bar */}
          {!showAllPantryPhotos && (
            <div className="text-center pt-2">
              <button
                onClick={() => setShowAllPantryPhotos(true)}
                className="bg-[#FAF4EB] hover:bg-[#8B5E3C] hover:text-white text-[#2B190E] border border-[#E8DEC8] px-6 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer inline-flex items-center gap-2"
              >
                <span>Browse All 22 Real Workshop Photos</span>
                <span className="bg-[#8B5E3C] text-white text-[10px] px-2 py-0.5 rounded-full">22</span>
              </button>
            </div>
          )}
        </section>

        {/* 2.9 DEDICATED STAIRCASES & RAILINGS SHOWCASE SECTION (16 REAL WORKSHOP PHOTOS) */}
        <section id="staircases-section" className="scroll-mt-20 bg-white border border-[#E8DEC8] rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#E8DEC8] pb-5">
            <div className="space-y-2 max-w-4xl xl:max-w-5xl">
              <h2 className="text-xl sm:text-2xl font-extrabold font-heading text-[#2B190E]">
                {t('svcStaircases')}
              </h2>
              <p className="text-xs sm:text-sm text-[#7A6252] font-medium leading-relaxed">
                Handcrafted solid Teak and Mahogany architectural staircases, floating wooden steps, turned balusters, and custom safety railings manufactured and fitted by our master carpenters.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                onClick={() => setShowAllStaircasePhotos(prev => !prev)}
                className="bg-[#3D2415] hover:bg-[#8B5E3C] text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow cursor-pointer flex items-center gap-1.5"
              >
                <span>{showAllStaircasePhotos ? 'Show Top 8' : 'Show All 16 Staircases'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Photo Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
            {(showAllStaircasePhotos ? allStaircasePhotos : allStaircasePhotos.slice(0, 8)).map((photo, index) => (
              <div
                key={photo.id}
                onClick={() => setStaircaseLightboxIndex(index)}
                className="group bg-[#FAF4EB] border border-[#E8DEC8] rounded-2xl overflow-hidden hover:shadow-lg transition-all duration-300 flex flex-col justify-between cursor-pointer"
              >
                <div className="relative h-56 sm:h-64 md:h-72 overflow-hidden bg-[#2B190E]/5">
                  <img
                    src={photo.src}
                    alt={photo.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-between p-3 text-white">
                    <span className="text-[11px] font-bold bg-white/20 backdrop-blur-md px-2.5 py-1 rounded-full flex items-center gap-1">
                      <Eye className="w-3 h-3 text-amber-300" /> View Large
                    </span>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onSelectProductForQuote) {
                          onSelectProductForQuote({
                            productName: photo.title,
                            category: 'Staircases',
                            imageUrl: photo.src
                          });
                        } else {
                          setActiveTab('contact');
                        }
                      }}
                      className="text-[10px] bg-[#8B5E3C] hover:bg-amber-600 text-white font-bold px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                    >
                      Inquire Design
                    </button>
                  </div>
                </div>

                <div className="p-3 bg-white space-y-0.5 border-t border-[#E8DEC8]">
                  <h4 className="text-xs font-bold text-[#2B190E] line-clamp-1 group-hover:text-[#8B5E3C] transition-colors">
                    {photo.title}
                  </h4>
                  <p className="text-[10px] text-[#7A6252] line-clamp-1">
                    {photo.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Expand Bar */}
          {!showAllStaircasePhotos && (
            <div className="text-center pt-2">
              <button
                onClick={() => setShowAllStaircasePhotos(true)}
                className="bg-[#FAF4EB] hover:bg-[#8B5E3C] hover:text-white text-[#2B190E] border border-[#E8DEC8] px-6 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer inline-flex items-center gap-2"
              >
                <span>Browse All 16 Real Workshop Photos</span>
                <span className="bg-[#8B5E3C] text-white text-[10px] px-2 py-0.5 rounded-full">16</span>
              </button>
            </div>
          )}
        </section>

        {/* 3. FEATURED CARPENTRY WORKS GRID */}
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#E8DEC8] pb-3">
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-extrabold font-heading text-[#2B190E]">{t('catalog')}</h2>
              <Leaf className="w-4 h-4 text-[#8B5E3C]" />
            </div>
            <button
              onClick={() => setActiveTab('catalog')}
              className="text-xs font-bold text-[#8B5E3C] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{t('getStarted')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
            {featuredCarpentryItems.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-[#E8DEC8] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 group flex flex-col justify-between"
              >
                <div className="relative h-48 sm:h-56 md:h-60 lg:h-64 overflow-hidden bg-[#FAF4EB]">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <button
                    onClick={() => toggleWishlist(item.id)}
                    className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-white/90 flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors shadow-sm cursor-pointer"
                  >
                    <Heart className={`w-3.5 h-3.5 ${wishlist[item.id] ? 'fill-red-500 text-red-500' : ''}`} />
                  </button>
                </div>

                <div className="p-4 space-y-2.5">
                  <h3 className="font-bold text-xs text-[#2B190E] line-clamp-1">{item.title}</h3>
                  <button
                    onClick={() => {
                      if (onSelectProductForQuote) {
                        onSelectProductForQuote({
                          productName: item.title,
                          imageUrl: item.image
                        });
                      } else {
                        setActiveTab('catalog');
                      }
                    }}
                    className="w-full bg-[#FAF4EB] hover:bg-[#8B5E3C] hover:text-white text-[#8B5E3C] py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer border border-[#E8DEC8]"
                  >
                    <span>{t('inquireQuote') || 'Inquire / Order'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 4. OUR 7 ACTUAL CARPENTRY SERVICES */}
        <section className="space-y-4">
          <div className="flex items-center justify-between border-b border-[#E8DEC8] pb-3">
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-extrabold font-heading text-[#2B190E]">{t('servicesTitle')}</h2>
              <Leaf className="w-4 h-4 text-[#8B5E3C]" />
            </div>
            <button
              onClick={() => setActiveTab('services')}
              className="text-xs font-bold text-[#8B5E3C] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>{t('services')}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6">
            <div className="bg-[#1D1109] border border-[#3D2415] text-white rounded-2xl p-5 shadow-sm space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-[#2B190E] border border-[#4A2E1B] text-[#E2B784] flex items-center justify-center">
                  <DoorOpen className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-xs text-white">{t('svcDoors')}</h3>
                <p className="text-[10px] text-amber-200/70">{t('svcDoorsDesc')}</p>
              </div>
              <button 
                onClick={() => {
                  const el = document.getElementById('doors-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }} 
                className="text-[11px] font-bold text-[#E2B784] hover:underline flex items-center gap-1 pt-2 cursor-pointer"
              >
                <span>View 33 Workshop Photos</span> <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="bg-[#1D1109] border border-[#3D2415] text-white rounded-2xl p-5 shadow-sm space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-[#2B190E] border border-[#4A2E1B] text-[#E2B784] flex items-center justify-center">
                  <Grid2x2 className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-xs text-white">{t('svcWindows')}</h3>
                <p className="text-[10px] text-amber-200/70">{t('svcWindowsDesc')}</p>
              </div>
              <button onClick={() => setActiveTab('services')} className="text-[11px] font-bold text-[#E2B784] hover:underline flex items-center gap-1 pt-2">
                <span>{t('inquireNow')}</span> <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="bg-[#1D1109] border border-[#3D2415] text-white rounded-2xl p-5 shadow-sm space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-[#2B190E] border border-[#4A2E1B] text-[#E2B784] flex items-center justify-center">
                  <Layers className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-xs text-white">{t('svcStaircases')}</h3>
                <p className="text-[10px] text-amber-200/70">{t('svcStaircasesDesc')}</p>
              </div>
              <button 
                onClick={() => {
                  const el = document.getElementById('staircases-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }} 
                className="text-[11px] font-bold text-[#E2B784] hover:underline flex items-center gap-1 pt-2 cursor-pointer"
              >
                <span>View 16 Workshop Photos</span> <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="bg-[#1D1109] border border-[#3D2415] text-white rounded-2xl p-5 shadow-sm space-y-3 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="w-10 h-10 rounded-xl bg-[#2B190E] border border-[#4A2E1B] text-[#E2B784] flex items-center justify-center">
                  <Columns3 className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-xs text-white">{t('svcPantry')}</h3>
                <p className="text-[10px] text-amber-200/70">{t('svcPantryDesc')}</p>
              </div>
              <button 
                onClick={() => {
                  const el = document.getElementById('pantry-cupboard-section');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }} 
                className="text-[11px] font-bold text-[#E2B784] hover:underline flex items-center gap-1 pt-2 cursor-pointer"
              >
                <span>View 22 Workshop Photos</span> <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </section>

      </div>

      {/* Interactive 33-Photo Wooden Doors Lightbox */}
      {doorLightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          onClick={() => setDoorLightboxIndex(null)}
        >
          <div 
            className="relative max-w-5xl lg:max-w-6xl xl:max-w-7xl w-full bg-[#1D1109] border border-[#4A2E1B] rounded-2xl overflow-hidden shadow-2xl p-3 sm:p-4 text-white space-y-3"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-2 border-b border-[#3D2415]">
              <div className="flex items-center gap-2">
                <span className="bg-[#8B5E3C] text-white text-xs font-bold px-2.5 py-0.5 rounded-md">
                  Door Photo {doorLightboxIndex + 1} of {allWoodenDoorPhotos.length}
                </span>
                <h3 className="font-bold text-sm sm:text-base text-amber-200">
                  {allWoodenDoorPhotos[doorLightboxIndex].title}
                </h3>
              </div>
              <button
                onClick={() => setDoorLightboxIndex(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Main Image with Navigation Arrows */}
            <div className="relative flex items-center justify-center bg-black/50 rounded-xl overflow-hidden min-h-[50vh] max-h-[70vh]">
              <img
                src={allWoodenDoorPhotos[doorLightboxIndex].src}
                alt={allWoodenDoorPhotos[doorLightboxIndex].title}
                className="w-full h-auto max-h-[70vh] object-contain"
              />

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setDoorLightboxIndex(prev => (prev === 0 ? allWoodenDoorPhotos.length - 1 : prev - 1));
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center transition-all cursor-pointer border border-white/20"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setDoorLightboxIndex(prev => (prev === allWoodenDoorPhotos.length - 1 ? 0 : prev + 1));
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center transition-all cursor-pointer border border-white/20"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>

            {/* Footer details & Action */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <p className="text-xs text-gray-300">
                {allWoodenDoorPhotos[doorLightboxIndex].desc}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const selected = allWoodenDoorPhotos[doorLightboxIndex];
                    setDoorLightboxIndex(null);
                    if (onSelectProductForQuote) {
                      onSelectProductForQuote({
                        productName: selected.title,
                        category: 'Wooden Doors',
                        imageUrl: selected.src
                      });
                    } else {
                      setActiveTab('contact');
                    }
                  }}
                  className="bg-[#8B5E3C] hover:bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Inquire About This Door</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {pantryLightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          onClick={() => setPantryLightboxIndex(null)}
        >
          <div 
            className="relative max-w-5xl lg:max-w-6xl xl:max-w-7xl w-full bg-[#1D1109] border border-[#4A2E1B] rounded-2xl overflow-hidden shadow-2xl p-3 sm:p-4 text-white space-y-3"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-2 border-b border-[#3D2415]">
              <div className="flex items-center gap-2">
                <span className="bg-[#8B5E3C] text-white text-xs font-bold px-2.5 py-0.5 rounded-md">
                  Photo {pantryLightboxIndex + 1} of {allPantryCupboardPhotos.length}
                </span>
                <h3 className="font-bold text-sm sm:text-base text-amber-200">
                  {allPantryCupboardPhotos[pantryLightboxIndex].title}
                </h3>
              </div>
              <button
                onClick={() => setPantryLightboxIndex(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Main Image with Navigation Arrows */}
            <div className="relative flex items-center justify-center bg-black/50 rounded-xl overflow-hidden min-h-[50vh] max-h-[70vh]">
              <img
                src={allPantryCupboardPhotos[pantryLightboxIndex].src}
                alt={allPantryCupboardPhotos[pantryLightboxIndex].title}
                className="w-full h-auto max-h-[70vh] object-contain"
              />

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setPantryLightboxIndex(prev => (prev === 0 ? allPantryCupboardPhotos.length - 1 : prev - 1));
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center transition-all cursor-pointer border border-white/20"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setPantryLightboxIndex(prev => (prev === allPantryCupboardPhotos.length - 1 ? 0 : prev + 1));
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center transition-all cursor-pointer border border-white/20"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>

            {/* Footer details & Action */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <p className="text-xs text-gray-300">
                {allPantryCupboardPhotos[pantryLightboxIndex].desc}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const selected = allPantryCupboardPhotos[pantryLightboxIndex];
                    setPantryLightboxIndex(null);
                    if (onSelectProductForQuote) {
                      onSelectProductForQuote({
                        productName: selected.title,
                        category: 'Pantry Cupboards',
                        imageUrl: selected.src
                      });
                    } else {
                      setActiveTab('contact');
                    }
                  }}
                  className="bg-[#8B5E3C] hover:bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Inquire About This Pantry</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {staircaseLightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md"
          onClick={() => setStaircaseLightboxIndex(null)}
        >
          <div 
            className="relative max-w-5xl lg:max-w-6xl xl:max-w-7xl w-full bg-[#1D1109] border border-[#4A2E1B] rounded-2xl overflow-hidden shadow-2xl p-3 sm:p-4 text-white space-y-3"
            onClick={e => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-2 border-b border-[#3D2415]">
              <div className="flex items-center gap-2">
                <span className="bg-[#8B5E3C] text-white text-xs font-bold px-2.5 py-0.5 rounded-md">
                  Staircase Photo {staircaseLightboxIndex + 1} of {allStaircasePhotos.length}
                </span>
                <h3 className="font-bold text-sm sm:text-base text-amber-200">
                  {allStaircasePhotos[staircaseLightboxIndex].title}
                </h3>
              </div>
              <button
                onClick={() => setStaircaseLightboxIndex(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Main Image with Navigation Arrows */}
            <div className="relative flex items-center justify-center bg-black/50 rounded-xl overflow-hidden min-h-[50vh] max-h-[70vh]">
              <img
                src={allStaircasePhotos[staircaseLightboxIndex].src}
                alt={allStaircasePhotos[staircaseLightboxIndex].title}
                className="w-full h-auto max-h-[70vh] object-contain"
              />

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setStaircaseLightboxIndex(prev => (prev === 0 ? allStaircasePhotos.length - 1 : prev - 1));
                }}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center transition-all cursor-pointer border border-white/20"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>

              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setStaircaseLightboxIndex(prev => (prev === allStaircasePhotos.length - 1 ? 0 : prev + 1));
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white flex items-center justify-center transition-all cursor-pointer border border-white/20"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </div>

            {/* Footer details & Action */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <p className="text-xs text-gray-300">
                {allStaircasePhotos[staircaseLightboxIndex].desc}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const selected = allStaircasePhotos[staircaseLightboxIndex];
                    setStaircaseLightboxIndex(null);
                    if (onSelectProductForQuote) {
                      onSelectProductForQuote({
                        productName: selected.title,
                        category: 'Staircases',
                        imageUrl: selected.src
                      });
                    } else {
                      setActiveTab('contact');
                    }
                  }}
                  className="bg-[#8B5E3C] hover:bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span>Inquire About This Staircase</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
