export type RishikeshItemKind = 'activity' | 'place';

export type RishikeshFilterGroup = 'All' | 'Activities' | 'Best Places';

export type FallbackModelVariant =
  | 'bungee'
  | 'raft'
  | 'swing'
  | 'zipline'
  | 'flyingfox'
  | 'paramotor'
  | 'bridge'
  | 'ghat'
  | 'ashram';

export interface ActivityHotspot {
  id: string;
  label: string;
  spec: string;
  detail: string;
  position: [number, number, number];
}

export interface ActivityTimeSlot {
  id: string;
  timeLabel: string;
  spotsLeft: number;
  totalSpots: number;
  badge?: string;
}

export interface QuickLookAngle {
  label: string;
  yaw: number;
  pitch: number;
}

export interface ActivityReview {
  id: string;
  author: string;
  city: string;
  rating: number;
  dateLabel: string;
  title: string;
  comment: string;
  verifiedActivity: string;
  helpfulCount: number;
}

export interface ActivityCatalogItem {
  id: string;
  slug: string;
  kind: RishikeshItemKind;
  title: string;
  subtitle: string;
  categoryLabel: string;
  locationLabel: string;
  regionLabel: string;
  rating: number;
  reviewCount: number;
  durationLabel: string;
  difficulty: 'All Ages' | 'Beginner' | 'Moderate' | 'Extreme';
  priceInr: number;
  isFreeVisit?: boolean;
  addOns: Array<{ id: string; title: string; priceInr: number }>;
  heroImage: string;
  fallbackImage: string;
  galleryImages: Array<{ url: string; caption: string }>;
  highlights: string[];
  safetyNotes: string[];
  weatherBadge: {
    tempC: number;
    condition: string;
    wind: string;
    etaLabel: string;
  };
  coordinates: {
    lat: number;
    lng: number;
    zoom3d: number;
    zoomTopDown: number;
    bearing3d: number;
  };
  parkingCoordinates: {
    lat: number;
    lng: number;
    label: string;
  };
  /** GeoJSON ring [lng, lat] outlining the activity or landmark zone */
  boundaryPolygon: Array<[number, number]>;
  /** Optional GeoJSON LineString [lng, lat] showing rapid route, cable span, or flight path */
  routeLine?: Array<[number, number]>;
  model3d: {
    glbUrl: string;
    fallbackVariant: FallbackModelVariant;
    title: string;
    description: string;
    hotspots: ActivityHotspot[];
  };
  panorama360: {
    url: string;
    fallbackUrl: string;
    fallbackTheme: 'canyon' | 'river' | 'alpine' | 'ghat';
    caption: string;
    defaultYaw: number;
    defaultPitch: number;
    quickLookAngles: QuickLookAngle[];
  };
  videoPreview: {
    youtubeId: string;
    youtubeTitle: string;
    webmUrl?: string;
    webmLabel?: string;
    caption: string;
  };
  reviews: ActivityReview[];
  timeSlots: ActivityTimeSlot[];
}

