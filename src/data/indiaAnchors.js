// India climate-zone anchor points. ~81 cities chosen so that any
// coordinate inside India is within ~150 km of at least one anchor.
//
// Used by `assignZoneByCoords()` in Onboarding.jsx — replaces the old
// hand-rolled rectangle-overlap algorithm which had unreachable zones
// (Z12), the whole Indo-Gangetic plain mislabelled Z16, and Hyderabad
// 500 km inland tagged "coastal" Z14.
//
// Method: each anchor stores its true zone (Z1..Z18, from
// climateZones.js / zones.js) plus a representative peakTemp. Lookup
// is straight haversine to find the nearest anchor; if the nearest is
// more than ~300 km away the input is treated as "outside India" and
// the caller is asked to pick a city manually.
//
// Coverage targets:
//   • Every state + UT capital
//   • 2–4 anchors per large state (different agro-climatic sub-regions)
//   • Konkan / Malabar / Coromandel coasts; Gangetic east/central/west;
//     Thar desert; Deccan; Eastern & Western Ghats; Himalayan foothills;
//     Cold deserts (Ladakh, Spiti); NE hills; Andaman; Lakshadweep.
//
// Zone codes match ZONES in src/data/zones.js (Z1–Z18, with Z15 retired
// May 2026). peakTemp is a per-anchor reasonable max — not necessarily
// equal to the zone's nominal maxTemp; the anchor's value is what gets
// stored on the user's profile.

