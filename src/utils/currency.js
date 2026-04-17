export const formatVND = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
        style: 'currency',
        currency: 'VND',
    }).format(amount);
};

export const parseVND = (amount) => {
    if (typeof amount === 'string') {
        const numeric = amount.replace(/[^0-9]/g, '');
        return parseInt(numeric) || 0;
    }
    return amount;
};
