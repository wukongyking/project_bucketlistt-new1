import { Destination, NearbyCategory, NearbyPlaceItem } from '../types/explore';
import { makeDestinationPoster } from '../utils/posterSvg';

export const DESTINATIONS: Destination[] = [
  {
    id: 'dest-rishikesh',
    slug: 'rishikesh',
    name: 'Rishikesh',
    stateLabel: 'Uttarakhand',
    formattedAddress: 'Mohanchatti & Shivpuri, Rishikesh, Uttarakhand 249304',
    camera: { lat: 30.1292, lng: 78.3827, altitude: 420, range: 1500, tilt: 62, heading: 315 },
    shortDescription:
      'India’s adventure capital where Himalayan rapids meet canyon-edge bungee platforms over the Ganga valley.',
    bestSeason: 'Sept – Nov, Feb – May',
    difficultySummary: 'Beginner to Extreme',
    safetyInfo: [
      'Certified jump masters & international-grade bungee cords checked daily',
      'Mandatory life jackets, helmets & safety kayak escorts on all Grade III–IV rapids',
      'Weight & health screening before high-adrenaline jumps',
    ],
    defaultRadiusMeters: 2000,
    heroAccent: '#f97316',
    activities: [
      {
        id: 'act-rish-bungee',
        title: '83m Giant Canyon Bungee Jump',
        category: 'bungee',
        priceInr: 3700,
        durationLabel: '2 hrs',
        difficulty: 'extreme',
        bookingSlug: 'rishikesh-bungee-83m',
        bookingUrl: 'https://bucketlistt.com/book/rishikesh-bungee-83m',
      },
      {
        id: 'act-rish-rafting',
        title: '16 km Shivpuri River Rafting',
        category: 'rafting',
        priceInr: 1299,
        durationLabel: '3 hrs',
        difficulty: 'moderate',
        bookingSlug: 'rishikesh-rafting-16km',
        bookingUrl: 'https://bucketlistt.com/book/rishikesh-rafting-16km',
      },
      {
        id: 'act-rish-camp',
        title: 'Riverside Beach Camping + Bonfire',
        category: 'camping',
        priceInr: 1699,
        durationLabel: '1 Night',
        difficulty: 'beginner',
        bookingSlug: 'rishikesh-riverside-camping',
        bookingUrl: 'https://bucketlistt.com/book/rishikesh-riverside-camping',
      },
    ],
    photos: [
      {
        id: 'ph-rish-1',
        url: '/media/rishikesh/morning-rafting.jpg',
        alt: 'Golden morning rafting on the Ganga with Lakshman Jhula behind',
        caption: 'Golden morning rapids & Lakshman Jhula valley view',
      },
      {
        id: 'ph-rish-2',
        url: '/media/rishikesh/rafting-rapids.png',
        alt: 'White water rafting through turquoise Ganga rapids',
        caption: 'Shivpuri Grade III–IV white-water rapids',
      },
      {
        id: 'ph-rish-3',
        url: '/media/rishikesh/rafting-crew.png',
        alt: 'Rafting crew paddling through lush green Rishikesh canyon',
        caption: 'Group rafting dispatch along forested Himalayan banks',
      },
      {
        id: 'ph-rish-4',
        url: '/media/rishikesh/lakshman-jhula.png',
        alt: 'Lakshman Jhula suspension bridge and riverside ghats in Rishikesh',
        caption: 'Lakshman Jhula & Trayambakeshwar riverside stretch',
      },
      {
        id: 'ph-rish-5',
        url: '/media/rishikesh/ganga-bend.png',
        alt: 'Emerald-turquoise Ganga river bend through rocky canyon',
        caption: 'Turquoise Ganga gorge & boulder banks',
      },
    ],
    povVideos: [
      {
        id: 'pov-rish-top10',
        activityTitle: 'Top 10 Places in Rishikesh',
        provider: 'youtube',
        videoIdOrUrl: 'J1rURDCT7CI',
        title: 'Rishikesh Top 10 Places Tour — Jhula, Ghats, Waterfall & Rafting',
        creatorName: 'Rishikesh Travel Guide',
        creatorHandle: '@rishikeshtours',
        originalPostUrl: 'https://www.youtube.com/watch?v=J1rURDCT7CI',
        durationLabel: 'YouTube Tour',
        isApproved: true,
      },
      {
        id: 'pov-rish-1',
        activityTitle: 'Rishikesh Adventure POV',
        provider: 'youtube',
        videoIdOrUrl: 'Y756Qzxpq1U',
        title: 'Rishikesh Adventure & Ganga Rapids Video',
        creatorName: 'Bucketlistt Trails',
        creatorHandle: '@bucketlistt',
        originalPostUrl: 'https://www.youtube.com/watch?v=Y756Qzxpq1U',
        durationLabel: 'YouTube POV',
        isApproved: true,
      },
      {
        id: 'pov-rish-2',
        activityTitle: 'Shivpuri Rafting',
        provider: 'instagram',
        videoIdOrUrl: 'https://www.instagram.com/',
        title: 'Roller Coaster Rapid POV — Ganga Splash',
        creatorName: 'Rishikesh Rapids Club',
        creatorHandle: '@rishikeshrapids',
        originalPostUrl: 'https://www.instagram.com/',
        durationLabel: '0:34',
        isApproved: true,
      },
    ],
  },
  {
    id: 'dest-manali',
    slug: 'manali',
    name: 'Manali & Solang',
    stateLabel: 'Himachal Pradesh',
    formattedAddress: 'Solang Valley, Burwa, Manali, Himachal Pradesh 175131',
    camera: { lat: 32.3164, lng: 77.1573, altitude: 2560, range: 1800, tilt: 64, heading: 20 },
    shortDescription:
      'High-altitude Himalayan bowl offering tandem paragliding, winter skiing, ATV trails, and pine ridge treks.',
    bestSeason: 'Mar – Jun, Dec – Feb (Snow)',
    difficultySummary: 'Beginner to Challenging',
    safetyInfo: [
      'DGCA/HP Tourism registered tandem paragliding pilots only',
      'Wind-speed telemetry checked every 20 minutes at launch ridge',
      'Thermal layers & ankle-support boots recommended above 2,500m',
    ],
    defaultRadiusMeters: 2000,
    heroAccent: '#38bdf8',
    activities: [
      {
        id: 'act-man-para',
        title: 'Solang High-Fly Tandem Paragliding',
        category: 'paragliding',
        priceInr: 2800,
        durationLabel: '45 mins',
        difficulty: 'moderate',
        bookingSlug: 'manali-solang-paragliding',
        bookingUrl: 'https://bucketlistt.com/book/manali-solang-paragliding',
      },
      {
        id: 'act-man-trek',
        title: 'Bhrigu Lake Alpine Ridge Trek',
        category: 'trekking',
        priceInr: 4999,
        durationLabel: '3 Days',
        difficulty: 'challenging',
        bookingSlug: 'manali-bhrigu-lake-trek',
        bookingUrl: 'https://bucketlistt.com/book/manali-bhrigu-lake-trek',
      },
    ],
    photos: [
      {
        id: 'ph-man-1',
        url: makeDestinationPoster('Solang Valley', '2,560m Alpine Paragliding & Snow', '#38bdf8', 'peaks'),
        alt: 'Solang Valley mountain peaks',
        caption: 'Solang launch & landing bowl',
      },
    ],
    povVideos: [
      {
        id: 'pov-man-1',
        activityTitle: 'Tandem Paragliding',
        provider: 'youtube',
        videoIdOrUrl: 'ScMzIvxBSi4',
        title: 'Soaring Above Snow Ridges in Solang Valley',
        creatorName: 'Himachal Sky',
        creatorHandle: '@himachalsky',
        originalPostUrl: 'https://www.youtube.com/watch?v=ScMzIvxBSi4',
        durationLabel: '1:12',
        isApproved: true,
      },
    ],
  },
  {
    id: 'dest-goa',
    slug: 'goa',
    name: 'Goa (Grande Island & Baga)',
    stateLabel: 'Goa',
    formattedAddress: 'Baga-Calangute Coast & Grande Island, North Goa 403516',
    camera: { lat: 15.5553, lng: 73.7517, altitude: 20, range: 1600, tilt: 56, heading: 270 },
    shortDescription:
      'Arabian Sea coastline packed with parasailing, certified scuba diving around Grande Island, and sunset kayaking.',
    bestSeason: 'Oct – May',
    difficultySummary: 'Beginner Friendly',
    safetyInfo: [
      'PADI-certified dive instructors on all Grande Island scuba sessions',
      'Coast-guard compliant life vests on parasailing & jet-ski rides',
      'Sea-swell check performed prior to boat departure',
    ],
    defaultRadiusMeters: 2000,
    heroAccent: '#14b8a6',
    activities: [
      {
        id: 'act-goa-scuba',
        title: 'Grande Island Scuba + Boat Trip',
        category: 'water',
        priceInr: 2199,
        durationLabel: '5 hrs',
        difficulty: 'beginner',
        bookingSlug: 'goa-grande-island-scuba',
        bookingUrl: 'https://bucketlistt.com/book/goa-grande-island-scuba',
      },
      {
        id: 'act-goa-bungee',
        title: 'Mayem Lake 55m Bungee Jump',
        category: 'bungee',
        priceInr: 4100,
        durationLabel: '90 mins',
        difficulty: 'extreme',
        bookingSlug: 'goa-mayem-bungee',
        bookingUrl: 'https://bucketlistt.com/book/goa-mayem-bungee',
      },
    ],
    photos: [
      {
        id: 'ph-goa-1',
        url: makeDestinationPoster('Goa Coastline', 'Scuba, Parasailing & Lake Bungee', '#14b8a6', 'coast'),
        alt: 'Goa coastal adventure waters',
        caption: 'North Goa water sports launch bay',
      },
    ],
    povVideos: [
      {
        id: 'pov-goa-1',
        activityTitle: 'Grande Island Scuba',
        provider: 'instagram',
        videoIdOrUrl: 'https://www.instagram.com/',
        title: 'Clear Reef Dive POV at Grande Island',
        creatorName: 'Goa Fins',
        creatorHandle: '@goafins',
        originalPostUrl: 'https://www.instagram.com/',
        durationLabel: '0:41',
        isApproved: true,
      },
    ],
  },
  {
    id: 'dest-bir-billing',
    slug: 'bir-billing',
    name: 'Bir Billing',
    stateLabel: 'Himachal Pradesh',
    formattedAddress: 'Billing Take-off Site to Bir Landing Zone, Kangra, HP 176077',
    camera: { lat: 32.0442, lng: 76.7235, altitude: 2400, range: 2000, tilt: 65, heading: 210 },
    shortDescription:
      'World-renowned paragliding capital featuring a 2,400m take-off ridge with thermal flights over Kangra Valley.',
    bestSeason: 'Oct – Nov, Mar – Jun',
    difficultySummary: 'Beginner to Moderate',
    safetyInfo: [
      'Reserve parachutes & certified harnesses on every tandem glider',
      'Mandatory GoPro wrist/helmet tethers during flight',
    ],
    defaultRadiusMeters: 2000,
    heroAccent: '#eab308',
    activities: [
      {
        id: 'act-bir-para',
        title: 'Billing to Bir Classic Tandem Flight',
        category: 'paragliding',
        priceInr: 2500,
        durationLabel: '25–30 mins air',
        difficulty: 'moderate',
        bookingSlug: 'bir-billing-tandem-flight',
        bookingUrl: 'https://bucketlistt.com/book/bir-billing-tandem-flight',
      },
    ],
    photos: [
      {
        id: 'ph-bir-1',
        url: makeDestinationPoster('Bir Billing', '2,400m Paragliding Take-off Ridge', '#eab308', 'peaks'),
        alt: 'Bir Billing ridge',
      },
    ],
    povVideos: [],
  },
  {
    id: 'dest-leh',
    slug: 'leh-ladakh',
    name: 'Leh-Ladakh',
    stateLabel: 'Ladakh',
    formattedAddress: 'Sangam & Leh Valley, Ladakh 194101',
    camera: { lat: 34.1526, lng: 77.5771, altitude: 3500, range: 2400, tilt: 60, heading: 45 },
    shortDescription:
      'Trans-Himalayan high desert for Zanskar river rafting, multi-day pass treks, and stargazing camps.',
    bestSeason: 'Jun – Sept',
    difficultySummary: 'Moderate to Challenging',
    safetyInfo: [
      '48-hour acclimatization mandatory before strenuous treks or rafting',
      'Oxygen cylinders & pulse oximeters carried on all group expeditions',
    ],
    defaultRadiusMeters: 2500,
    heroAccent: '#6366f1',
    activities: [
      {
        id: 'act-leh-raft',
        title: 'Zanskar Confluence (Sangam) Rafting',
        category: 'rafting',
        priceInr: 2400,
        durationLabel: '3 hrs',
        difficulty: 'challenging',
        bookingSlug: 'ladakh-zanskar-rafting',
        bookingUrl: 'https://bucketlistt.com/book/ladakh-zanskar-rafting',
      },
    ],
    photos: [
      {
        id: 'ph-leh-1',
        url: makeDestinationPoster('Leh-Ladakh', '3,500m Zanskar Rapids & Passes', '#6366f1', 'peaks'),
        alt: 'Leh-Ladakh mountain valley',
      },
    ],
    povVideos: [],
  },
  {
    id: 'dest-lonavala',
    slug: 'lonavala',
    name: 'Lonavala & Della',
    stateLabel: 'Maharashtra',
    formattedAddress: 'Kunegaon & Rajmachi Trailhead, Lonavala, Maharashtra 410401',
    camera: { lat: 18.7557, lng: 73.4091, altitude: 625, range: 1500, tilt: 58, heading: 300 },
    shortDescription:
      'Sahyadri cliffside escapade near Mumbai & Pune with swoop swings, waterfall rappelling, and ridge camping.',
    bestSeason: 'Jun – Feb',
    difficultySummary: 'Beginner to Moderate',
    safetyInfo: [
      'Dual-carabiner belay systems on all Sahyadri rappelling routes',
      'Monsoon trail closures enforced during red weather alerts',
    ],
    defaultRadiusMeters: 2000,
    heroAccent: '#22c55e',
    activities: [
      {
        id: 'act-lon-bungee',
        title: 'Sahyadri Swoop & Bungee Thrill',
        category: 'bungee',
        priceInr: 2999,
        durationLabel: '1.5 hrs',
        difficulty: 'moderate',
        bookingSlug: 'lonavala-swoop-bungee',
        bookingUrl: 'https://bucketlistt.com/book/lonavala-swoop-bungee',
      },
      {
        id: 'act-lon-trek',
        title: 'Rajmachi Monsoon Night Trek',
        category: 'trekking',
        priceInr: 1199,
        durationLabel: '12 hrs',
        difficulty: 'moderate',
        bookingSlug: 'lonavala-rajmachi-trek',
        bookingUrl: 'https://bucketlistt.com/book/lonavala-rajmachi-trek',
      },
    ],
    photos: [
      {
        id: 'ph-lon-1',
        url: makeDestinationPoster('Lonavala Escarpment', 'Sahyadri Treks & Valley Swings', '#22c55e', 'peaks'),
        alt: 'Lonavala Sahyadri hills',
      },
    ],
    povVideos: [],
  },
  {
    id: 'dest-dandeli',
    slug: 'dandeli',
    name: 'Dandeli',
    stateLabel: 'Karnataka',
    formattedAddress: 'Kali River Adventure Zone, Dandeli, Karnataka 581325',
    camera: { lat: 15.2665, lng: 74.6173, altitude: 470, range: 1600, tilt: 55, heading: 140 },
    shortDescription:
      'Lush Western Ghats jungle hub on the Kali River offering white-water rafting, zip-lining, and forest camping.',
    bestSeason: 'Oct – May',
    difficultySummary: 'Beginner to Moderate',
    safetyInfo: [
      'Dam-release water levels verified daily prior to rafting dispatch',
      'Forest department certified camp zones',
    ],
    defaultRadiusMeters: 2000,
    heroAccent: '#10b981',
    activities: [
      {
        id: 'act-dan-raft',
        title: 'Kali River 9 km Rafting + Kayaking',
        category: 'rafting',
        priceInr: 1450,
        durationLabel: '3 hrs',
        difficulty: 'moderate',
        bookingSlug: 'dandeli-kali-rafting',
        bookingUrl: 'https://bucketlistt.com/book/dandeli-kali-rafting',
      },
    ],
    photos: [
      {
        id: 'ph-dan-1',
        url: makeDestinationPoster('Dandeli Jungle', 'Kali River Rapids & Canopy Camps', '#10b981', 'river'),
        alt: 'Dandeli river and jungle',
      },
    ],
    povVideos: [],
  },
  {
    id: 'dest-coorg',
    slug: 'coorg',
    name: 'Coorg (Tadiandamol)',
    stateLabel: 'Karnataka',
    formattedAddress: 'Kakkabe & Barapole River, Kodagu, Karnataka 571212',
    camera: { lat: 12.2165, lng: 75.6085, altitude: 1150, range: 1700, tilt: 58, heading: 230 },
    shortDescription:
      'Misty coffee-estate peaks with Barapole monsoon rafting and Tadiandamol summit trails.',
    bestSeason: 'Oct – Mar, Jul – Sept (Rafting)',
    difficultySummary: 'Moderate',
    safetyInfo: ['Leech socks & waterproof drybags supplied during monsoon treks'],
    defaultRadiusMeters: 2000,
    heroAccent: '#84cc16',
    activities: [
      {
        id: 'act-coorg-trek',
        title: 'Tadiandamol Peak Summit + Estate Camp',
        category: 'trekking',
        priceInr: 2299,
        durationLabel: '2 Days',
        difficulty: 'moderate',
        bookingSlug: 'coorg-tadiandamol-trek',
        bookingUrl: 'https://bucketlistt.com/book/coorg-tadiandamol-trek',
      },
    ],
    photos: [
      {
        id: 'ph-coorg-1',
        url: makeDestinationPoster('Coorg Highlands', 'Tadiandamol Peak & Barapole Rapids', '#84cc16', 'peaks'),
        alt: 'Coorg misty hills',
      },
    ],
    povVideos: [],
  },
  {
    id: 'dest-spiti',
    slug: 'spiti-valley',
    name: 'Spiti Valley (Kaza)',
    stateLabel: 'Himachal Pradesh',
    formattedAddress: 'Kaza & Key Monastery Ridge, Spiti, HP 172114',
    camera: { lat: 32.2276, lng: 78.0706, altitude: 3800, range: 2200, tilt: 64, heading: 35 },
    shortDescription:
      'Stark 3,800m cold-desert canyon for overland expeditions, alpine treks, and homestay camping.',
    bestSeason: 'May – Oct',
    difficultySummary: 'Challenging',
    safetyInfo: ['High-altitude medical kit & satellite SOS backup on expedition vans'],
    defaultRadiusMeters: 2500,
    heroAccent: '#a855f7',
    activities: [
      {
        id: 'act-spiti-camp',
        title: 'Chandratal & Kaza High-Altitude Camp',
        category: 'camping',
        priceInr: 3499,
        durationLabel: '2 Nights',
        difficulty: 'challenging',
        bookingSlug: 'spiti-chandratal-camp',
        bookingUrl: 'https://bucketlistt.com/book/spiti-chandratal-camp',
      },
    ],
    photos: [
      {
        id: 'ph-spiti-1',
        url: makeDestinationPoster('Spiti Valley', '3,800m High-Altitude Canyon', '#a855f7', 'peaks'),
        alt: 'Spiti valley canyon',
      },
    ],
    povVideos: [],
  },
  {
    id: 'dest-kasol',
    slug: 'kasol-kheerganga',
    name: 'Kasol & Kheerganga',
    stateLabel: 'Himachal Pradesh',
    formattedAddress: 'Barshaini Trailhead, Parvati Valley, HP 175105',
    camera: { lat: 32.01, lng: 77.315, altitude: 1650, range: 1600, tilt: 62, heading: 80 },
    shortDescription:
      'Parvati Valley pine trails leading to waterfall campsites and Kheerganga hot springs.',
    bestSeason: 'Mar – Jun, Sept – Nov',
    difficultySummary: 'Beginner to Moderate',
    safetyInfo: ['Certified mountain trek leaders & weather-rated dome tents'],
    defaultRadiusMeters: 2000,
    heroAccent: '#ec4899',
    activities: [
      {
        id: 'act-kasol-trek',
        title: 'Kheerganga Overnight Forest Trek',
        category: 'trekking',
        priceInr: 1499,
        durationLabel: '2 Days',
        difficulty: 'moderate',
        bookingSlug: 'kasol-kheerganga-trek',
        bookingUrl: 'https://bucketlistt.com/book/kasol-kheerganga-trek',
      },
    ],
    photos: [
      {
        id: 'ph-kasol-1',
        url: makeDestinationPoster('Parvati Valley', 'Kheerganga Trail & Pine Camps', '#ec4899', 'peaks'),
        alt: 'Kasol Parvati valley',
      },
    ],
    povVideos: [],
  },
  {
    id: 'dest-auli',
    slug: 'auli',
    name: 'Auli',
    stateLabel: 'Uttarakhand',
    formattedAddress: 'Auli Bugyal Slopes, Joshimath, Uttarakhand 246443',
    camera: { lat: 30.5284, lng: 79.5661, altitude: 2800, range: 1700, tilt: 64, heading: 120 },
    shortDescription:
      'Panoramic Nanda Devi snow slopes famous for beginner skiing courses and Kuari Pass winter treks.',
    bestSeason: 'Dec – Mar (Ski), Apr – Jun',
    difficultySummary: 'Beginner to Moderate',
    safetyInfo: ['GMVN-certified ski instructors & helmet/goggle gear included'],
    defaultRadiusMeters: 2000,
    heroAccent: '#06b6d4',
    activities: [
      {
        id: 'act-auli-ski',
        title: '3-Day Beginner Ski & Snowcraft Course',
        category: 'snow',
        priceInr: 6499,
        durationLabel: '3 Days',
        difficulty: 'moderate',
        bookingSlug: 'auli-ski-course',
        bookingUrl: 'https://bucketlistt.com/book/auli-ski-course',
      },
    ],
    photos: [
      {
        id: 'ph-auli-1',
        url: makeDestinationPoster('Auli Slopes', '2,800m Himalayan Skiing & Kuari Pass', '#06b6d4', 'peaks'),
        alt: 'Auli snow slopes',
      },
    ],
    povVideos: [],
  },
  {
    id: 'dest-gulmarg',
    slug: 'gulmarg',
    name: 'Gulmarg',
    stateLabel: 'Jammu & Kashmir',
    formattedAddress: 'Gulmarg Gondola Phase 1 & 2, Baramulla, J&K 193403',
    camera: { lat: 34.0484, lng: 74.3805, altitude: 2650, range: 1900, tilt: 63, heading: 250 },
    shortDescription:
      'World-class powder skiing and high-altitude gondola ridge access at 3,980m.',
    bestSeason: 'Dec – Mar',
    difficultySummary: 'Moderate to Extreme',
    safetyInfo: ['Avalanche beacon & transceiver mandatory for Phase 2 backcountry'],
    defaultRadiusMeters: 2000,
    heroAccent: '#3b82f6',
    activities: [
      {
        id: 'act-gul-ski',
        title: 'Gulmarg Powder Skiing + Gondola Pass',
        category: 'snow',
        priceInr: 7999,
        durationLabel: '1 Day',
        difficulty: 'challenging',
        bookingSlug: 'gulmarg-powder-ski',
        bookingUrl: 'https://bucketlistt.com/book/gulmarg-powder-ski',
      },
    ],
    photos: [
      {
        id: 'ph-gul-1',
        url: makeDestinationPoster('Gulmarg', 'Apharwat Ridge & Powder Skiing', '#3b82f6', 'peaks'),
        alt: 'Gulmarg ski ridge',
      },
    ],
    povVideos: [],
  },
  {
    id: 'dest-havelock',
    slug: 'andaman-havelock',
    name: 'Havelock (Swaraj Dweep)',
    stateLabel: 'Andaman & Nicobar',
    formattedAddress: 'Nemo Reef & Elephant Beach, Swaraj Dweep 744211',
    camera: { lat: 12.0126, lng: 92.9876, altitude: 10, range: 1500, tilt: 54, heading: 180 },
    shortDescription:
      'Crystal-clear coral reefs for shore scuba diving, sea kayaking through mangroves, and night bioluminescence tours.',
    bestSeason: 'Nov – May',
    difficultySummary: 'Beginner Friendly',
    safetyInfo: ['1:1 dive instructor ratio for first-time Discover Scuba divers'],
    defaultRadiusMeters: 2000,
    heroAccent: '#0ea5e9',
    activities: [
      {
        id: 'act-hav-scuba',
        title: 'Nemo Reef Boat Scuba Dive (HD Video)',
        category: 'water',
        priceInr: 3500,
        durationLabel: '2.5 hrs',
        difficulty: 'beginner',
        bookingSlug: 'havelock-nemo-scuba',
        bookingUrl: 'https://bucketlistt.com/book/havelock-nemo-scuba',
      },
    ],
    photos: [
      {
        id: 'ph-hav-1',
        url: makeDestinationPoster('Swaraj Dweep', 'Nemo Reef Scuba & Bioluminescence', '#0ea5e9', 'coast'),
        alt: 'Havelock island reef',
      },
    ],
    povVideos: [],
  },
  {
    id: 'dest-meghalaya',
    slug: 'meghalaya-dawki',
    name: 'Meghalaya (Dawki & Sohra)',
    stateLabel: 'Meghalaya',
    formattedAddress: 'Umngot River, Dawki & Cherrapunji, Meghalaya 793109',
    camera: { lat: 25.2036, lng: 92.0226, altitude: 80, range: 1500, tilt: 58, heading: 10 },
    shortDescription:
      'Emerald-clear Umngot river kayaking, canyon ziplining, and living root bridge caving treks.',
    bestSeason: 'Oct – Apr',
    difficultySummary: 'Beginner to Moderate',
    safetyInfo: ['Certified caving helmets & headlamps provided on Mawmluh trails'],
    defaultRadiusMeters: 2000,
    heroAccent: '#2dd4bf',
    activities: [
      {
        id: 'act-meg-kayak',
        title: 'Dawki Glass-River Kayaking + Cliff Jump',
        category: 'water',
        priceInr: 1599,
        durationLabel: '2 hrs',
        difficulty: 'beginner',
        bookingSlug: 'meghalaya-dawki-kayaking',
        bookingUrl: 'https://bucketlistt.com/book/meghalaya-dawki-kayaking',
      },
    ],
    photos: [
      {
        id: 'ph-meg-1',
        url: makeDestinationPoster('Dawki & Sohra', 'Umngot Emerald Kayaking & Caving', '#2dd4bf', 'river'),
        alt: 'Dawki clear river',
      },
    ],
    povVideos: [],
  },
];

