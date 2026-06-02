export const PHOTO_FILTERS = [
    { name: '原图', style: '', adjustments: {} },
    {
        name: '暖阳',
        style: 'sepia(0.5) brightness(1.1) saturate(1.2)',
        adjustments: { sepia: 0.5, brightness: 1.1, saturate: 1.2 }
    },
    {
        name: '黑白',
        style: 'grayscale(1)',
        adjustments: { grayscale: 1 }
    },
    {
        name: '复古',
        style: 'sepia(0.8)',
        adjustments: { sepia: 0.8 }
    },
    {
        name: '清新',
        style: 'brightness(1.1) contrast(1.1) saturate(1.1)',
        adjustments: { brightness: 1.1, contrast: 1.1, saturate: 1.1 }
    },
    {
        name: '淡雅',
        style: 'brightness(1.1) sepia(0.3) saturate(1.3)',
        adjustments: { brightness: 1.1, sepia: 0.3, saturate: 1.3 }
    },
    {
        name: '粉嫩',
        style: 'brightness(1.1) saturate(1.1) hue-rotate(330deg)',
        adjustments: { brightness: 1.1, saturate: 1.1, hueRotate: 330 }
    },
    {
        name: '冷色',
        style: 'brightness(1.2) contrast(0.85) saturate(0.75)',
        adjustments: { brightness: 1.2, contrast: 0.85, saturate: 0.75 }
    },
    {
        name: '胶片',
        style: 'contrast(1.1) brightness(0.85) sepia(0.2)',
        adjustments: { contrast: 1.1, brightness: 0.85, sepia: 0.2 }
    },
    {
        name: '日系',
        style: 'brightness(1.2) contrast(0.9) saturate(1.2)',
        adjustments: { brightness: 1.2, contrast: 0.9, saturate: 1.2 }
    }
];

export const normalizePhotoFilterIndex = (index) => {
    const value = Number(index);
    if (!Number.isInteger(value) || value < 0 || value >= PHOTO_FILTERS.length) {
        return 0;
    }
    return value;
};

export const getPhotoFilter = (index) => PHOTO_FILTERS[normalizePhotoFilterIndex(index)];

export const getPhotoFilterStyle = (index) => {
    const filter = getPhotoFilter(index).style;
    return filter ? `filter: ${filter}; -webkit-filter: ${filter};` : '';
};

export const getPhotoFilterAdjustments = (index) => getPhotoFilter(index).adjustments || {};