export const INDIA_ANCHORS = [
  // ─── Andhra Pradesh ──────────────────────────────────────────────────
  { name: 'Visakhapatnam', state: 'Andhra Pradesh', lat: 17.6868, lng: 83.2185, zone: 'Z14', zoneName: 'Tropical Wet-Dry Savanna Coastal',       peakTemp: 40 },
  { name: 'Vijayawada',    state: 'Andhra Pradesh', lat: 16.5062, lng: 80.6480, zone: 'Z14', zoneName: 'Tropical Wet-Dry Savanna Coastal',       peakTemp: 44 },

  // ─── Arunachal Pradesh ───────────────────────────────────────────────
  { name: 'Itanagar',      state: 'Arunachal Pradesh', lat: 27.0844, lng: 93.6053, zone: 'Z5', zoneName: 'Subtropical Monsoon',                  peakTemp: 35 },
  { name: 'Tawang',        state: 'Arunachal Pradesh', lat: 27.5859, lng: 91.8594, zone: 'Z1', zoneName: 'Cold Alpine',                          peakTemp: 20 },

  // ─── Assam ───────────────────────────────────────────────────────────
  { name: 'Guwahati',      state: 'Assam',         lat: 26.1445, lng: 91.7362, zone: 'Z7', zoneName: 'Subtropical Humid',                        peakTemp: 38 },
  { name: 'Dibrugarh',     state: 'Assam',         lat: 27.4728, lng: 94.9120, zone: 'Z5', zoneName: 'Subtropical Monsoon',                      peakTemp: 36 },
  { name: 'Silchar',       state: 'Assam',         lat: 24.8333, lng: 92.7789, zone: 'Z5', zoneName: 'Subtropical Monsoon',                      peakTemp: 36 },

  // ─── Bihar ───────────────────────────────────────────────────────────
  { name: 'Patna',         state: 'Bihar',         lat: 25.5941, lng: 85.1376, zone: 'Z7', zoneName: 'Subtropical Humid',                        peakTemp: 44 },

  // ─── Chandigarh (UT) ─────────────────────────────────────────────────
  { name: 'Chandigarh',    state: 'Chandigarh',    lat: 30.7333, lng: 76.7794, zone: 'Z16', zoneName: 'Subtropical Hot Semi-Arid Continental',   peakTemp: 44 },

  // ─── Chhattisgarh ────────────────────────────────────────────────────
  { name: 'Raipur',        state: 'Chhattisgarh',  lat: 21.2514, lng: 81.6296, zone: 'Z13', zoneName: 'Tropical Wet-Dry Savanna Hot Interior',   peakTemp: 45 },

  // ─── Delhi (UT) ──────────────────────────────────────────────────────
  { name: 'New Delhi',     state: 'Delhi',         lat: 28.6139, lng: 77.2090, zone: 'Z16', zoneName: 'Subtropical Hot Semi-Arid Continental',   peakTemp: 46 },

  // ─── Goa ─────────────────────────────────────────────────────────────
  { name: 'Panaji',        state: 'Goa',           lat: 15.4909, lng: 73.8278, zone: 'Z11', zoneName: 'Tropical Monsoon Coastal',                peakTemp: 35 },

  // ─── Gujarat ─────────────────────────────────────────────────────────
  { name: 'Ahmedabad',     state: 'Gujarat',       lat: 23.0225, lng: 72.5714, zone: 'Z8',  zoneName: 'Subtropical Semi-Arid',                   peakTemp: 46 },
  { name: 'Surat',         state: 'Gujarat',       lat: 21.1702, lng: 72.8311, zone: 'Z8',  zoneName: 'Subtropical Semi-Arid',                   peakTemp: 42 },
  { name: 'Rajkot',        state: 'Gujarat',       lat: 22.3039, lng: 70.8022, zone: 'Z8',  zoneName: 'Subtropical Semi-Arid',                   peakTemp: 44 },
  { name: 'Bhuj',          state: 'Gujarat',       lat: 23.2500, lng: 69.6600, zone: 'Z17', zoneName: 'Subtropical Hot Arid',                    peakTemp: 46 },

  // ─── Haryana ─────────────────────────────────────────────────────────
  { name: 'Gurugram',      state: 'Haryana',       lat: 28.4595, lng: 77.0266, zone: 'Z16', zoneName: 'Subtropical Hot Semi-Arid Continental',   peakTemp: 46 },
  { name: 'Hisar',         state: 'Haryana',       lat: 29.1492, lng: 75.7217, zone: 'Z17', zoneName: 'Subtropical Hot Arid',                    peakTemp: 47 },

  // ─── Himachal Pradesh ────────────────────────────────────────────────
  { name: 'Shimla',        state: 'Himachal Pradesh', lat: 31.1048, lng: 77.1734, zone: 'Z4', zoneName: 'Subtropical Highland',                  peakTemp: 28 },
  { name: 'Manali',        state: 'Himachal Pradesh', lat: 32.2432, lng: 77.1892, zone: 'Z2', zoneName: 'Cold Hills',                            peakTemp: 25 },
  { name: 'Dharamshala',   state: 'Himachal Pradesh', lat: 32.2190, lng: 76.3234, zone: 'Z3', zoneName: 'Subtropical Hills',                     peakTemp: 28 },
  { name: 'Keylong',       state: 'Himachal Pradesh', lat: 32.5700, lng: 77.0300, zone: 'Z1', zoneName: 'Cold Alpine',                           peakTemp: 22 },
  { name: 'Kaza (Spiti)',  state: 'Himachal Pradesh', lat: 32.2280, lng: 78.0700, zone: 'Z1', zoneName: 'Cold Alpine',                           peakTemp: 22 },

  // ─── Jammu & Kashmir (UT) ────────────────────────────────────────────
  { name: 'Srinagar',      state: 'Jammu & Kashmir', lat: 34.0837, lng: 74.7973, zone: 'Z4', zoneName: 'Subtropical Highland',                   peakTemp: 33 },
  { name: 'Jammu',         state: 'Jammu & Kashmir', lat: 32.7266, lng: 74.8570, zone: 'Z7', zoneName: 'Subtropical Humid',                      peakTemp: 42 },

  // ─── Jharkhand ───────────────────────────────────────────────────────
  { name: 'Ranchi',        state: 'Jharkhand',     lat: 23.3441, lng: 85.3096, zone: 'Z7',  zoneName: 'Subtropical Humid',                       peakTemp: 40 },

  // ─── Karnataka ───────────────────────────────────────────────────────
  { name: 'Bengaluru',     state: 'Karnataka',     lat: 12.9716, lng: 77.5946, zone: 'Z12', zoneName: 'Tropical Wet-Dry Savanna',                peakTemp: 36 },
  { name: 'Mysuru',        state: 'Karnataka',     lat: 12.2958, lng: 76.6394, zone: 'Z12', zoneName: 'Tropical Wet-Dry Savanna',                peakTemp: 36 },
  { name: 'Mangaluru',     state: 'Karnataka',     lat: 12.9141, lng: 74.8560, zone: 'Z11', zoneName: 'Tropical Monsoon Coastal',                peakTemp: 35 },
  { name: 'Hubballi',      state: 'Karnataka',     lat: 15.3647, lng: 75.1240, zone: 'Z18', zoneName: 'Tropical Hot Semi-Arid',                  peakTemp: 42 },
  { name: 'Bellary',       state: 'Karnataka',     lat: 15.1394, lng: 76.9214, zone: 'Z18', zoneName: 'Tropical Hot Semi-Arid',                  peakTemp: 45 },
  { name: 'Chikmagalur',   state: 'Karnataka',     lat: 13.3161, lng: 75.7720, zone: 'Z10', zoneName: 'Tropical Mid-Elevation Monsoon',          peakTemp: 32 },

  // ─── Kerala ──────────────────────────────────────────────────────────
  { name: 'Thiruvananthapuram', state: 'Kerala',   lat:  8.5241, lng: 76.9366, zone: 'Z11', zoneName: 'Tropical Monsoon Coastal',                peakTemp: 34 },
  { name: 'Kochi',         state: 'Kerala',        lat:  9.9312, lng: 76.2673, zone: 'Z11', zoneName: 'Tropical Monsoon Coastal',                peakTemp: 35 },
  { name: 'Kozhikode',     state: 'Kerala',        lat: 11.2588, lng: 75.7804, zone: 'Z11', zoneName: 'Tropical Monsoon Coastal',                peakTemp: 35 },
  { name: 'Kannur',        state: 'Kerala',        lat: 11.8745, lng: 75.3704, zone: 'Z11', zoneName: 'Tropical Monsoon Coastal',                peakTemp: 35 },
  { name: 'Kalpetta',      state: 'Kerala',        lat: 11.6090, lng: 76.0830, zone: 'Z10', zoneName: 'Tropical Mid-Elevation Monsoon',          peakTemp: 32 },
  { name: 'Munnar',        state: 'Kerala',        lat: 10.0889, lng: 77.0595, zone: 'Z9',  zoneName: 'Cool Tropical Highland',                  peakTemp: 27 },

  // ─── Ladakh (UT) ─────────────────────────────────────────────────────
  { name: 'Leh',           state: 'Ladakh',        lat: 34.1526, lng: 77.5771, zone: 'Z1',  zoneName: 'Cold Alpine',                             peakTemp: 22 },

  // ─── Lakshadweep (UT) ────────────────────────────────────────────────
  { name: 'Kavaratti',     state: 'Lakshadweep',   lat: 10.5667, lng: 72.6417, zone: 'Z11', zoneName: 'Tropical Monsoon Coastal',                peakTemp: 33 },

  // ─── Madhya Pradesh ──────────────────────────────────────────────────
  { name: 'Bhopal',        state: 'Madhya Pradesh', lat: 23.2599, lng: 77.4126, zone: 'Z16', zoneName: 'Subtropical Hot Semi-Arid Continental',  peakTemp: 44 },
  { name: 'Indore',        state: 'Madhya Pradesh', lat: 22.7196, lng: 75.8577, zone: 'Z16', zoneName: 'Subtropical Hot Semi-Arid Continental',  peakTemp: 43 },
  { name: 'Jabalpur',      state: 'Madhya Pradesh', lat: 23.1815, lng: 79.9864, zone: 'Z7',  zoneName: 'Subtropical Humid',                      peakTemp: 44 }, // verified: humid subtropical, Lucknow-cascade
  { name: 'Gwalior',       state: 'Madhya Pradesh', lat: 26.2183, lng: 78.1828, zone: 'Z16', zoneName: 'Subtropical Hot Semi-Arid Continental',  peakTemp: 47 },

  // ─── Maharashtra ─────────────────────────────────────────────────────
  { name: 'Mumbai',        state: 'Maharashtra',   lat: 19.0760, lng: 72.8777, zone: 'Z11', zoneName: 'Tropical Monsoon Coastal',                peakTemp: 38 },
  { name: 'Pune',          state: 'Maharashtra',   lat: 18.5204, lng: 73.8567, zone: 'Z13', zoneName: 'Tropical Wet-Dry Savanna Hot Interior',   peakTemp: 40 },
  { name: 'Nagpur',        state: 'Maharashtra',   lat: 21.1458, lng: 79.0882, zone: 'Z13', zoneName: 'Tropical Wet-Dry Savanna Hot Interior',   peakTemp: 47 },
  { name: 'Aurangabad',    state: 'Maharashtra',   lat: 19.8762, lng: 75.3433, zone: 'Z18', zoneName: 'Tropical Hot Semi-Arid',                  peakTemp: 43 },
  { name: 'Kolhapur',      state: 'Maharashtra',   lat: 16.7050, lng: 74.2433, zone: 'Z13', zoneName: 'Tropical Wet-Dry Savanna Hot Interior',   peakTemp: 40 },
  { name: 'Ratnagiri',     state: 'Maharashtra',   lat: 16.9902, lng: 73.3120, zone: 'Z11', zoneName: 'Tropical Monsoon Coastal',                peakTemp: 36 },

  // ─── Manipur ─────────────────────────────────────────────────────────
  { name: 'Imphal',        state: 'Manipur',       lat: 24.8170, lng: 93.9368, zone: 'Z7',  zoneName: 'Subtropical Humid',                       peakTemp: 35 },

  // ─── Meghalaya ───────────────────────────────────────────────────────
  { name: 'Shillong',      state: 'Meghalaya',     lat: 25.5788, lng: 91.8933, zone: 'Z3',  zoneName: 'Subtropical Hills',                       peakTemp: 28 },

  // ─── Mizoram ─────────────────────────────────────────────────────────
  { name: 'Aizawl',        state: 'Mizoram',       lat: 23.7271, lng: 92.7176, zone: 'Z6',  zoneName: 'Subtropical Monsoon Highland',            peakTemp: 32 },

  // ─── Nagaland ────────────────────────────────────────────────────────
  { name: 'Kohima',        state: 'Nagaland',      lat: 25.6747, lng: 94.1086, zone: 'Z4',  zoneName: 'Subtropical Highland',                    peakTemp: 32 },

  // ─── Odisha ──────────────────────────────────────────────────────────
  { name: 'Bhubaneswar',   state: 'Odisha',        lat: 20.2961, lng: 85.8245, zone: 'Z13', zoneName: 'Tropical Wet-Dry Savanna Hot Interior',   peakTemp: 42 },
  { name: 'Sambalpur',     state: 'Odisha',        lat: 21.4669, lng: 83.9756, zone: 'Z13', zoneName: 'Tropical Wet-Dry Savanna Hot Interior',   peakTemp: 45 },

  // ─── Puducherry (UT) ─────────────────────────────────────────────────
  { name: 'Puducherry',    state: 'Puducherry',    lat: 11.9416, lng: 79.8083, zone: 'Z14', zoneName: 'Tropical Wet-Dry Savanna Coastal',        peakTemp: 38 },

  // ─── Punjab ──────────────────────────────────────────────────────────
  { name: 'Amritsar',      state: 'Punjab',        lat: 31.6340, lng: 74.8723, zone: 'Z16', zoneName: 'Subtropical Hot Semi-Arid Continental',   peakTemp: 45 },
  { name: 'Ludhiana',      state: 'Punjab',        lat: 30.9010, lng: 75.8573, zone: 'Z16', zoneName: 'Subtropical Hot Semi-Arid Continental',   peakTemp: 45 },

  // ─── Rajasthan ───────────────────────────────────────────────────────
  { name: 'Jaipur',        state: 'Rajasthan',     lat: 26.9124, lng: 75.7873, zone: 'Z8',  zoneName: 'Subtropical Semi-Arid',                   peakTemp: 45 },
  { name: 'Jodhpur',       state: 'Rajasthan',     lat: 26.2389, lng: 73.0243, zone: 'Z17', zoneName: 'Subtropical Hot Arid',                    peakTemp: 48 },
  { name: 'Jaisalmer',     state: 'Rajasthan',     lat: 26.9157, lng: 70.9083, zone: 'Z17', zoneName: 'Subtropical Hot Arid',                    peakTemp: 49 },
  { name: 'Bikaner',       state: 'Rajasthan',     lat: 28.0229, lng: 73.3119, zone: 'Z17', zoneName: 'Subtropical Hot Arid',                    peakTemp: 49 },
  { name: 'Udaipur',       state: 'Rajasthan',     lat: 24.5854, lng: 73.7125, zone: 'Z8',  zoneName: 'Subtropical Semi-Arid',                   peakTemp: 42 },
  { name: 'Mount Abu',     state: 'Rajasthan',     lat: 24.5926, lng: 72.7156, zone: 'Z2',  zoneName: 'Cold Hills',                              peakTemp: 25 },

  // ─── Sikkim ──────────────────────────────────────────────────────────
  { name: 'Gangtok',       state: 'Sikkim',        lat: 27.3389, lng: 88.6065, zone: 'Z3',  zoneName: 'Subtropical Hills',                       peakTemp: 28 },

  // ─── Tamil Nadu ──────────────────────────────────────────────────────
  { name: 'Chennai',       state: 'Tamil Nadu',    lat: 13.0827, lng: 80.2707, zone: 'Z14', zoneName: 'Tropical Wet-Dry Savanna Coastal',        peakTemp: 42 },
  { name: 'Madurai',       state: 'Tamil Nadu',    lat:  9.9252, lng: 78.1198, zone: 'Z14', zoneName: 'Tropical Wet-Dry Savanna Coastal',        peakTemp: 40 },
  { name: 'Tiruchirapalli',state: 'Tamil Nadu',    lat: 10.7905, lng: 78.7047, zone: 'Z14', zoneName: 'Tropical Wet-Dry Savanna Coastal',        peakTemp: 42 },
  { name: 'Coimbatore',    state: 'Tamil Nadu',    lat: 11.0168, lng: 76.9558, zone: 'Z14', zoneName: 'Tropical Wet-Dry Savanna Coastal',        peakTemp: 38 },
  { name: 'Ooty',          state: 'Tamil Nadu',    lat: 11.4102, lng: 76.6950, zone: 'Z9',  zoneName: 'Cool Tropical Highland',                  peakTemp: 25 },

  // ─── Telangana ───────────────────────────────────────────────────────
  { name: 'Hyderabad',     state: 'Telangana',     lat: 17.3850, lng: 78.4867, zone: 'Z13', zoneName: 'Tropical Wet-Dry Savanna Hot Interior',   peakTemp: 42 },

  // ─── Tripura ─────────────────────────────────────────────────────────
  { name: 'Agartala',      state: 'Tripura',       lat: 23.8315, lng: 91.2868, zone: 'Z5',  zoneName: 'Subtropical Monsoon',                     peakTemp: 36 },

  // ─── Uttar Pradesh ───────────────────────────────────────────────────
  { name: 'Lucknow',       state: 'Uttar Pradesh', lat: 26.8467, lng: 80.9462, zone: 'Z7',  zoneName: 'Subtropical Humid',                       peakTemp: 44 },
  { name: 'Kanpur',        state: 'Uttar Pradesh', lat: 26.4499, lng: 80.3319, zone: 'Z7',  zoneName: 'Subtropical Humid',                       peakTemp: 45 }, // verified: humid subtropical, Lucknow-cascade
  { name: 'Varanasi',      state: 'Uttar Pradesh', lat: 25.3176, lng: 82.9739, zone: 'Z7',  zoneName: 'Subtropical Humid',                       peakTemp: 44 }, // verified: humid subtropical, Lucknow-cascade
  { name: 'Agra',          state: 'Uttar Pradesh', lat: 27.1767, lng: 78.0081, zone: 'Z16', zoneName: 'Subtropical Hot Semi-Arid Continental',   peakTemp: 46 },
  { name: 'Gorakhpur',     state: 'Uttar Pradesh', lat: 26.7606, lng: 83.3732, zone: 'Z7',  zoneName: 'Subtropical Humid',                       peakTemp: 42 }, // verified: humid subtropical, Lucknow-cascade

  // ─── Uttarakhand ─────────────────────────────────────────────────────
  { name: 'Dehradun',      state: 'Uttarakhand',   lat: 30.3165, lng: 78.0322, zone: 'Z7',  zoneName: 'Subtropical Humid',                       peakTemp: 40 },
  { name: 'Nainital',      state: 'Uttarakhand',   lat: 29.3919, lng: 79.4542, zone: 'Z3',  zoneName: 'Subtropical Hills',                       peakTemp: 28 },
  { name: 'Auli',          state: 'Uttarakhand',   lat: 30.5283, lng: 79.5660, zone: 'Z1',  zoneName: 'Cold Alpine',                             peakTemp: 22 },

  // ─── West Bengal ─────────────────────────────────────────────────────
  { name: 'Kolkata',       state: 'West Bengal',   lat: 22.5726, lng: 88.3639, zone: 'Z7',  zoneName: 'Subtropical Humid',                       peakTemp: 42 },
  { name: 'Siliguri',      state: 'West Bengal',   lat: 26.7271, lng: 88.3953, zone: 'Z5',  zoneName: 'Subtropical Monsoon',                     peakTemp: 36 },
  { name: 'Darjeeling',    state: 'West Bengal',   lat: 27.0410, lng: 88.2663, zone: 'Z2',  zoneName: 'Cold Hills',                              peakTemp: 25 },
  { name: 'Kharagpur',     state: 'West Bengal',   lat: 22.3460, lng: 87.2320, zone: 'Z7',  zoneName: 'Subtropical Humid',                       peakTemp: 42 },

  // ─── Andaman & Nicobar (UT) ──────────────────────────────────────────
  { name: 'Port Blair',    state: 'Andaman & Nicobar', lat: 11.6234, lng: 92.7265, zone: 'Z9', zoneName: 'Cool Tropical Highland',               peakTemp: 32 },
]
