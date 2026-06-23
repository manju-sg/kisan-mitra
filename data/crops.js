export const soilTypes = [
  { label: 'Alluvial Soil', value: 'alluvial' },
  { label: 'Black Soil (Regur)', value: 'black' },
  { label: 'Red & Laterite Soil', value: 'red' },
  { label: 'Sandy / Desert Soil', value: 'sandy' },
  { label: 'Loamy Soil', value: 'loamy' },
  { label: 'Clay Soil', value: 'clay' },
];

export const seasons = [
  { label: 'Kharif (June–October)', value: 'kharif' },
  { label: 'Rabi (November–April)', value: 'rabi' },
  { label: 'Zaid (March–June)', value: 'zaid' },
];

export const rainfallLevels = [
  { label: 'Low (< 500 mm)', value: 'low' },
  { label: 'Medium (500–1000 mm)', value: 'medium' },
  { label: 'High (> 1000 mm)', value: 'high' },
];

export const states = [
  { label: 'Punjab', value: 'punjab' },
  { label: 'Haryana', value: 'haryana' },
  { label: 'Uttar Pradesh', value: 'up' },
  { label: 'Maharashtra', value: 'maharashtra' },
  { label: 'Karnataka', value: 'karnataka' },
  { label: 'Tamil Nadu', value: 'tamilnadu' },
  { label: 'Andhra Pradesh', value: 'andhra' },
  { label: 'Rajasthan', value: 'rajasthan' },
  { label: 'Gujarat', value: 'gujarat' },
  { label: 'West Bengal', value: 'westbengal' },
  { label: 'Madhya Pradesh', value: 'mp' },
  { label: 'Bihar', value: 'bihar' },
];

// Rule engine: soil + season + rainfall → recommended crops
export const cropRecommendationEngine = (soil, season, rainfall, state) => {
  const rules = [
    {
      conditions: { soil: ['alluvial', 'loamy'], season: ['kharif'], rainfall: ['medium', 'high'] },
      crops: [
        { name: 'Rice (Paddy)', emoji: '🌾', confidence: 94, yield: '4–6 tonnes/hectare', duration: '120–150 days', tips: 'Ensure standing water of 5–7cm. Use SRI method for better yield.' },
        { name: 'Maize', emoji: '🌽', confidence: 88, yield: '3–5 tonnes/hectare', duration: '80–110 days', tips: 'Apply nitrogen fertilizer in split doses. Avoid waterlogging.' },
        { name: 'Sugarcane', emoji: '🎋', confidence: 78, yield: '70–100 tonnes/hectare', duration: '12–18 months', tips: 'Needs good irrigation. Ratoon cropping is profitable.' },
      ],
    },
    {
      conditions: { soil: ['alluvial', 'loamy', 'clay'], season: ['rabi'], rainfall: ['low', 'medium'] },
      crops: [
        { name: 'Wheat', emoji: '🌿', confidence: 96, yield: '3–5.5 tonnes/hectare', duration: '120–130 days', tips: 'Sow in October–November. Ensure timely irrigation at critical stages.' },
        { name: 'Mustard', emoji: '🌼', confidence: 85, yield: '1.5–2 tonnes/hectare', duration: '90–110 days', tips: 'Apply boron micronutrient. Good for intercropping with wheat.' },
        { name: 'Chickpea (Chana)', emoji: '🫘', confidence: 80, yield: '1–2 tonnes/hectare', duration: '90–120 days', tips: 'Drought-tolerant. Minimal irrigation required. Good soil nitrogen fixer.' },
      ],
    },
    {
      conditions: { soil: ['black'], season: ['kharif'], rainfall: ['medium'] },
      crops: [
        { name: 'Cotton', emoji: '🌱', confidence: 92, yield: '2–3 tonnes/hectare', duration: '160–180 days', tips: 'Use Bt cotton varieties. Protect against bollworm with timely spraying.' },
        { name: 'Soybean', emoji: '🫘', confidence: 86, yield: '1.5–2.5 tonnes/hectare', duration: '90–110 days', tips: 'Inoculate seeds with Rhizobium. Avoid excess nitrogen.' },
        { name: 'Jowar (Sorghum)', emoji: '🌾', confidence: 82, yield: '2–4 tonnes/hectare', duration: '110–120 days', tips: 'Drought-resistant. Good for semi-arid regions.' },
      ],
    },
    {
      conditions: { soil: ['sandy', 'red'], season: ['kharif', 'rabi'], rainfall: ['low'] },
      crops: [
        { name: 'Bajra (Pearl Millet)', emoji: '🌾', confidence: 93, yield: '1.5–3 tonnes/hectare', duration: '80–90 days', tips: 'Very drought tolerant. Excellent for hot dry conditions.' },
        { name: 'Groundnut', emoji: '🥜', confidence: 84, yield: '1.5–2.5 tonnes/hectare', duration: '100–130 days', tips: 'Needs well-drained sandy loam. Apply gypsum for good pod filling.' },
        { name: 'Castor', emoji: '🌿', confidence: 75, yield: '1–2 tonnes/hectare', duration: '150–180 days', tips: 'Very drought hardy. Good commercial crop in semi-arid areas.' },
      ],
    },
    {
      conditions: { soil: ['red', 'loamy'], season: ['kharif'], rainfall: ['high'] },
      crops: [
        { name: 'Turmeric', emoji: '🟡', confidence: 90, yield: '15–25 tonnes/hectare', duration: '8–9 months', tips: 'Needs well-drained soil. Apply organic manure abundantly.' },
        { name: 'Ginger', emoji: '🫚', confidence: 85, yield: '15–20 tonnes/hectare', duration: '8–9 months', tips: 'Choose disease-free rhizomes. Provide shade in initial stages.' },
        { name: 'Black Pepper', emoji: '🌿', confidence: 78, yield: '2–3 kg/vine', duration: '3–4 years to bear', tips: 'Needs support structure. Regular training and pruning needed.' },
      ],
    },
  ];

  // Find best matching rule
  let bestMatch = null;
  let maxMatches = 0;
  for (const rule of rules) {
    const soilMatch = rule.conditions.soil.includes(soil) ? 1 : 0;
    const seasonMatch = rule.conditions.season.includes(season) ? 1 : 0;
    const rainfallMatch = rule.conditions.rainfall.includes(rainfall) ? 1 : 0;
    const total = soilMatch + seasonMatch + rainfallMatch;
    if (total > maxMatches) {
      maxMatches = total;
      bestMatch = rule;
    }
  }

  // Default fallback
  if (!bestMatch) {
    bestMatch = rules[0];
  }

  return bestMatch.crops;
};
