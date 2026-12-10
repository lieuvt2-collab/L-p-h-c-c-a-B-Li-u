export interface DistrictVisualTheme {
  index: number;
  primaryHex: string;
  secondaryHex: string;
  primaryNum: number;
  secondaryNum: number;
  badgeBg: string;
  badgeText: string;
  cardBorder: string;
  swatchLabel: string;
  markerIcon: 'users' | 'heart' | 'shield' | 'handshake' | 'building' | 'landmark' | 'leaf';
}

// 7 bespoke visual identities matching CIVORA 3D Fantasy Adventure Island & reference image
export const DISTRICT_THEMES: DistrictVisualTheme[] = [
  {
    // 1. Miền Đất Tôn Trọng — Bright Meadow Green & Sunlit Red Roof
    index: 0,
    primaryHex: '#22A853',
    secondaryHex: '#E05A47',
    primaryNum: 0x22a853,
    secondaryNum: 0xe05a47,
    badgeBg: '#E6F7EC',
    badgeText: '#157138',
    cardBorder: '#22A853',
    swatchLabel: 'Xanh lá · Mái đỏ nắng',
    markerIcon: 'users',
  },
  {
    // 2. Thung Lũng Yêu Thương — Coral Rose Heart & Sakura Pink
    index: 1,
    primaryHex: '#E84C5C',
    secondaryHex: '#F48FB1',
    primaryNum: 0xe84c5c,
    secondaryNum: 0xf48fb1,
    badgeBg: '#FDECEF',
    badgeText: '#B52B3B',
    cardBorder: '#E84C5C',
    swatchLabel: 'Đỏ san hô · Hoa anh đào',
    markerIcon: 'heart',
  },
  {
    // 3. Thành Trì Trung Thực — Royal Crimson Shield & Castle Gold
    index: 2,
    primaryHex: '#D93B3B',
    secondaryHex: '#F2B83B',
    primaryNum: 0xd93b3b,
    secondaryNum: 0xf2b83b,
    badgeBg: '#FCEBEB',
    badgeText: '#9F2323',
    cardBorder: '#D93B3B',
    swatchLabel: 'Đỏ huy hiệu · Vàng thành trì',
    markerIcon: 'shield',
  },
  {
    // 4. Vương Quốc Giữ Chữ Tín — Warm Golden Amber & Royal Terracotta
    index: 3,
    primaryHex: '#E8A317',
    secondaryHex: '#D96D3B',
    primaryNum: 0xe8a317,
    secondaryNum: 0xd96d3b,
    badgeBg: '#FEF5DF',
    badgeText: '#9C6808',
    cardBorder: '#E8A317',
    swatchLabel: 'Vàng giao ước · Cam ấm',
    markerIcon: 'handshake',
  },
  {
    // 5. Phố Trách Nhiệm — Fresh Emerald Teal & Warm Cream Civic Hall
    index: 4,
    primaryHex: '#1FA06A',
    secondaryHex: '#E9B44C',
    primaryNum: 0x1fa06a,
    secondaryNum: 0xe9b44c,
    badgeBg: '#E5F6EE',
    badgeText: '#136D47',
    cardBorder: '#1FA06A',
    swatchLabel: 'Xanh ngọc · Quảng trường kem',
    markerIcon: 'building',
  },
  {
    // 6. Miền Đất Di Sản — Heritage Brick Red & Imperial Gold
    index: 5,
    primaryHex: '#C43E32',
    secondaryHex: '#E9B44C',
    primaryNum: 0xc43e32,
    secondaryNum: 0xe9b44c,
    badgeBg: '#FAEAE8',
    badgeText: '#8E2920',
    cardBorder: '#C43E32',
    swatchLabel: 'Đỏ son di sản · Vàng cổ điển',
    markerIcon: 'landmark',
  },
  {
    // 7. Đảo Sinh Thái — Lush Leaf Green & Ocean Turquoise
    index: 6,
    primaryHex: '#27AE60',
    secondaryHex: '#189AB4',
    primaryNum: 0x27ae60,
    secondaryNum: 0x189ab4,
    badgeBg: '#E7F7EE',
    badgeText: '#197540',
    cardBorder: '#27AE60',
    swatchLabel: 'Xanh sinh thái · Biển ngọc',
    markerIcon: 'leaf',
  },
];

export function getDistrictTheme(orderOrIndex: number): DistrictVisualTheme {
  const safe = Math.max(0, orderOrIndex) % DISTRICT_THEMES.length;
  return DISTRICT_THEMES[safe];
}
