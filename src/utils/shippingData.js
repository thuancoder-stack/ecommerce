export const SHIPPING_REGIONS = {
    NORTH: { name: "Miền Bắc", fee: 2 },
    CENTRAL: { name: "Miền Trung", fee: 3 },
    SOUTH: { name: "Miền Nam", fee: 4 },
    INTERNATIONAL: { name: "Quốc tế", fee: 15 }
};

export const COUNTRIES = [
    { name: "Vietnam", code: "VN", flag: "🇻🇳", regions: true },
    { name: "United States", code: "US", flag: "🇺🇸", fee: 15 },
    { name: "Japan", code: "JP", flag: "🇯🇵", fee: 15 },
    { name: "South Korea", code: "KR", flag: "🇰🇷", fee: 14 },
    { name: "United Kingdom", code: "UK", flag: "🇬🇧", fee: 18 }
];

export const VIETNAM_PROVINCES = [
    // North
    { name: "Hà Nội", region: "NORTH", districts: ["Ba Đình", "Hoàn Kiếm", "Tây Hồ", "Cầu Giấy", "Đống Đa", "Hai Bà Trưng", "Thanh Xuân", "Hà Đông"] },
    { name: "Hải Phòng", region: "NORTH", districts: ["Hồng Bàng", "Lê Chân", "Ngô Quyền", "Kiến An", "Đồ Sơn"] },
    { name: "Quảng Ninh", region: "NORTH", districts: ["Hạ Long", "Cẩm Phả", "Uông Bí", "Móng Cái"] },
    // Central
    { name: "Đà Nẵng", region: "CENTRAL", districts: ["Hải Châu", "Thanh Khê", "Sơn Trà", "Ngũ Hành Sơn", "Liên Chiểu", "Cẩm Lệ"] },
    { name: "Huế", region: "CENTRAL", districts: ["Tp. Huế", "Hương Thủy", "Hương Trà"] },
    { name: "Khánh Hòa", region: "CENTRAL", districts: ["Nha Trang", "Cam Ranh", "Ninh Hòa"] },
    // South
    { name: "Hồ Chí Minh", region: "SOUTH", districts: ["Quận 1", "Quận 3", "Quận 4", "Quận 5", "Quận 7", "Quận 10", "Quận Bình Thạnh", "Quận Gò Vấp", "Quận Tân Bình", "Thành phố Thủ Đức"] },
    { name: "Cần Thơ", region: "SOUTH", districts: ["Ninh Kiều", "Bình Thủy", "Cái Răng", "Thốt Nốt"] },
    { name: "Bình Dương", region: "SOUTH", districts: ["Thủ Dầu Một", "Dĩ An", "Thuận An"] }
];

export const COUNTRY_CODES = [
    { code: "+84", country: "VN", flag: "🇻🇳" },
    { code: "+1", country: "US", flag: "🇺🇸" },
    { code: "+81", country: "JP", flag: "🇯🇵" },
    { code: "+82", country: "KR", flag: "🇰🇷" },
    { code: "+44", country: "UK", flag: "🇬🇧" }
];