/**
 * Local preview places used when running offline / without a Google Maps API key.
 * Generates realistic places relative to the chosen center so every filter works locally.
 */
export function getLocalPreviewNearbyPlaces(
  center: { lat: number; lng: number },
  category: NearbyCategory,
  radiusMeters: number
): NearbyPlaceItem[] {
  const templates: Record<
    NearbyCategory,
    Array<{
      name: string;
      rating: number;
      reviews: number;
      price: NearbyPlaceItem['priceLevel'];
      open: boolean;
      dLat: number;
      dLng: number;
      dist: number;
    }>
  > = {
    restaurant: [
      { name: 'Basecamp Cafe & Grill', rating: 4.6, reviews: 420, price: 'MODERATE', open: true, dLat: 0.004, dLng: 0.003, dist: 520 },
      { name: 'Trailhead Chai & Momos', rating: 4.4, reviews: 185, price: 'INEXPENSIVE', open: true, dLat: -0.005, dLng: 0.004, dist: 780 },
      { name: 'Riverstone Kitchen', rating: 4.7, reviews: 610, price: 'EXPENSIVE', open: false, dLat: 0.008, dLng: -0.006, dist: 1240 },
    ],
    lodging: [
      { name: 'Nomad Bunkers Adventure Hostel', rating: 4.7, reviews: 890, price: 'INEXPENSIVE', open: true, dLat: -0.003, dLng: -0.004, dist: 460 },
      { name: 'Pineview Riverside Lodge', rating: 4.5, reviews: 310, price: 'MODERATE', open: true, dLat: 0.006, dLng: 0.005, dist: 940 },
      { name: 'Summit Boutique Homestay', rating: 4.8, reviews: 142, price: 'MODERATE', open: true, dLat: -0.009, dLng: 0.007, dist: 1480 },
    ],
    atm: [
      { name: 'SBI / HDFC Multi-Bank ATM', rating: 4.0, reviews: 28, price: undefined, open: true, dLat: 0.002, dLng: -0.002, dist: 310 },
      { name: 'Main Market 24x7 Cash Point', rating: 3.9, reviews: 19, price: undefined, open: true, dLat: -0.007, dLng: -0.003, dist: 990 },
    ],
    hospital: [
      { name: 'Valley Trauma & First Aid Clinic', rating: 4.3, reviews: 76, price: undefined, open: true, dLat: 0.005, dLng: -0.005, dist: 850 },
      { name: 'District Community Health Center', rating: 4.1, reviews: 112, price: undefined, open: true, dLat: -0.011, dLng: 0.008, dist: 1680 },
    ],
    gas_station: [
      { name: 'IndianOil Highway Fuel Station', rating: 4.2, reviews: 134, price: undefined, open: true, dLat: 0.007, dLng: 0.009, dist: 1320 },
      { name: 'HP Adventure Route Pump', rating: 4.1, reviews: 88, price: undefined, open: true, dLat: -0.012, dLng: -0.004, dist: 1750 },
    ],
  };

  return templates[category]
    .filter((item) => item.dist <= radiusMeters)
    .map((item, idx) => ({
      placeId: `local-${category}-${idx}`,
      category,
      name: item.name,
      rating: item.rating,
      userRatingCount: item.reviews,
      priceLevel: item.price,
      isOpenNow: item.open,
      distanceMeters: item.dist,
      location: { lat: center.lat + item.dLat, lng: center.lng + item.dLng },
      formattedAddress: `Within ${radiusMeters / 1000} km exploration zone`,
      googleMapsUri: `https://www.google.com/maps/search/?api=1&query=${center.lat + item.dLat},${center.lng + item.dLng}`,
      source: 'local_preview',
    }));
}