export const ACTIVITIES: ActivityCatalogItem[] = [
  {
    id: 'rish-bungee',
    slug: 'bungee-jumping-rishikesh',
    kind: 'activity',
    title: 'Bungee Jumping',
    subtitle:
      '83m fixed-platform cantilever jump over the rocky Mohanchatti Hall river gorge — India’s highest natural canyon bungee',
    categoryLabel: 'Extreme Air & Gorge',
    locationLabel: 'Mohanchatti Gorge, Rishikesh',
    regionLabel: 'Uttarakhand',
    rating: 4.8,
    reviewCount: 1420,
    durationLabel: '2 hrs (incl. canyon trek)',
    difficulty: 'Extreme',
    priceInr: 3700,
    addOns: [
      { id: 'bungee-video', title: 'DSLR + Action Cam Jump Film', priceInr: 800 },
      { id: 'tapovan-shuttle', title: 'Tapovan Round-Trip Transfer', priceInr: 350 },
    ],
    heroImage:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Bungy_jumping_off_the_corinth_canal.jpg?width=1280',
    fallbackImage: '/media/rishikesh/ganga-bend.png',
    galleryImages: [
      {
        url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bungy_jumping_off_the_corinth_canal.jpg?width=1280',
        caption: '83m freefall plunge over deep river canyon',
      },
      {
        url: '/media/rishikesh/ganga-bend.png',
        caption: 'Mohanchatti forested river gorge below the jump zone',
      },
      {
        url: '/media/rishikesh/lakshman-jhula.png',
        caption: 'Rishikesh valley approach from Laxman Jhula',
      },
    ],
    highlights: [
      '83-meter vertical drop from a steel cantilever jutting over the rocky Hall river gorge',
      'New Zealand AS/NZS 5848 standards overseen by ex-Army jump masters',
      '15-minute guided scenic walk up from the river recovery pool with certificate',
    ],
    safetyNotes: [
      'Weight window: 40 kg – 110 kg; minimum age 12 years',
      'Dual ankle wrap + secondary waist/chest safety harness verification',
    ],
    weatherBadge: {
      tempC: 22,
      condition: 'Clear Gorge Sky',
      wind: '6 km/h NE',
      etaLabel: '28 mins from Laxman Jhula',
    },
    coordinates: {
      lat: 30.1302,
      lng: 78.3834,
      zoom3d: 16.0,
      zoomTopDown: 16.8,
      bearing3d: 125,
    },
    parkingCoordinates: {
      lat: 30.1312,
      lng: 78.3821,
      label: 'Mohanchatti Jump Base Parking',
    },
    boundaryPolygon: [
      [78.3818, 30.1311],
      [78.3849, 30.1311],
      [78.3849, 30.1292],
      [78.3818, 30.1292],
      [78.3818, 30.1311],
    ],
    routeLine: [
      [78.3825, 30.1308],
      [78.3834, 30.1302],
      [78.3841, 30.1296],
    ],
    model3d: {
      glbUrl:
        'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/FlightHelmet/glTF-Binary/FlightHelmet.glb',
      fallbackVariant: 'bungee',
      title: '83m Cantilever Deck & Calibrated Bungee Rig',
      description:
        'Precision cantilevered steel truss anchored into Mohanchatti bedrock with weight-matched natural rubber latex cord.',
      hotspots: [
        {
          id: 'bun-deck',
          label: '83m Cantilever Overhang',
          spec: '22m Cliff Projection',
          detail: 'Steel truss platform extends clear past the cliff face for pure vertical freefall.',
          position: [0, 0.9, 0.75],
        },
        {
          id: 'bun-cord',
          label: 'Weight-Matched Latex Cord',
          spec: '4 Calibration Bands',
          detail: 'Matched to jumper weight on the platform scale and inspected before every session.',
          position: [0, 0.1, 0.15],
        },
        {
          id: 'bun-ankle',
          label: 'Ankle + Waist Redundancy',
          spec: 'Dual-Lock Carabiners',
          detail: 'Thick padded ankle cuff backed by an independent full-waist safety tether.',
          position: [0.35, 0.35, -0.35],
        },
      ],
    },
    panorama360: {
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Upper_Zion_Canyon_Panorama.jpg?width=4096',
      fallbackUrl: 'https://photo-sphere-viewer-data.netlify.app/assets/sphere.jpg',
      fallbackTheme: 'canyon',
      caption: 'Mohanchatti 83m Jump Cliff — 360° Gorge Lookdown',
      defaultYaw: 0.2,
      defaultPitch: -0.22,
      quickLookAngles: [
        { label: 'Jump Platform Edge', yaw: 0.2, pitch: -0.22 },
        { label: 'River Recovery Pool', yaw: 0.8, pitch: -0.52 },
        { label: 'Valley Ridge', yaw: 2.8, pitch: 0.05 },
      ],
    },
    videoPreview: {
      youtubeId: 'Y756Qzxpq1U',
      youtubeTitle: 'Rishikesh Adventure & Mohanchatti Jump Action',
      caption: 'Real Rishikesh adventure footage showing canyon heights & river valley',
    },
    reviews: [
      {
        id: 'rev-bun-1',
        author: 'Rohan Malhotra',
        city: 'New Delhi',
        rating: 5,
        dateLabel: '2 weeks ago',
        title: 'Strict ex-Army safety checks made the 83m plunge fearless',
        comment:
          'Walking out onto the cantilever edge overlooking the rocky canyon gets your heart racing, but the New Zealand jump masters double-check every strap and weight tag calmly. Worth booking the morning slot before crowds arrive.',
        verifiedActivity: '83m Bungee Jumping',
        helpfulCount: 42,
      },
      {
        id: 'rev-bun-2',
        author: 'Ananya Kulkarni',
        city: 'Pune',
        rating: 5,
        dateLabel: '1 month ago',
        title: 'Real natural gorge — zero comparison with crane jumps',
        comment:
          'Unlike city crane bungees, jumping into an actual Himalayan valley with river rapids below feels unreal. Carry sneakers for the 15-minute trek back up from the river landing spot.',
        verifiedActivity: '83m Bungee Jumping',
        helpfulCount: 29,
      },
      {
        id: 'rev-bun-3',
        author: 'Vikramjit Singh',
        city: 'Chandigarh',
        rating: 4,
        dateLabel: '1 month ago',
        title: 'Unforgettable rush — reach 45 mins early from Tapovan',
        comment:
          'The road to Mohanchatti winds through the hills so leave Tapovan early. Everything on deck is super disciplined, and the DSLR jump video captures the exact face reaction.',
        verifiedActivity: '83m Bungee Jumping',
        helpfulCount: 18,
      },
    ],
    timeSlots: [
      { id: 'slot-930', timeLabel: '09:30 AM', spotsLeft: 5, totalSpots: 8, badge: 'Calm Breeze' },
      { id: 'slot-1130', timeLabel: '11:30 AM', spotsLeft: 2, totalSpots: 8, badge: 'Fast Filling' },
      { id: 'slot-1400', timeLabel: '02:00 PM', spotsLeft: 6, totalSpots: 8 },
      { id: 'slot-1600', timeLabel: '04:00 PM', spotsLeft: 3, totalSpots: 8 },
    ],
  },
  {
    id: 'rish-rafting',
    slug: 'river-rafting-rishikesh',
    kind: 'activity',
    title: 'River Rafting',
    subtitle:
      '16km white-water expedition from Shivpuri to NIM Beach through Grade III–IV Ganga rapids, cliff jumps & boulder shores',
    categoryLabel: 'White-Water Ganga',
    locationLabel: 'Shivpuri to NIM Beach, Rishikesh',
    regionLabel: 'Uttarakhand',
    rating: 4.9,
    reviewCount: 2180,
    durationLabel: '3 hrs',
    difficulty: 'Moderate',
    priceInr: 1299,
    addOns: [
      { id: 'raft-gopro', title: 'Guide Helmet GoPro Video Pack', priceInr: 500 },
      { id: 'maggi-stop', title: 'Mid-River Chai & Maggi Bank Break', priceInr: 199 },
    ],
    heroImage:
      'https://commons.wikimedia.org/wiki/Special:FilePath/River_rafting_at_Rishikesh_Photographed_By_Sumita_Roy.jpg?width=1280',
    fallbackImage: '/media/rishikesh/rafting-rapids.png',
    galleryImages: [
      {
        url: 'https://commons.wikimedia.org/wiki/Special:FilePath/River_rafting_at_Rishikesh_Photographed_By_Sumita_Roy.jpg?width=1280',
        caption: 'Paddling through foaming Ganga rapids in Rishikesh',
      },
      {
        url: '/media/rishikesh/rafting-rapids.png',
        caption: 'Grade III–IV Roller Coaster & Golf Course rapids',
      },
      {
        url: '/media/rishikesh/morning-rafting.jpg',
        caption: 'Morning sun mist over Ganga rapids near Laxman Jhula',
      },
      {
        url: '/media/rishikesh/rafting-crew.png',
        caption: 'Forested canyon stretch along the Shivpuri dispatch',
      },
    ],
    highlights: [
      'Conquer Roller Coaster, Golf Course, Initiation, and Double Trouble white-water rapids',
      '25ft optional cliff-jump rock and calm glacial body-surfing pool mid-run',
      'Certified river guide + safety kayak escort on every raft dispatch',
    ],
    safetyNotes: [
      'High-buoyancy life jackets, helmets, and dry-bags included; non-swimmers welcome',
      'Season: September – June (closed during July–August monsoon river peak)',
    ],
    weatherBadge: {
      tempC: 23,
      condition: 'Crisp Rapid Flow',
      wind: '7 km/h N',
      etaLabel: '22 mins upstream from Tapovan',
    },
    coordinates: {
      lat: 30.1365,
      lng: 78.3921,
      zoom3d: 14.6,
      zoomTopDown: 15.2,
      bearing3d: 215,
    },
    parkingCoordinates: {
      lat: 30.1372,
      lng: 78.3932,
      label: 'Shivpuri Dispatch Beach & Shuttle',
    },
    boundaryPolygon: [
      [78.39, 30.1381],
      [78.3944, 30.1382],
      [78.3946, 30.1346],
      [78.3902, 30.1345],
      [78.39, 30.1381],
    ],
    routeLine: [
      [78.3921, 30.1365],
      [78.3745, 30.1322],
      [78.352, 30.1288],
      [78.3298, 30.1262],
    ],
    model3d: {
      glbUrl:
        'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/Duck/glTF-Binary/Duck.glb',
      fallbackVariant: 'raft',
      title: '14ft Hypalon Expedition Raft & Safety Gear',
      description:
        'Self-bailing 6-chamber white-water raft rigged with perimeter grab lines, foot cups, and T-grip paddles.',
      hotspots: [
        {
          id: 'raft-tubes',
          label: '6-Chamber Hypalon Tubes',
          spec: '1100D Heavy-Duty PVC',
          detail: 'Independent air chambers preserve buoyancy even through crashing Grade IV drops.',
          position: [0.55, 0.45, 0.35],
        },
        {
          id: 'raft-floor',
          label: 'Self-Bailing Drop-Stitch Floor',
          spec: 'Rapid Drain Channels',
          detail: 'Flushes incoming glacial wave water automatically in seconds.',
          position: [0, 0.28, 0],
        },
        {
          id: 'raft-paddles',
          label: 'Synchronized Crew Paddles',
          spec: 'Guide Stern Rudder',
          detail: 'Up to 8 paddlers sit locked into perimeter foot-cups responding to guide commands.',
          position: [-0.55, 0.52, -0.35],
        },
      ],
    },
    panorama360: {
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Yamato_River,_360-degree.jpg?width=4096',
      fallbackUrl: 'https://photo-sphere-viewer-data.netlify.app/assets/sphere.jpg',
      fallbackTheme: 'river',
      caption: 'Shivpuri White-Water Dispatch Bank — 360° River View',
      defaultYaw: 0.3,
      defaultPitch: -0.06,
      quickLookAngles: [
        { label: 'Dispatch Shore', yaw: 0.3, pitch: -0.06 },
        { label: 'Rapid Bend', yaw: 2.0, pitch: -0.08 },
        { label: 'Himalayan Slope', yaw: -1.6, pitch: 0.12 },
      ],
    },
    videoPreview: {
      youtubeId: 'Y756Qzxpq1U',
      youtubeTitle: 'Rishikesh Ganga River Rafting Rapids',
      webmUrl:
        'https://commons.wikimedia.org/wiki/Special:FilePath/Rogue_River_rafting.webm',
      webmLabel: 'White-Water Rafting Action Clip (WebM)',
      caption: 'Real Ganga rafting run + white-water rapid splash action clip',
    },
    reviews: [
      {
        id: 'rev-raft-1',
        author: 'Siddharth Nair',
        city: 'Bengaluru',
        rating: 5,
        dateLabel: '1 week ago',
        title: 'Roller Coaster & Golf Course rapids in morning mist were epic',
        comment:
          'We took the 7:30 AM Shivpuri 16km slot and practically had the Ganga gorge to ourselves. Our guide Rajesh nailed every paddle command and the mid-river cliff jump into ice-cold emerald water was the highlight.',
        verifiedActivity: '16km Shivpuri River Rafting',
        helpfulCount: 54,
      },
      {
        id: 'rev-raft-2',
        author: 'Meera Deshmukh',
        city: 'Mumbai',
        rating: 5,
        dateLabel: '3 weeks ago',
        title: 'Safe even for complete non-swimmers',
        comment:
          'Was nervous at first since I cannot swim, but the tight life jacket and body-surfing safety drill in calm water before the big rapids put everyone at ease.',
        verifiedActivity: '16km Shivpuri River Rafting',
        helpfulCount: 31,
      },
    ],
    timeSlots: [
      { id: 'slot-730', timeLabel: '07:30 AM', spotsLeft: 10, totalSpots: 14, badge: 'Glass Water + Mist' },
      { id: 'slot-1000', timeLabel: '10:00 AM', spotsLeft: 6, totalSpots: 14 },
      { id: 'slot-1300', timeLabel: '01:00 PM', spotsLeft: 8, totalSpots: 14 },
      { id: 'slot-1530', timeLabel: '03:30 PM', spotsLeft: 3, totalSpots: 14 },
    ],
  },
  {
    id: 'rish-giant-swing',
    slug: 'giant-swing-rishikesh',
    kind: 'activity',
    title: 'Giant Swing',
    subtitle:
      '83m high canyon freefall transitioning into a sweeping high-velocity pendulum arc across the forested Rishikesh gorge',
    categoryLabel: 'Extreme Air & Gorge',
    locationLabel: 'Mohanchatti Gorge, Rishikesh',
    regionLabel: 'Uttarakhand',
    rating: 4.9,
    reviewCount: 790,
    durationLabel: '1.5 hrs',
    difficulty: 'Extreme',
    priceInr: 3700,
    addOns: [
      { id: 'swing-tandem', title: 'Tandem Dual-Harness Option', priceInr: 0 },
      { id: 'swing-film', title: 'Dual-Angle Jump & Pendulum Video', priceInr: 800 },
    ],
    heroImage: '/media/rishikesh/ganga-bend.png',
    fallbackImage: '/media/rishikesh/morning-rafting.jpg',
    galleryImages: [
      {
        url: '/media/rishikesh/ganga-bend.png',
        caption: 'Mohanchatti forested river canyon swung across by the pendulum arc',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Bungy_jumping_off_the_corinth_canal.jpg?width=1280',
        caption: 'Initial vertical freefall drop before pendulum sweep engages',
      },
    ],
    highlights: [
      'Launched from the same 83m cantilevered steel deck as India’s highest bungee',
      '2.5 seconds of vertical drop before dynamic ropes catch you in a giant valley pendulum swing',
      'Available solo or tandem with a friend strapped side-by-side',
    ],
    safetyNotes: [
      'Seated full-body chest/leg harness (no upside-down ankle hang)',
      'Weight window: 35 kg – 115 kg; dual-rope redundant belay',
    ],
    weatherBadge: {
      tempC: 22,
      condition: 'Clear Valley Air',
      wind: '6 km/h NE',
      etaLabel: '28 mins from Laxman Jhula',
    },
    coordinates: {
      lat: 30.1298,
      lng: 78.383,
      zoom3d: 16.0,
      zoomTopDown: 16.8,
      bearing3d: 95,
    },
    parkingCoordinates: {
      lat: 30.1312,
      lng: 78.3821,
      label: 'Mohanchatti Swing & Bungee Desk',
    },
    boundaryPolygon: [
      [78.3816, 30.1308],
      [78.3845, 30.1308],
      [78.3845, 30.1289],
      [78.3816, 30.1289],
      [78.3816, 30.1308],
    ],
    routeLine: [
      [78.3834, 30.1302],
      [78.3829, 30.1297],
      [78.3823, 30.1292],
    ],
    model3d: {
      glbUrl:
        'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/FlightHelmet/glTF-Binary/FlightHelmet.glb',
      fallbackVariant: 'swing',
      title: '83m Twin-Rope Canyon Pendulum Swing Rig',
      description:
        'Overhead dual-anchor pendulum cables converting vertical freefall into a smooth high-G canyon arc.',
      hotspots: [
        {
          id: 'sw-arc',
          label: '160m Pendulum Swing Arc',
          spec: '2.5s Freefall + Sweep',
          detail: 'Smooth transition from initial drop into exhilarating valley-wide pendulum motion.',
          position: [0, 0.15, 0.7],
        },
        {
          id: 'sw-seat',
          label: 'Upright Full-Body Harness',
          spec: 'Solo or Tandem Ready',
          detail: 'Chest, waist, and thigh straps keep riders upright looking straight down the gorge.',
          position: [0, 0.45, 0],
        },
        {
          id: 'sw-anchor',
          label: 'Dual Dynamic Kernmantle Ropes',
          spec: 'Redundant Tension Anchors',
          detail: 'Twin dynamic climbing-grade swing cables absorb shock seamlessly at the arc bottom.',
          position: [0, 1.05, -0.2],
        },
      ],
    },
    panorama360: {
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Upper_Zion_Canyon_Panorama.jpg?width=4096',
      fallbackUrl: 'https://photo-sphere-viewer-data.netlify.app/assets/sphere.jpg',
      fallbackTheme: 'canyon',
      caption: '83m Giant Swing Pendulum Arc — 360° Gorge View',
      defaultYaw: 0.5,
      defaultPitch: -0.18,
      quickLookAngles: [
        { label: 'Swing Drop Zone', yaw: 0.5, pitch: -0.18 },
        { label: 'Across the Gorge', yaw: 2.3, pitch: 0.02 },
        { label: 'Cantilever Deck', yaw: -1.2, pitch: 0.12 },
      ],
    },
    videoPreview: {
      youtubeId: 'J1rURDCT7CI',
      youtubeTitle: 'Rishikesh Extreme Adventures & Canyon Tour',
      caption: 'Rishikesh canyon adventure showcase & Mohanchatti cliff highlights',
    },
    reviews: [
      {
        id: 'rev-sw-1',
        author: 'Kabir & Rhea Sharma',
        city: 'Gurgaon',
        rating: 5,
        dateLabel: '10 days ago',
        title: 'Tandem Giant Swing feels faster and smoother than bungee!',
        comment:
          'We did the tandem Giant Swing together — the initial drop feels totally weightless and then you fly straight across the trees above the river. Zero jerkiness on rebound.',
        verifiedActivity: 'Giant Swing (Tandem)',
        helpfulCount: 37,
      },
      {
        id: 'rev-sw-2',
        author: 'Tanya Verma',
        city: 'Jaipur',
        rating: 5,
        dateLabel: '1 month ago',
        title: 'Best choice if you want extreme height without ankle hang',
        comment:
          'Upright seat harness lets you actually look out over the Rishikesh hills while swinging back and forth. Staff keeps morale super high on the platform.',
        verifiedActivity: 'Giant Swing',
        helpfulCount: 22,
      },
    ],
    timeSlots: [
      { id: 'slot-1000', timeLabel: '10:00 AM', spotsLeft: 6, totalSpots: 8 },
      { id: 'slot-1200', timeLabel: '12:00 PM', spotsLeft: 3, totalSpots: 8, badge: 'Tandem Ready' },
      { id: 'slot-1430', timeLabel: '02:30 PM', spotsLeft: 5, totalSpots: 8 },
      { id: 'slot-1630', timeLabel: '04:30 PM', spotsLeft: 2, totalSpots: 8 },
    ],
  },
  {
    id: 'rish-zipline',
    slug: 'zipline-rishikesh',
    kind: 'activity',
    title: 'Zipline',
    subtitle:
      'High-wire aerial zipline gliding smoothly over Shivpuri forest gorges and emerald Ganga river rapids',
    categoryLabel: 'Aerial Canyon Cable',
    locationLabel: 'Shivpuri Ganga Ridge, Rishikesh',
    regionLabel: 'Uttarakhand',
    rating: 4.8,
    reviewCount: 645,
    durationLabel: '40 mins',
    difficulty: 'Beginner',
    priceInr: 1499,
    addOns: [
      { id: 'zip-pov', title: 'Mounted Helmet Action Cam Video', priceInr: 400 },
      { id: 'zip-return', title: 'Double-Crossing Return Line Upgrade', priceInr: 500 },
    ],
    heroImage:
      'https://commons.wikimedia.org/wiki/Special:FilePath/2022-08_Doppelseilrutsche_Bodetalsperre.jpg?width=1280',
    fallbackImage: '/media/rishikesh/rafting-crew.png',
    galleryImages: [
      {
        url: 'https://commons.wikimedia.org/wiki/Special:FilePath/2022-08_Doppelseilrutsche_Bodetalsperre.jpg?width=1280',
        caption: 'Twin steel zipline crossing high above valley river',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Zipline.JPG?width=1280',
        caption: 'Aerial harness glide across forested mountain slopes',
      },
      {
        url: '/media/rishikesh/rafting-crew.png',
        caption: 'Forested Ganga canyon visible beneath the zipline corridor',
      },
    ],
    highlights: [
      'Glide 750m across Shivpuri river canyon at ~65–80 km/h in upright seat harness',
      'Dual-cable steel setup with automatic magnetic braking at arrival tower',
      'Beginner-friendly aerial view of rafting boats carving through rapids below',
    ],
    safetyNotes: [
      'Upright seat harness with redundant pulley + backup safety lanyard',
      'Minimum age 10 years; weight range 30 kg – 115 kg',
    ],
    weatherBadge: {
      tempC: 23,
      condition: 'Clear Canyon Visibility',
      wind: '8 km/h W',
      etaLabel: '20 mins from Tapovan',
    },
    coordinates: {
      lat: 30.1348,
      lng: 78.3885,
      zoom3d: 15.8,
      zoomTopDown: 16.5,
      bearing3d: 52,
    },
    parkingCoordinates: {
      lat: 30.1355,
      lng: 78.3872,
      label: 'Shivpuri Zipline Base Camp',
    },
    boundaryPolygon: [
      [78.3864, 30.1358],
      [78.3906, 30.1359],
      [78.3908, 30.1337],
      [78.3866, 30.1336],
      [78.3864, 30.1358],
    ],
    routeLine: [
      [78.3869, 30.1352],
      [78.3901, 30.1343],
    ],
    model3d: {
      glbUrl:
        'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/FlightHelmet/glTF-Binary/FlightHelmet.glb',
      fallbackVariant: 'zipline',
      title: 'Twin-Cable Canyon Zipline Trolley & Braking Rig',
      description:
        'Sealed steel tandem pulley trolley engineered for smooth upright river-crossing glides with automatic magnetic capture.',
      hotspots: [
        {
          id: 'zip-cable',
          label: '12mm Galvanized Twin Cables',
          spec: '750m River Crossing',
          detail: 'Primary load cable + secondary safety cable anchored to reinforced concrete towers.',
          position: [0, 1.0, 0],
        },
        {
          id: 'zip-brake',
          label: 'Auto Eddy-Current Brake',
          spec: 'Zero-Jolt Deceleration',
          detail: 'Progressive magnetic arrestor brings riders smoothly to rest at the far ridge.',
          position: [0.65, 0.75, 0],
        },
        {
          id: 'zip-seat',
          label: 'Upright Touring Harness',
          spec: 'Hands-Free Stability',
          detail: 'Padded seat harness lets you hold a camera or enjoy unobstructed Ganga views.',
          position: [-0.35, 0.35, 0.25],
        },
      ],
    },
    panorama360: {
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Schermberg_360%C2%B0_Panorama.jpg?width=4096',
      fallbackUrl: 'https://photo-sphere-viewer-data.netlify.app/assets/sphere.jpg',
      fallbackTheme: 'alpine',
      caption: 'Shivpuri Zipline Launch Tower — 360° Gorge & River Panorama',
      defaultYaw: 0.4,
      defaultPitch: -0.1,
      quickLookAngles: [
        { label: 'Crossing Cable', yaw: 0.4, pitch: -0.1 },
        { label: 'Ganga Below', yaw: 1.5, pitch: -0.35 },
        { label: 'Far Arrival Tower', yaw: -1.1, pitch: -0.04 },
      ],
    },
    videoPreview: {
      youtubeId: 'J1rURDCT7CI',
      youtubeTitle: 'Rishikesh Zipline & Ganga Valley Tour',
      webmUrl:
        'https://commons.wikimedia.org/wiki/Special:FilePath/Thenmala_eco_park_adventure_zipline_ride.webm',
      webmLabel: 'Zipline Canopy Ride Footage (WebM)',
      caption: 'Real river valley zipline ride + Rishikesh scenic aerial tour',
    },
    reviews: [
      {
        id: 'rev-zip-1',
        author: 'Neha & Karan Joshi',
        city: 'Ahmedabad',
        rating: 5,
        dateLabel: '5 days ago',
        title: 'Best aerial Ganga view without extreme fear',
        comment:
          'We wanted something thrilling that our parents could also enjoy. Watching tiny blue rafts bounce down the turquoise Ganga directly beneath the zipline cable was magical.',
        verifiedActivity: 'Ganga Gorge Zipline',
        helpfulCount: 25,
      },
      {
        id: 'rev-zip-2',
        author: 'Aditya Sen',
        city: 'Kolkata',
        rating: 5,
        dateLabel: '3 weeks ago',
        title: 'Smooth magnetic braking and great safety briefing',
        comment:
          'Zero sudden jerk at the landing deck and super scenic morning breeze. Upgrade to the return crossing if you have time!',
        verifiedActivity: 'Ganga Gorge Zipline',
        helpfulCount: 14,
      },
    ],
    timeSlots: [
      { id: 'slot-830', timeLabel: '08:30 AM', spotsLeft: 9, totalSpots: 12, badge: 'Morning Light' },
      { id: 'slot-1100', timeLabel: '11:00 AM', spotsLeft: 5, totalSpots: 12 },
      { id: 'slot-1430', timeLabel: '02:30 PM', spotsLeft: 7, totalSpots: 12 },
      { id: 'slot-1645', timeLabel: '04:45 PM', spotsLeft: 4, totalSpots: 12 },
    ],
  },
  {
    id: 'rish-flying-fox',
    slug: 'flying-fox-rishikesh',
    kind: 'activity',
    title: 'Flying Fox',
    subtitle:
      'Asia’s longest 1 km horizontal Superman-style Flying Fox reaching 140–160 km/h high above the Mohanchatti valley',
    categoryLabel: 'Extreme Air & Gorge',
    locationLabel: 'Mohanchatti Gorge, Rishikesh',
    regionLabel: 'Uttarakhand',
    rating: 4.9,
    reviewCount: 960,
    durationLabel: '1 hr',
    difficulty: 'Moderate',
    priceInr: 1900,
    addOns: [
      { id: 'fox-video', title: 'Arrival + Chest GoPro Video', priceInr: 600 },
      { id: 'fox-tandem', title: '3-Person Tandem Flight Slot', priceInr: 0 },
    ],
    heroImage:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Zipline.JPG?width=1280',
    fallbackImage: '/media/rishikesh/ganga-bend.png',
    galleryImages: [
      {
        url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Zipline.JPG?width=1280',
        caption: 'High-speed horizontal gorge flight across steel cables',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/Special:FilePath/2022-08_Doppelseilrutsche_Bodetalsperre.jpg?width=1280',
        caption: '1 km valley span between Himalayan launch and recovery towers',
      },
      {
        url: '/media/rishikesh/ganga-bend.png',
        caption: 'Hall & Ganga valley canyon below the 140 km/h flight path',
      },
    ],
    highlights: [
      '1 kilometer continuous valley cable — Asia’s longest Flying Fox run',
      'Horizontal Superman harness reaches 140–160 km/h before rolling back to center',
      'Fly solo, tandem (2 riders), or triple (3 riders side-by-side) for extra speed',
    ],
    safetyNotes: [
      'Minimum weight 30 kg (tandem total limit applies); automatic motorized winch retrieval',
      'Full face-down horizontal body harness with helmet & safety goggles',
    ],
    weatherBadge: {
      tempC: 21,
      condition: 'Clear Tailwinds',
      wind: '9 km/h NE',
      etaLabel: '28 mins from Laxman Jhula',
    },
    coordinates: {
      lat: 30.1292,
      lng: 78.3827,
      zoom3d: 15.4,
      zoomTopDown: 16.0,
      bearing3d: 40,
    },
    parkingCoordinates: {
      lat: 30.1302,
      lng: 78.3814,
      label: 'Mohanchatti Flying Fox Launch Ridge',
    },
    boundaryPolygon: [
      [78.3792, 30.131],
      [78.3862, 30.1312],
      [78.3865, 30.1274],
      [78.3795, 30.1272],
      [78.3792, 30.131],
    ],
    routeLine: [
      [78.3798, 30.1304],
      [78.3858, 30.1281],
    ],
    model3d: {
      glbUrl:
        'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/FlightHelmet/glTF-Binary/FlightHelmet.glb',
      fallbackVariant: 'flyingfox',
      title: '1 km Super-Speed Tandem Flying Fox Rig',
      description:
        'High-velocity horizontal Superman harness suspended beneath sealed triple-wheel steel trolleys.',
      hotspots: [
        {
          id: 'fox-trolley',
          label: 'High-Speed Triple Trolley',
          spec: 'Up to 160 km/h Rated',
          detail: 'Precision machined rollers handle rapid thermal load across the 1 km valley span.',
          position: [0, 1.05, 0],
        },
        {
          id: 'fox-superman',
          label: 'Horizontal Superman Sling',
          spec: 'Solo / 2x / 3x Tandem',
          detail: 'Face-forward prone sling lets you soar like a bird straight down the gorge.',
          position: [0.3, 0.35, 0.35],
        },
        {
          id: 'fox-winch',
          label: 'Hydraulic Center Retrieval',
          spec: 'Smooth Winch Return',
          detail: 'After gliding across and swinging gently back to mid-span, winch reels riders safely in.',
          position: [-0.4, 0.45, -0.35],
        },
      ],
    },
    panorama360: {
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Panoramic_Overview_from_Glacier_Point_over_Yosemite_Valley_2013_Alternative.jpg?width=4096',
      fallbackUrl: 'https://photo-sphere-viewer-data.netlify.app/assets/sphere.jpg',
      fallbackTheme: 'canyon',
      caption: '1 km Flying Fox Valley Span — 360° Mid-Canyon View',
      defaultYaw: 0.7,
      defaultPitch: -0.14,
      quickLookAngles: [
        { label: 'Down-Valley Launch', yaw: 0.7, pitch: -0.14 },
        { label: 'Gorge Floor', yaw: 1.8, pitch: -0.4 },
        { label: 'Opposite Mountain', yaw: -0.9, pitch: 0.06 },
      ],
    },
    videoPreview: {
      youtubeId: 'J1rURDCT7CI',
      youtubeTitle: 'Rishikesh Flying Fox & Canyon Tour',
      webmUrl:
        'https://commons.wikimedia.org/wiki/Special:FilePath/ZipLine_Dolinka_Bled_(Slovenia).webm',
      webmLabel: 'High-Speed Valley Zipline Clip (WebM)',
      caption: 'High-speed canyon flight action + Rishikesh Top 10 adventure tour',
    },
    reviews: [
      {
        id: 'rev-fox-1',
        author: 'Arjun & Dev Mehta',
        city: 'Mumbai',
        rating: 5,
        dateLabel: '6 days ago',
        title: 'Going 140+ km/h face-down in tandem is pure adrenaline!',
        comment:
          'Triple tandem picks up unbelievable speed across the 1 km Mohanchatti valley — the wind roar in your ears when you hit the center dip is insane, and the view is 10/10.',
        verifiedActivity: '1km Flying Fox (Tandem)',
        helpfulCount: 41,
      },
      {
        id: 'rev-fox-2',
        author: 'Pooja Bhatia',
        city: 'Noida',
        rating: 5,
        dateLabel: '2 weeks ago',
        title: 'Best combo with Bungee or Giant Swing',
        comment:
          'Way less scary at takeoff than bungee, yet gives you the true feeling of flying like Superman over the Rishikesh hills.',
        verifiedActivity: '1km Flying Fox',
        helpfulCount: 19,
      },
    ],
    timeSlots: [
      { id: 'slot-900', timeLabel: '09:00 AM', spotsLeft: 6, totalSpots: 9 },
      { id: 'slot-1130', timeLabel: '11:30 AM', spotsLeft: 3, totalSpots: 9, badge: 'Tandem Slot' },
      { id: 'slot-1400', timeLabel: '02:00 PM', spotsLeft: 7, totalSpots: 9 },
      { id: 'slot-1615', timeLabel: '04:15 PM', spotsLeft: 2, totalSpots: 9 },
    ],
  },
  {
    id: 'rish-paramotoring',
    slug: 'paramotoring-rishikesh',
    kind: 'activity',
    title: 'Paramotoring',
    subtitle:
      'Motorized aerial safari soaring over the Himalayan foothills, emerald Ganga river plains, and Rishikesh–Thano valley',
    categoryLabel: 'Powered Air Safari',
    locationLabel: 'Thano / Bhaniyawala Airfield, Rishikesh',
    regionLabel: 'Uttarakhand',
    rating: 4.7,
    reviewCount: 410,
    durationLabel: '20 – 30 mins (12–15 min flight)',
    difficulty: 'Beginner',
    priceInr: 3499,
    addOns: [
      { id: 'para-360cam', title: '360° Wingtip & Selfie Flight Video', priceInr: 650 },
      { id: 'para-long', title: 'Extended 20-Min Foothill Climb', priceInr: 999 },
    ],
    heroImage:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Paramotor_in_sunset.jpg?width=1280',
    fallbackImage: '/media/rishikesh/morning-rafting.jpg',
    galleryImages: [
      {
        url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Paramotor_in_sunset.jpg?width=1280',
        caption: 'Motorized paramotor gliding through golden Himalayan skies',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Paramotor_-_Dudek_Paragliders.jpg?width=1280',
        caption: 'Tandem paramotor wing inflation & throttle launch',
      },
      {
        url: '/media/rishikesh/morning-rafting.jpg',
        caption: 'Golden morning haze over the Rishikesh foothills below',
      },
    ],
    highlights: [
      'No mountain cliff jump needed — smooth wheeled trike launch from level valley airstrip',
      'Climb up to 1,200–1,800 ft overlooking Shivalik ridges, forests & Ganga river bends',
      'Flown tandem with DGCA-experienced commercial paramotor pilots',
    ],
    safetyNotes: [
      'Strictly weather & wind-window dependent (best flights at sunrise & late afternoon)',
      'Reserve parachute, aviation helmet & padded passenger bucket seat included',
    ],
    weatherBadge: {
      tempC: 20,
      condition: 'Smooth Laminar Morning Air',
      wind: '5 km/h SE',
      etaLabel: '24 mins from Rishikesh via Thano Rd',
    },
    coordinates: {
      lat: 30.1945,
      lng: 78.2128,
      zoom3d: 14.8,
      zoomTopDown: 15.6,
      bearing3d: 35,
    },
    parkingCoordinates: {
      lat: 30.1938,
      lng: 78.2118,
      label: 'Thano Valley Paramotor Runway',
    },
    boundaryPolygon: [
      [78.209, 30.197],
      [78.2165, 30.1972],
      [78.2168, 30.1918],
      [78.2092, 30.1916],
      [78.209, 30.197],
    ],
    routeLine: [
      [78.2122, 30.1939],
      [78.2155, 30.1965],
      [78.211, 30.1975],
      [78.2095, 30.1945],
      [78.2122, 30.1939],
    ],
    model3d: {
      glbUrl:
        'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/FlightHelmet/glTF-Binary/FlightHelmet.glb',
      fallbackVariant: 'paramotor',
      title: 'Tandem Paramotor Trike & Reflex Wing',
      description:
        'Lightweight titanium wheeled trike frame with shrouded 200cc propeller cage and stable reflex paragliding wing.',
      hotspots: [
        {
          id: 'pm-wing',
          label: 'Reflex Paramotor Wing',
          spec: '38 m² High-Lift Canopy',
          detail: 'Self-stabilizing airfoil profile resists turbulence in smooth foothill air.',
          position: [0, 1.2, 0],
        },
        {
          id: 'pm-cage',
          label: 'Shrouded Prop & Engine',
          spec: '200cc Two-Stroke Thrust',
          detail: 'Protective aluminum safety ring shields the carbon-fiber propeller behind the pilot.',
          position: [0, 0.45, -0.7],
        },
        {
          id: 'pm-trike',
          label: 'Wheeled Passenger Trike',
          spec: 'No Running Takeoff Needed',
          detail: 'Seated tandem suspension buggy takes off and lands smoothly on wide turf.',
          position: [0, 0.25, 0.5],
        },
      ],
    },
    panorama360: {
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Schermberg_360%C2%B0_Panorama.jpg?width=4096',
      fallbackUrl: 'https://photo-sphere-viewer-data.netlify.app/assets/sphere.jpg',
      fallbackTheme: 'alpine',
      caption: 'Rishikesh Valley Aerial Cruise — 360° Foothill Horizon',
      defaultYaw: 0.4,
      defaultPitch: -0.08,
      quickLookAngles: [
        { label: 'Himalayan Foothills', yaw: 0.4, pitch: -0.08 },
        { label: 'Runway Below', yaw: 2.2, pitch: -0.45 },
        { label: 'Sunrise Horizon', yaw: -1.3, pitch: 0.06 },
      ],
    },
    videoPreview: {
      youtubeId: 'J1rURDCT7CI',
      youtubeTitle: 'Rishikesh Aerial Valley & Paramotoring Overview',
      webmUrl:
        'https://commons.wikimedia.org/wiki/Special:FilePath/Sky_Paragliders_Paramotor_Wing;_Flux_In_Slovenia.webm',
      webmLabel: 'Paramotor Wing Flight Footage (WebM)',
      caption: 'Real paramotor wing flight + Rishikesh foothills overview',
    },
    reviews: [
      {
        id: 'rev-pm-1',
        author: 'Saurabh Kapoor',
        city: 'Dehradun',
        rating: 5,
        dateLabel: '2 weeks ago',
        title: 'Effortless trike takeoff and breathtaking Shivalik views',
        comment:
          'You just sit back in the trike seat and within 15 seconds of throttle you are climbing smoothly above the Thano forest canopy toward Rishikesh. The morning air was glass smooth.',
        verifiedActivity: 'Rishikesh Paramotoring Safari',
        helpfulCount: 33,
      },
      {
        id: 'rev-pm-2',
        author: 'Priya Nair',
        city: 'Hyderabad',
        rating: 4,
        dateLabel: '1 month ago',
        title: 'Book the early 6:30–8:00 AM slot for best wind stability',
        comment:
          'Because paramotoring depends heavily on calm wind, our midday flight shifted by 40 minutes, which was totally worth the wait once we got up in the sky with our pilot.',
        verifiedActivity: 'Rishikesh Paramotoring Safari',
        helpfulCount: 16,
      },
    ],
    timeSlots: [
      { id: 'slot-630', timeLabel: '06:30 AM', spotsLeft: 4, totalSpots: 6, badge: 'Calmest Wind' },
      { id: 'slot-800', timeLabel: '08:00 AM', spotsLeft: 5, totalSpots: 6 },
      { id: 'slot-1600', timeLabel: '04:00 PM', spotsLeft: 3, totalSpots: 6, badge: 'Golden Hour' },
      { id: 'slot-1715', timeLabel: '05:15 PM', spotsLeft: 2, totalSpots: 6 },
    ],
  },
  // --- BEST PLACES IN RISHIKESH ---
  {
    id: 'place-lakshman-jhula',
    slug: 'lakshman-jhula-rishikesh',
    kind: 'place',
    title: 'Lakshman Jhula & Tera Manzil',
    subtitle:
      'Iconic iron suspension bridge crossing the emerald Ganga beside the 13-story Trayambakeshwar Temple & Tapovan cafes',
    categoryLabel: 'Best Place • Heritage & Temple',
    locationLabel: 'Tapovan & Jonk, Rishikesh',
    regionLabel: 'Uttarakhand',
    rating: 4.8,
    reviewCount: 4890,
    durationLabel: '1.5 – 2 hrs guided walk',
    difficulty: 'All Ages',
    priceInr: 299,
    isFreeVisit: true,
    addOns: [
      { id: 'heritage-guide', title: 'Local Heritage & Temple Storyteller', priceInr: 350 },
      { id: 'sunrise-chai', title: 'Rooftop Ganga View Breakfast Voucher', priceInr: 250 },
    ],
    heroImage:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Lakshman_Jhula_Rishikesh.jpg?width=1280',
    fallbackImage: '/media/rishikesh/lakshman-jhula.png',
    galleryImages: [
      {
        url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Lakshman_Jhula_Rishikesh.jpg?width=1280',
        caption: 'Trayambakeshwar Temple & Ganga river at Lakshman Jhula',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Rishikesh-Lakshman_Jhula_by_Kaustubh_Nayyar.jpg?width=1280',
        caption: 'Lakshman Jhula suspension span viewed from river level',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Lakshman_Jhula_glowing_in_sunset,_Rishikesh.jpg?width=1280',
        caption: 'Golden sunset glow on Lakshman Jhula ghats & temples',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Trayambakeshwar_Temple_VK.jpg?width=1280',
        caption: '13-story Tera Manzil (Trayambakeshwar) Temple',
      },
    ],
    highlights: [
      '450ft historic suspension crossing flanked by riverside temples and ghats',
      'Climb all 13 stories of Tera Manzil Temple for panoramic views of the Ganga bend',
      'Tapovan rooftop cafes and cobble-stone river beaches steps away',
    ],
    safetyNotes: [
      'Note: Pedestrian & structural access rules apply on the historic bridge (Bajrang Setu beside it)',
      'Watch out for playful macaques along the ghat stairs; keep sunglasses & snacks tucked away',
    ],
    weatherBadge: {
      tempC: 23,
      condition: 'Golden Morning Glow',
      wind: '5 km/h N',
      etaLabel: 'Central Tapovan Hub',
    },
    coordinates: {
      lat: 30.1262,
      lng: 78.3298,
      zoom3d: 16.5,
      zoomTopDown: 17.2,
      bearing3d: 35,
    },
    parkingCoordinates: {
      lat: 30.1274,
      lng: 78.3278,
      label: 'Tapovan Taxi & Two-Wheeler Stand',
    },
    boundaryPolygon: [
      [78.3282, 30.1274],
      [78.3316, 30.1275],
      [78.3318, 30.1249],
      [78.3284, 30.1248],
      [78.3282, 30.1274],
    ],
    routeLine: [
      [78.3289, 30.1266],
      [78.3309, 30.1257],
    ],
    model3d: {
      glbUrl:
        'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/FlightHelmet/glTF-Binary/FlightHelmet.glb',
      fallbackVariant: 'bridge',
      title: 'Lakshman Jhula Span & 13-Story Tera Manzil Miniature',
      description:
        'Architectural 3D model of the suspension towers, catenary cables, and tiered sandstone temple over the Ganga.',
      hotspots: [
        {
          id: 'lj-towers',
          label: 'Suspension Towers & Cables',
          spec: '450ft Ganga Gorge Span',
          detail: 'Twin steel towers carry suspension cables 70 feet above the flowing river.',
          position: [-0.4, 0.75, 0],
        },
        {
          id: 'lj-temple',
          label: 'Tera Manzil Temple',
          spec: '13-Story Multi-Deity Shrine',
          detail: 'Terracotta and sandstone tower offering 360° views from its top balcony.',
          position: [0.8, 0.9, -0.2],
        },
        {
          id: 'lj-ghat',
          label: 'Cobble Riverbank Shore',
          spec: 'Tapovan & Jonk Ghats',
          detail: 'Smooth Himalayan river stones and morning photography promenade along the east bank.',
          position: [0.2, 0.15, 0.55],
        },
      ],
    },
    panorama360: {
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Yamato_River,_360-degree.jpg?width=4096',
      fallbackUrl: 'https://photo-sphere-viewer-data.netlify.app/assets/sphere.jpg',
      fallbackTheme: 'river',
      caption: 'Lakshman Jhula River Crossing — 360° Ganga & Temple Panorama',
      defaultYaw: 0.4,
      defaultPitch: -0.04,
      quickLookAngles: [
        { label: 'Bridge Span', yaw: 0.4, pitch: -0.04 },
        { label: 'Tera Manzil Spire', yaw: 1.7, pitch: 0.18 },
        { label: 'Upstream Ganga', yaw: -1.4, pitch: -0.06 },
      ],
    },
    videoPreview: {
      youtubeId: 'J1rURDCT7CI',
      youtubeTitle: 'Rishikesh Top 10 Places — Lakshman Jhula & Tera Manzil',
      caption: 'Full video tour of Lakshman Jhula, Tera Manzil Temple & Rishikesh riverfront',
    },
    reviews: [
      {
        id: 'rev-lj-1',
        author: 'Aishwarya Iyer',
        city: 'Chennai',
        rating: 5,
        dateLabel: '4 days ago',
        title: 'Climbing all 13 floors of Tera Manzil at sunrise is unmissable',
        comment:
          'Go around 6:45 AM when the Ganga river turns glassy turquoise and morning temple bells echo across the canyon. Amazing rooftop cafes right across in Tapovan.',
        verifiedActivity: 'Lakshman Jhula & Tera Manzil Walk',
        helpfulCount: 61,
      },
      {
        id: 'rev-lj-2',
        author: 'Daniel Brooks',
        city: 'London',
        rating: 4,
        dateLabel: '2 weeks ago',
        title: 'Iconic atmosphere — bring small change for temple offerings',
        comment:
          'Stunning architecture right over the river. Walking the riverside path down toward the cobble stones gave us our favorite photographs of the entire Uttarakhand trip.',
        verifiedActivity: 'Lakshman Jhula Heritage Walk',
        helpfulCount: 27,
      },
    ],
    timeSlots: [
      { id: 'slot-630', timeLabel: '06:30 AM', spotsLeft: 12, totalSpots: 15, badge: 'Sunrise Walk' },
      { id: 'slot-930', timeLabel: '09:30 AM', spotsLeft: 10, totalSpots: 15 },
      { id: 'slot-1630', timeLabel: '04:30 PM', spotsLeft: 7, totalSpots: 15, badge: 'Sunset Glow' },
    ],
  },
  {
    id: 'place-triveni-ghat',
    slug: 'triveni-ghat-rishikesh',
    kind: 'place',
    title: 'Triveni Ghat & Maha Ganga Aarti',
    subtitle:
      'Sacred confluence of Ganga, Yamuna & Saraswati famed for serene morning dips and the glowing dusk Maha Ganga Aarti',
    categoryLabel: 'Best Place • Sacred Ghat',
    locationLabel: 'Mayakund, Old Rishikesh Town',
    regionLabel: 'Uttarakhand',
    rating: 4.9,
    reviewCount: 6420,
    durationLabel: '1.5 hrs (Aarti & Ghat Walk)',
    difficulty: 'All Ages',
    priceInr: 199,
    isFreeVisit: true,
    addOns: [
      { id: 'diya-basket', title: 'Eco-Friendly Flower Diya Offering Basket', priceInr: 150 },
      { id: 'aarti-reserved', title: 'Guided Cultural Walk + Best Viewing Step', priceInr: 299 },
    ],
    heroImage:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Triveni_Ghat_Rishikesh_Side_View.jpg?width=1280',
    fallbackImage: '/media/rishikesh/lakshman-jhula.png',
    galleryImages: [
      {
        url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Triveni_Ghat_Rishikesh_Side_View.jpg?width=1280',
        caption: 'Wide sandstone steps of Triveni Ghat overlooking the Ganga',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Triveni_Ghat_Rishikesh_02.jpg?width=1280',
        caption: 'Sacred riverside bathing ghat and shrines at Triveni',
      },
    ],
    highlights: [
      'Witness synchronized brass lamps, Vedic chants, and floating leaf diyas at dusk',
      'Peaceful early-morning sunrise rituals with clear reflections on the river',
      'Walkable connection to Rishikesh old bazaar, Geeta Bhawan & ferry points',
    ],
    safetyNotes: [
      'Aarti starts around 5:45–6:30 PM depending on sunset; arrive 30 mins early for front steps',
      'Watch wet marble/sandstone steps near the current; keep valuables zipped in crowds',
    ],
    weatherBadge: {
      tempC: 24,
      condition: 'Clear Riverbank Dusk',
      wind: '4 km/h E',
      etaLabel: '10 mins from Rishikesh Bus Stand',
    },
    coordinates: {
      lat: 30.1049,
      lng: 78.2974,
      zoom3d: 16.6,
      zoomTopDown: 17.3,
      bearing3d: 140,
    },
    parkingCoordinates: {
      lat: 30.1056,
      lng: 78.2952,
      label: 'Triveni Ghat Town Parking Plaza',
    },
    boundaryPolygon: [
      [78.2958, 30.1061],
      [78.2991, 30.1062],
      [78.2993, 30.1036],
      [78.296, 30.1035],
      [78.2958, 30.1061],
    ],
    model3d: {
      glbUrl:
        'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/FlightHelmet/glTF-Binary/FlightHelmet.glb',
      fallbackVariant: 'ghat',
      title: 'Triveni Ghat Steps & Ganga Aarti Pavilion',
      description:
        'Architectural sandstone stepped ghat, ceremonial aarti canopy, and illuminated river diya terrace.',
      hotspots: [
        {
          id: 'tg-steps',
          label: 'Confluence Sandstone Steps',
          spec: 'Ganga–Yamuna–Saraswati',
          detail: 'Broad terraced steps seat thousands of pilgrims facing the eastern Ganga flow.',
          position: [0, 0.25, 0.5],
        },
        {
          id: 'tg-aarti',
          label: 'Maha Aarti Lamp Stage',
          spec: 'Daily Dusk Ceremony',
          detail: 'Priests perform synchronized fire-lamp offerings accompanied by conch & bells.',
          position: [0.35, 0.65, 0],
        },
        {
          id: 'tg-diyas',
          label: 'Floating Leaf Diya Current',
          spec: 'Biodegradable Offerings',
          detail: 'Hundreds of marigold-and-camphor lamps drift gently downstream after sunset.',
          position: [-0.5, 0.15, -0.45],
        },
      ],
    },
    panorama360: {
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Yamato_River,_360-degree.jpg?width=4096',
      fallbackUrl: 'https://photo-sphere-viewer-data.netlify.app/assets/sphere.jpg',
      fallbackTheme: 'ghat',
      caption: 'Triveni Ghat Promenade — 360° Riverfront Perspective',
      defaultYaw: 0.1,
      defaultPitch: -0.05,
      quickLookAngles: [
        { label: 'Ghat Steps', yaw: 0.1, pitch: -0.05 },
        { label: 'East River Bank', yaw: 1.8, pitch: 0.02 },
        { label: 'Bazaar Gate', yaw: -1.9, pitch: 0.05 },
      ],
    },
    videoPreview: {
      youtubeId: 'J1rURDCT7CI',
      youtubeTitle: 'Rishikesh Top 10 Places — Triveni Ghat Ganga Aarti',
      caption: 'Triveni Ghat Maha Ganga Aarti & Rishikesh cultural guide',
    },
    reviews: [
      {
        id: 'rev-tg-1',
        author: 'Kavita Deshpande',
        city: 'Nagpur',
        rating: 5,
        dateLabel: '3 days ago',
        title: 'Deeply peaceful morning vibe and magical dusk Ganga Aarti',
        comment:
          'Floating a marigold diya while hundreds of voices chant together at sunset gives goosebumps. Mornings around 6 AM are whisper quiet if you want meditation space.',
        verifiedActivity: 'Triveni Ghat Ganga Aarti',
        helpfulCount: 83,
      },
      {
        id: 'rev-tg-2',
        author: 'Harshvardhan Rao',
        city: 'Hyderabad',
        rating: 4,
        dateLabel: '2 weeks ago',
        title: 'Reach 30 mins before dusk to avoid crowd bottleneck',
        comment:
          'Gets very lively and packed around 6 PM, especially on weekends. Grab a spot on the upper sandstone steps for a clear view of all the lamps and the river.',
        verifiedActivity: 'Triveni Ghat Visit',
        helpfulCount: 34,
      },
    ],
    timeSlots: [
      { id: 'slot-600', timeLabel: '06:00 AM', spotsLeft: 14, totalSpots: 20, badge: 'Quiet Sunrise' },
      { id: 'slot-1730', timeLabel: '05:30 PM', spotsLeft: 6, totalSpots: 20, badge: 'Maha Aarti' },
    ],
  },
  {
    id: 'place-ram-jhula-parmarth',
    slug: 'ram-jhula-parmarth-rishikesh',
    kind: 'place',
    title: 'Ram Jhula & Parmarth Niketan',
    subtitle:
      '750ft suspension bridge linking Sivananda Nagar & Swargashram with Parmarth Niketan’s famed riverside aarti & gardens',
    categoryLabel: 'Best Place • Ashram & Bridge',
    locationLabel: 'Swargashram, Rishikesh',
    regionLabel: 'Uttarakhand',
    rating: 4.9,
    reviewCount: 5130,
    durationLabel: '2 hrs guided walk',
    difficulty: 'All Ages',
    priceInr: 249,
    isFreeVisit: true,
    addOns: [
      { id: 'yoga-intro', title: 'Ashram Courtyard Breathwork Session', priceInr: 300 },
      { id: 'ferry-crossing', title: 'Traditional Boat Ferry Cross-Ride', priceInr: 100 },
    ],
    heroImage:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Ram_Jhula_of_Rishikesh_01.JPG?width=1280',
    fallbackImage: '/media/rishikesh/lakshman-jhula.png',
    galleryImages: [
      {
        url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Ram_Jhula_of_Rishikesh_01.JPG?width=1280',
        caption: 'Ram Jhula iron suspension bridge over the Ganga at Swargashram',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Rishikesh_at_night_-_Parmarth_Niketan_Ashram.jpg?width=1280',
        caption: 'Parmarth Niketan Ashram illuminated along the Ganga banks',
      },
    ],
    highlights: [
      'Cross the 750ft Ram Jhula span or take the gentle motorized wooden Ganga ferry',
      'Visit Parmarth Niketan’s serene gardens and intimate sunset Ganga Aarti',
      'Explore Swargashram vegetarian cafes, bookshops, and riverfront walkways',
    ],
    safetyNotes: [
      'Modest clothing appreciated inside Parmarth Niketan Ashram courtyards',
      'Footwear racks available at the main ashram gate before stepping onto the ghat',
    ],
    weatherBadge: {
      tempC: 23,
      condition: 'Serene River Breeze',
      wind: '5 km/h N',
      etaLabel: '12 mins south of Tapovan',
    },
    coordinates: {
      lat: 30.1206,
      lng: 78.3164,
      zoom3d: 16.3,
      zoomTopDown: 17.0,
      bearing3d: 55,
    },
    parkingCoordinates: {
      lat: 30.1232,
      lng: 78.3129,
      label: 'Muni Ki Reti / Sivananda Parking',
    },
    boundaryPolygon: [
      [78.3135, 30.1225],
      [78.3189, 30.1226],
      [78.3191, 30.1185],
      [78.3137, 30.1184],
      [78.3135, 30.1225],
    ],
    routeLine: [
      [78.3139, 30.1233],
      [78.3161, 30.1226],
      [78.3164, 30.1206],
    ],
    model3d: {
      glbUrl:
        'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/FlightHelmet/glTF-Binary/FlightHelmet.glb',
      fallbackVariant: 'bridge',
      title: 'Ram Jhula & Parmarth Ghat Architectural Model',
      description:
        '750ft suspension bridge deck connected to Swargashram ghat steps and Parmarth Niketan courtyard.',
      hotspots: [
        {
          id: 'rj-span',
          label: '750ft Ram Jhula Deck',
          spec: 'Built 1986 • Pedestrian Bridge',
          detail: 'Connects Sivananda Ashram on the west bank to Swargashram on the east.',
          position: [-0.35, 0.75, 0],
        },
        {
          id: 'rj-parmarth',
          label: 'Parmarth Niketan Ghat',
          spec: '1,000+ Room Ashram Campus',
          detail: 'Hosts peaceful evening Ganga Aarti, bhajans, and International Yoga Festival.',
          position: [0.75, 0.55, 0.2],
        },
        {
          id: 'rj-ferry',
          label: 'Swargashram Ferry Dock',
          spec: 'Traditional River Crossing',
          detail: 'Wooden boats ferry visitors across the emerald channel throughout the day.',
          position: [0.15, 0.15, 0.65],
        },
      ],
    },
    panorama360: {
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Yamato_River,_360-degree.jpg?width=4096',
      fallbackUrl: 'https://photo-sphere-viewer-data.netlify.app/assets/sphere.jpg',
      fallbackTheme: 'ghat',
      caption: 'Ram Jhula & Parmarth Riverfront — 360° Walk View',
      defaultYaw: 0.6,
      defaultPitch: -0.05,
      quickLookAngles: [
        { label: 'Ram Jhula Arch', yaw: 0.6, pitch: -0.05 },
        { label: 'Parmarth Courtyard', yaw: 2.0, pitch: 0.04 },
        { label: 'Ferry Channel', yaw: -1.1, pitch: -0.1 },
      ],
    },
    videoPreview: {
      youtubeId: 'J1rURDCT7CI',
      youtubeTitle: 'Rishikesh Top 10 Places — Ram Jhula & Parmarth Niketan',
      caption: 'Guided tour of Ram Jhula, Swargashram & Parmarth Niketan Aarti',
    },
    reviews: [
      {
        id: 'rev-rj-1',
        author: 'Shreya Banerjee',
        city: 'Kolkata',
        rating: 5,
        dateLabel: '1 week ago',
        title: 'Parmarth Niketan Aarti feels much more intimate and calm',
        comment:
          'Walking through Swargashram toward Parmarth Niketan right before dusk and sitting beside the Ganga while young scholars sing bhajans was genuinely soulful.',
        verifiedActivity: 'Parmarth Niketan & Ram Jhula',
        helpfulCount: 45,
      },
    ],
    timeSlots: [
      { id: 'slot-700', timeLabel: '07:00 AM', spotsLeft: 12, totalSpots: 16 },
      { id: 'slot-1700', timeLabel: '05:00 PM', spotsLeft: 8, totalSpots: 16, badge: 'Sunset Aarti' },
    ],
  },
  {
    id: 'place-beatles-ashram',
    slug: 'beatles-ashram-rishikesh',
    kind: 'place',
    title: 'The Beatles Ashram (Chaurasi Kutia)',
    subtitle:
      'Historic 1968 forest meditation sanctuary inside Rajaji Tiger Reserve featuring 84 stone dome huts & psychedelic murals',
    categoryLabel: 'Best Place • Heritage & Art',
    locationLabel: 'Swargashram Forest Trail, Rishikesh',
    regionLabel: 'Uttarakhand',
    rating: 4.7,
    reviewCount: 3290,
    durationLabel: '1.5 hrs',
    difficulty: 'Beginner',
    priceInr: 250,
    addOns: [
      { id: 'audio-tour', title: '1968 White Album Story Audio Guide', priceInr: 150 },
    ],
    heroImage:
      'https://commons.wikimedia.org/wiki/Special:FilePath/Beatles_Ashram_At_Rishikesh.jpg?width=1280',
    fallbackImage: '/media/rishikesh/rafting-crew.png',
    galleryImages: [
      {
        url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Beatles_Ashram_At_Rishikesh.jpg?width=1280',
        caption: 'Chaurasi Kutia stone meditation domes in Rishikesh forest',
      },
      {
        url: 'https://commons.wikimedia.org/wiki/Special:FilePath/Beatles_ashram.jpg?width=1280',
        caption: 'Vibrant Beatles & mindfulness mural gallery walls',
      },
    ],
    highlights: [
      'Walk among the 84 pebble-clad meditation pods where The Beatles composed much of the White Album',
      'Explore the colorful Cathedral Hall murals celebrating music, peace & meditation',
      'Quiet jungle sanctuary shaded by sal trees overlooking the Ganga ridge',
    ],
    safetyNotes: [
      'Forest entry ticket required at gate; closes around 4:30–5:00 PM before dusk',
      'Carry drinking water and mosquito repellent for the forested courtyard walk',
    ],
    weatherBadge: {
      tempC: 22,
      condition: 'Shaded Forest Breeze',
      wind: '4 km/h W',
      etaLabel: '15 mins walk south of Ram Jhula',
    },
    coordinates: {
      lat: 30.1142,
      lng: 78.3152,
      zoom3d: 16.5,
      zoomTopDown: 17.2,
      bearing3d: 18,
    },
    parkingCoordinates: {
      lat: 30.1156,
      lng: 78.3136,
      label: 'Chaurasi Kutia Forest Gate',
    },
    boundaryPolygon: [
      [78.3135, 30.1157],
      [78.3171, 30.1158],
      [78.3173, 30.1128],
      [78.3137, 30.1127],
      [78.3135, 30.1157],
    ],
    model3d: {
      glbUrl:
        'https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/FlightHelmet/glTF-Binary/FlightHelmet.glb',
      fallbackVariant: 'ashram',
      title: 'Chaurasi Kutia Stone Meditation Domes',
      description:
        'Iconic rounded Ganga-cobble meditation pods and arched mural hall set inside peaceful sal forest.',
      hotspots: [
        {
          id: 'ba-domes',
          label: '84 Stone Meditation Huts',
          spec: 'River-Cobble Acoustic Domes',
          detail: 'Double-level curved stone huts built for silent transcendental meditation.',
          position: [-0.45, 0.45, 0.3],
        },
        {
          id: 'ba-hall',
          label: 'Beatles Cathedral Mural Hall',
          spec: '1968 Heritage Art Gallery',
          detail: 'High-ceiling lecture hall covered in vibrant hand-painted portraits and tributes.',
          position: [0.55, 0.75, -0.2],
        },
        {
          id: 'ba-forest',
          label: 'Rajaji Forest Sanctuary',
          spec: 'Lush Sal Canopy',
          detail: 'Quiet woodland paths teeming with peacocks, hornbills, and morning shade.',
          position: [0, 0.25, -0.65],
        },
      ],
    },
    panorama360: {
      url: 'https://commons.wikimedia.org/wiki/Special:FilePath/San_Diego_Panorama_DSC_1902-DSC_1907.jpg?width=4096',
      fallbackUrl: 'https://photo-sphere-viewer-data.netlify.app/assets/sphere.jpg',
      fallbackTheme: 'canyon',
      caption: 'Chaurasi Kutia Forest Grounds — 360° Sanctuary Tour',
      defaultYaw: 0.2,
      defaultPitch: -0.02,
      quickLookAngles: [
        { label: 'Meditation Courtyard', yaw: 0.2, pitch: -0.02 },
        { label: 'Forest Canopy', yaw: 1.9, pitch: 0.14 },
        { label: 'Mural Wing', yaw: -1.6, pitch: 0.04 },
      ],
    },
    videoPreview: {
      youtubeId: 'J1rURDCT7CI',
      youtubeTitle: 'Rishikesh Top 10 Places — The Beatles Ashram',
      caption: 'Walkthrough of Chaurasi Kutia domes & Rishikesh Top 10 landmarks',
    },
    reviews: [
      {
        id: 'rev-ba-1',
        author: 'Marcus Vance',
        city: 'Melbourne',
        rating: 5,
        dateLabel: '5 days ago',
        title: 'Surreal forest silence & incredible mural artwork',
        comment:
          'Even if you only know a couple of Beatles songs, walking inside the stone meditation domes surrounded by jungle birdsong is deeply calming. Go before 11 AM for soft light inside the mural hall.',
        verifiedActivity: 'Chaurasi Kutia Entry Pass',
        helpfulCount: 39,
      },
    ],
    timeSlots: [
      { id: 'slot-900', timeLabel: '09:00 AM', spotsLeft: 14, totalSpots: 20, badge: 'Morning Shade' },
      { id: 'slot-1130', timeLabel: '11:30 AM', spotsLeft: 11, totalSpots: 20 },
      { id: 'slot-1500', timeLabel: '03:00 PM', spotsLeft: 9, totalSpots: 20 },
    ],
  },
];

export function getActivityBySlug(slug: string): ActivityCatalogItem | undefined {
  return ACTIVITIES.find((item) => item.slug === slug);
}
