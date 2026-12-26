/**
 * moustache — Ain Chock Product Catalog & Storefront Configuration
 * Edit this file to customize brand name, currencies, shipping thresholds, or garments.
 */

const BRAND_CONFIG = {
  name: 'moustache',
  drop: 'Ain Chock — AW26',
  tagline: 'Fourteen Pieces. No Noise.',
  freeShippingMAD: 1800,
  promoCodes: {
    MOUSTACHE10: { discount: 0.10, label: '10% Studio Welcome' },
    DROP04: { discount: 0.15, label: '15% Early Access' }
  },
  currencies: {
    MAD: { symbol: 'MAD', rate: 1, decimals: 0, position: 'after' },
    USD: { symbol: '$', rate: 0.10, decimals: 0, position: 'before' },
    EUR: { symbol: '€', rate: 0.092, decimals: 0, position: 'before' }
  }
};

const NORV_PRODUCTS = [
  {
    "id": "star-eyes",
    "index": "01",
    "name": "Star Eyes Longsleeve",
    "colorway": "White / Rose",
    "colorHex": "#9C6B70",
    "category": "Longsleeves",
    "filterKey": "tops",
    "priceMAD": 350,
    "edition": "Ain Chock",
    "stockLeft": 20,
    "gsm": "240 GSM",
    "fabric": "100% Cotton",
    "origin": "Casablanca",
    "fit": "Boxy cropped",
    "care": "Cold wash inside out",
    "image": "imag1.png",
    "swatch": "imag1.png",
    "description": "Star Eyes Longsleeve — White / Rose. Boxy cropped cut with printed artwork.",
    "highlights": [
      "Printed artwork",
      "Boxy cropped fit",
      "Part of Ain Chock"
    ],
    "silhouetteType": "tee",
    "scaleClass": "garment-tee",
    "measurements": {
      "XS": {
        "chest": 56,
        "length": 62,
        "shoulder": 52,
        "sleeve": 56
      },
      "S": {
        "chest": 59,
        "length": 64,
        "shoulder": 54,
        "sleeve": 57
      },
      "M": {
        "chest": 62,
        "length": 66,
        "shoulder": 56,
        "sleeve": 58
      },
      "L": {
        "chest": 65,
        "length": 68,
        "shoulder": 58,
        "sleeve": 59
      },
      "XL": {
        "chest": 68,
        "length": 70,
        "shoulder": 60,
        "sleeve": 60
      }
    }
  },
  {
    "id": "think",
    "index": "02",
    "name": "What People Think Longsleeve",
    "colorway": "White / Black",
    "colorHex": "#2C2C2E",
    "category": "Longsleeves",
    "filterKey": "tops",
    "priceMAD": 350,
    "edition": "Ain Chock",
    "stockLeft": 20,
    "gsm": "240 GSM",
    "fabric": "100% Cotton",
    "origin": "Casablanca",
    "fit": "Boxy cropped",
    "care": "Cold wash inside out",
    "image": "imag2.png",
    "swatch": "imag2.png",
    "description": "What People Think Longsleeve — White / Black. Boxy cropped cut with printed artwork.",
    "highlights": [
      "Printed artwork",
      "Boxy cropped fit",
      "Part of Ain Chock"
    ],
    "silhouetteType": "tee",
    "scaleClass": "garment-tee",
    "measurements": {
      "XS": {
        "chest": 56,
        "length": 62,
        "shoulder": 52,
        "sleeve": 56
      },
      "S": {
        "chest": 59,
        "length": 64,
        "shoulder": 54,
        "sleeve": 57
      },
      "M": {
        "chest": 62,
        "length": 66,
        "shoulder": 56,
        "sleeve": 58
      },
      "L": {
        "chest": 65,
        "length": 68,
        "shoulder": 58,
        "sleeve": 59
      },
      "XL": {
        "chest": 68,
        "length": 70,
        "shoulder": 60,
        "sleeve": 60
      }
    }
  },
  {
    "id": "imagine",
    "index": "03",
    "name": "Imagine Longsleeve",
    "colorway": "White / Charcoal",
    "colorHex": "#4A4A4C",
    "category": "Longsleeves",
    "filterKey": "tops",
    "priceMAD": 350,
    "edition": "Ain Chock",
    "stockLeft": 20,
    "gsm": "240 GSM",
    "fabric": "100% Cotton",
    "origin": "Casablanca",
    "fit": "Boxy cropped",
    "care": "Cold wash inside out",
    "image": "imag3.png",
    "swatch": "imag3.png",
    "description": "Imagine Longsleeve — White / Charcoal. Boxy cropped cut with printed artwork.",
    "highlights": [
      "Printed artwork",
      "Boxy cropped fit",
      "Part of Ain Chock"
    ],
    "silhouetteType": "tee",
    "scaleClass": "garment-tee",
    "measurements": {
      "XS": {
        "chest": 56,
        "length": 62,
        "shoulder": 52,
        "sleeve": 56
      },
      "S": {
        "chest": 59,
        "length": 64,
        "shoulder": 54,
        "sleeve": 57
      },
      "M": {
        "chest": 62,
        "length": 66,
        "shoulder": 56,
        "sleeve": 58
      },
      "L": {
        "chest": 65,
        "length": 68,
        "shoulder": 58,
        "sleeve": 59
      },
      "XL": {
        "chest": 68,
        "length": 70,
        "shoulder": 60,
        "sleeve": 60
      }
    }
  },
  {
    "id": "blessed",
    "index": "04",
    "name": "Blessed Wide Sweatpant",
    "colorway": "Grey / Burgundy",
    "colorHex": "#6E2A22",
    "category": "Sweatpants",
    "filterKey": "pants",
    "priceMAD": 450,
    "edition": "Ain Chock",
    "stockLeft": 20,
    "gsm": "380 GSM",
    "fabric": "Cotton Fleece",
    "origin": "Casablanca",
    "fit": "Wide leg",
    "care": "Cold wash inside out",
    "image": "imag4.png",
    "swatch": "imag4.png",
    "description": "Blessed Wide Sweatpant — Grey / Burgundy. Wide leg cut with printed artwork.",
    "highlights": [
      "Printed artwork",
      "Wide leg fit",
      "Part of Ain Chock"
    ],
    "silhouetteType": "pants",
    "scaleClass": "garment-tall",
    "measurements": {
      "XS": {
        "chest": 32,
        "length": 100,
        "shoulder": 54,
        "sleeve": 72
      },
      "S": {
        "chest": 35,
        "length": 102,
        "shoulder": 57,
        "sleeve": 73
      },
      "M": {
        "chest": 38,
        "length": 104,
        "shoulder": 60,
        "sleeve": 74
      },
      "L": {
        "chest": 41,
        "length": 106,
        "shoulder": 63,
        "sleeve": 75
      },
      "XL": {
        "chest": 44,
        "length": 108,
        "shoulder": 66,
        "sleeve": 76
      }
    }
  },
  {
    "id": "crows",
    "index": "05",
    "name": "Crows Wide Sweatpant",
    "colorway": "Grey / Black",
    "colorHex": "#3A3A3C",
    "category": "Sweatpants",
    "filterKey": "pants",
    "priceMAD": 450,
    "edition": "Ain Chock",
    "stockLeft": 20,
    "gsm": "380 GSM",
    "fabric": "Cotton Fleece",
    "origin": "Casablanca",
    "fit": "Wide leg",
    "care": "Cold wash inside out",
    "image": "imag5.png",
    "swatch": "imag5.png",
    "description": "Crows Wide Sweatpant — Grey / Black. Wide leg cut with printed artwork.",
    "highlights": [
      "Printed artwork",
      "Wide leg fit",
      "Part of Ain Chock"
    ],
    "silhouetteType": "pants",
    "scaleClass": "garment-tall",
    "measurements": {
      "XS": {
        "chest": 32,
        "length": 100,
        "shoulder": 54,
        "sleeve": 72
      },
      "S": {
        "chest": 35,
        "length": 102,
        "shoulder": 57,
        "sleeve": 73
      },
      "M": {
        "chest": 38,
        "length": 104,
        "shoulder": 60,
        "sleeve": 74
      },
      "L": {
        "chest": 41,
        "length": 106,
        "shoulder": 63,
        "sleeve": 75
      },
      "XL": {
        "chest": 44,
        "length": 108,
        "shoulder": 66,
        "sleeve": 76
      }
    }
  },
  {
    "id": "til-death",
    "index": "06",
    "name": "Til Death Longsleeve",
    "colorway": "White / Lilac",
    "colorHex": "#B795AE",
    "category": "Longsleeves",
    "filterKey": "tops",
    "priceMAD": 350,
    "edition": "Ain Chock",
    "stockLeft": 20,
    "gsm": "240 GSM",
    "fabric": "100% Cotton",
    "origin": "Casablanca",
    "fit": "Boxy cropped",
    "care": "Cold wash inside out",
    "image": "imag6.png",
    "swatch": "imag6.png",
    "description": "Til Death Longsleeve — White / Lilac. Boxy cropped cut with printed artwork.",
    "highlights": [
      "Printed artwork",
      "Boxy cropped fit",
      "Part of Ain Chock"
    ],
    "silhouetteType": "tee",
    "scaleClass": "garment-tee",
    "measurements": {
      "XS": {
        "chest": 56,
        "length": 62,
        "shoulder": 52,
        "sleeve": 56
      },
      "S": {
        "chest": 59,
        "length": 64,
        "shoulder": 54,
        "sleeve": 57
      },
      "M": {
        "chest": 62,
        "length": 66,
        "shoulder": 56,
        "sleeve": 58
      },
      "L": {
        "chest": 65,
        "length": 68,
        "shoulder": 58,
        "sleeve": 59
      },
      "XL": {
        "chest": 68,
        "length": 70,
        "shoulder": 60,
        "sleeve": 60
      }
    }
  },
  {
    "id": "flash",
    "index": "07",
    "name": "Flash Sheet Zip Hoodie",
    "colorway": "Cream / Brown",
    "colorHex": "#5E3A34",
    "category": "Hoodies",
    "filterKey": "hoodies",
    "priceMAD": 550,
    "edition": "Ain Chock",
    "stockLeft": 20,
    "gsm": "420 GSM",
    "fabric": "Cotton Fleece",
    "origin": "Casablanca",
    "fit": "Boxy cropped zip",
    "care": "Cold wash inside out",
    "image": "imag7.png",
    "swatch": "imag7b.png",
    "description": "Flash Sheet Zip Hoodie — Cream / Brown. Boxy cropped zip cut with printed artwork.",
    "highlights": [
      "Printed artwork",
      "Boxy cropped zip fit",
      "Part of Ain Chock"
    ],
    "silhouetteType": "hoodie",
    "scaleClass": "garment-std",
    "measurements": {
      "XS": {
        "chest": 58,
        "length": 56,
        "shoulder": 56,
        "sleeve": 59
      },
      "S": {
        "chest": 61,
        "length": 58,
        "shoulder": 58,
        "sleeve": 60
      },
      "M": {
        "chest": 64,
        "length": 60,
        "shoulder": 60,
        "sleeve": 61
      },
      "L": {
        "chest": 67,
        "length": 62,
        "shoulder": 62,
        "sleeve": 62
      },
      "XL": {
        "chest": 70,
        "length": 64,
        "shoulder": 64,
        "sleeve": 63
      }
    }
  },
  {
    "id": "degenerate",
    "index": "08",
    "name": "Degenerate Zip Hoodie",
    "colorway": "Cream / Black",
    "colorHex": "#2C2C2E",
    "category": "Hoodies",
    "filterKey": "hoodies",
    "priceMAD": 550,
    "edition": "Ain Chock",
    "stockLeft": 20,
    "gsm": "420 GSM",
    "fabric": "Cotton Fleece",
    "origin": "Casablanca",
    "fit": "Boxy cropped zip",
    "care": "Cold wash inside out",
    "image": "imag8.png",
    "swatch": "imag8b.png",
    "description": "Degenerate Zip Hoodie — Cream / Black. Boxy cropped zip cut with printed artwork.",
    "highlights": [
      "Printed artwork",
      "Boxy cropped zip fit",
      "Part of Ain Chock"
    ],
    "silhouetteType": "hoodie",
    "scaleClass": "garment-std",
    "measurements": {
      "XS": {
        "chest": 58,
        "length": 56,
        "shoulder": 56,
        "sleeve": 59
      },
      "S": {
        "chest": 61,
        "length": 58,
        "shoulder": 58,
        "sleeve": 60
      },
      "M": {
        "chest": 64,
        "length": 60,
        "shoulder": 60,
        "sleeve": 61
      },
      "L": {
        "chest": 67,
        "length": 62,
        "shoulder": 62,
        "sleeve": 62
      },
      "XL": {
        "chest": 70,
        "length": 64,
        "shoulder": 64,
        "sleeve": 63
      }
    }
  },
  {
    "id": "harvest",
    "index": "09",
    "name": "Night Harvest Zip Hoodie",
    "colorway": "Cream / Brick",
    "colorHex": "#A4545C",
    "category": "Hoodies",
    "filterKey": "hoodies",
    "priceMAD": 550,
    "edition": "Ain Chock",
    "stockLeft": 20,
    "gsm": "420 GSM",
    "fabric": "Cotton Fleece",
    "origin": "Casablanca",
    "fit": "Boxy cropped zip",
    "care": "Cold wash inside out",
    "image": "imag9.png",
    "swatch": "imag9b.png",
    "description": "Night Harvest Zip Hoodie — Cream / Brick. Boxy cropped zip cut with printed artwork.",
    "highlights": [
      "Printed artwork",
      "Boxy cropped zip fit",
      "Part of Ain Chock"
    ],
    "silhouetteType": "hoodie",
    "scaleClass": "garment-std",
    "measurements": {
      "XS": {
        "chest": 58,
        "length": 56,
        "shoulder": 56,
        "sleeve": 59
      },
      "S": {
        "chest": 61,
        "length": 58,
        "shoulder": 58,
        "sleeve": 60
      },
      "M": {
        "chest": 64,
        "length": 60,
        "shoulder": 60,
        "sleeve": 61
      },
      "L": {
        "chest": 67,
        "length": 62,
        "shoulder": 62,
        "sleeve": 62
      },
      "XL": {
        "chest": 70,
        "length": 64,
        "shoulder": 64,
        "sleeve": 63
      }
    }
  },
  {
    "id": "angel",
    "index": "10",
    "name": "Chrome Angel Longsleeve",
    "colorway": "White / Pink",
    "colorHex": "#D9779B",
    "category": "Longsleeves",
    "filterKey": "tops",
    "priceMAD": 350,
    "edition": "Ain Chock",
    "stockLeft": 20,
    "gsm": "240 GSM",
    "fabric": "100% Cotton",
    "origin": "Casablanca",
    "fit": "Boxy cropped",
    "care": "Cold wash inside out",
    "image": "imag10.png",
    "swatch": "imag10.png",
    "description": "Chrome Angel Longsleeve — White / Pink. Boxy cropped cut with printed artwork.",
    "highlights": [
      "Printed artwork",
      "Boxy cropped fit",
      "Part of Ain Chock"
    ],
    "silhouetteType": "tee",
    "scaleClass": "garment-tee",
    "measurements": {
      "XS": {
        "chest": 56,
        "length": 62,
        "shoulder": 52,
        "sleeve": 56
      },
      "S": {
        "chest": 59,
        "length": 64,
        "shoulder": 54,
        "sleeve": 57
      },
      "M": {
        "chest": 62,
        "length": 66,
        "shoulder": 56,
        "sleeve": 58
      },
      "L": {
        "chest": 65,
        "length": 68,
        "shoulder": 58,
        "sleeve": 59
      },
      "XL": {
        "chest": 68,
        "length": 70,
        "shoulder": 60,
        "sleeve": 60
      }
    }
  },
  {
    "id": "kitchen",
    "index": "11",
    "name": "Kitchen Talk Longsleeve",
    "colorway": "White / Blue",
    "colorHex": "#2F4480",
    "category": "Longsleeves",
    "filterKey": "tops",
    "priceMAD": 350,
    "edition": "Ain Chock",
    "stockLeft": 20,
    "gsm": "240 GSM",
    "fabric": "100% Cotton",
    "origin": "Casablanca",
    "fit": "Boxy cropped",
    "care": "Cold wash inside out",
    "image": "imag11.png",
    "swatch": "imag11.png",
    "description": "Kitchen Talk Longsleeve — White / Blue. Boxy cropped cut with printed artwork.",
    "highlights": [
      "Printed artwork",
      "Boxy cropped fit",
      "Part of Ain Chock"
    ],
    "silhouetteType": "tee",
    "scaleClass": "garment-tee",
    "measurements": {
      "XS": {
        "chest": 56,
        "length": 62,
        "shoulder": 52,
        "sleeve": 56
      },
      "S": {
        "chest": 59,
        "length": 64,
        "shoulder": 54,
        "sleeve": 57
      },
      "M": {
        "chest": 62,
        "length": 66,
        "shoulder": 56,
        "sleeve": 58
      },
      "L": {
        "chest": 65,
        "length": 68,
        "shoulder": 58,
        "sleeve": 59
      },
      "XL": {
        "chest": 68,
        "length": 70,
        "shoulder": 60,
        "sleeve": 60
      }
    }
  },
  {
    "id": "box-sketch",
    "index": "12",
    "name": "Box Sketch Longsleeve",
    "colorway": "White / Red",
    "colorHex": "#D4504A",
    "category": "Longsleeves",
    "filterKey": "tops",
    "priceMAD": 350,
    "edition": "Ain Chock",
    "stockLeft": 20,
    "gsm": "240 GSM",
    "fabric": "100% Cotton",
    "origin": "Casablanca",
    "fit": "Boxy cropped",
    "care": "Cold wash inside out",
    "image": "imag12.png",
    "swatch": "imag12.png",
    "description": "Box Sketch Longsleeve — White / Red. Boxy cropped cut with printed artwork.",
    "highlights": [
      "Printed artwork",
      "Boxy cropped fit",
      "Part of Ain Chock"
    ],
    "silhouetteType": "tee",
    "scaleClass": "garment-tee",
    "measurements": {
      "XS": {
        "chest": 56,
        "length": 62,
        "shoulder": 52,
        "sleeve": 56
      },
      "S": {
        "chest": 59,
        "length": 64,
        "shoulder": 54,
        "sleeve": 57
      },
      "M": {
        "chest": 62,
        "length": 66,
        "shoulder": 56,
        "sleeve": 58
      },
      "L": {
        "chest": 65,
        "length": 68,
        "shoulder": 58,
        "sleeve": 59
      },
      "XL": {
        "chest": 68,
        "length": 70,
        "shoulder": 60,
        "sleeve": 60
      }
    }
  },
  {
    "id": "workwear",
    "index": "13",
    "name": "Workwear Sleeve Longsleeve",
    "colorway": "White / Gold",
    "colorHex": "#E5AB1E",
    "category": "Longsleeves",
    "filterKey": "tops",
    "priceMAD": 350,
    "edition": "Ain Chock",
    "stockLeft": 20,
    "gsm": "240 GSM",
    "fabric": "100% Cotton",
    "origin": "Casablanca",
    "fit": "Boxy cropped",
    "care": "Cold wash inside out",
    "image": "imag13.png",
    "swatch": "imag13.png",
    "description": "Workwear Sleeve Longsleeve — White / Gold. Boxy cropped cut with printed artwork.",
    "highlights": [
      "Printed artwork",
      "Boxy cropped fit",
      "Part of Ain Chock"
    ],
    "silhouetteType": "tee",
    "scaleClass": "garment-tee",
    "measurements": {
      "XS": {
        "chest": 56,
        "length": 62,
        "shoulder": 52,
        "sleeve": 56
      },
      "S": {
        "chest": 59,
        "length": 64,
        "shoulder": 54,
        "sleeve": 57
      },
      "M": {
        "chest": 62,
        "length": 66,
        "shoulder": 56,
        "sleeve": 58
      },
      "L": {
        "chest": 65,
        "length": 68,
        "shoulder": 58,
        "sleeve": 59
      },
      "XL": {
        "chest": 68,
        "length": 70,
        "shoulder": 60,
        "sleeve": 60
      }
    }
  },
  {
    "id": "yearbook",
    "index": "14",
    "name": "Yearbook Wide Sweatpant",
    "colorway": "Grey / Black",
    "colorHex": "#8E8E90",
    "category": "Sweatpants",
    "filterKey": "pants",
    "priceMAD": 450,
    "edition": "Ain Chock",
    "stockLeft": 20,
    "gsm": "380 GSM",
    "fabric": "Cotton Fleece",
    "origin": "Casablanca",
    "fit": "Wide leg",
    "care": "Cold wash inside out",
    "image": "imag14.png",
    "swatch": "imag14.png",
    "description": "Yearbook Wide Sweatpant — Grey / Black. Wide leg cut with printed artwork.",
    "highlights": [
      "Printed artwork",
      "Wide leg fit",
      "Part of Ain Chock"
    ],
    "silhouetteType": "pants",
    "scaleClass": "garment-tall",
    "measurements": {
      "XS": {
        "chest": 32,
        "length": 100,
        "shoulder": 54,
        "sleeve": 72
      },
      "S": {
        "chest": 35,
        "length": 102,
        "shoulder": 57,
        "sleeve": 73
      },
      "M": {
        "chest": 38,
        "length": 104,
        "shoulder": 60,
        "sleeve": 74
      },
      "L": {
        "chest": 41,
        "length": 106,
        "shoulder": 63,
        "sleeve": 75
      },
      "XL": {
        "chest": 44,
        "length": 108,
        "shoulder": 66,
        "sleeve": 76
      }
    }
  }
];
