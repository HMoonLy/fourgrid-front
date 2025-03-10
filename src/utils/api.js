import request from './request';

// 用户相关接口
export const userApi = {
    // 用户登录
    login(code) {
        return request({
            url: '/api/user/login',
            method: 'POST',
            data: { code }
        });
    },

    // 更新用户信息
    updateUserInfo(userId, data) {
        return request({
            url: `/api/user/${userId}`,
            method: 'PUT',
            data
        });
    },

    // 获取用户信息
    getUserInfo(userId) {
        return request({
            url: `/api/user/${userId}`,
            method: 'GET'
        });
    }
};

// 作品相关接口
export const artworkApi = {
    // 创建作品
    createArtwork(data) {
        return request({
            url: '/api/artwork',
            method: 'POST',
            data
        });
    },

    // 获取作品详情
    getArtworkDetail(artworkId) {
        return request({
            url: `/api/artwork/${artworkId}`,
            method: 'GET'
        });
    },

    // 获取用户作品列表
    getUserArtworks(userId) {
        return request({
            url: `/api/artwork/user/${userId}`,
            method: 'GET'
        });
    },

    // 增加作品浏览次数
    increaseViewCount(artworkId) {
        return request({
            url: `/api/artwork/${artworkId}/view`,
            method: 'POST'
        });
    },

    // 增加作品分享次数
    increaseShareCount(artworkId) {
        return request({
            url: `/api/artwork/${artworkId}/share`,
            method: 'POST'
        });
    }
};

// 滤镜相关接口
export const filterApi = {
    // 获取滤镜详情
    getFilterDetail(filterId) {
        return request({
            url: `/api/filter/${filterId}`,
            method: 'GET'
        });
    },

    // 获取所有滤镜
    getAllFilters() {
        return request({
            url: '/api/filter',
            method: 'GET'
        });
    },

    // 获取免费滤镜
    getFreeFilters() {
        return request({
            url: '/api/filter/free',
            method: 'GET'
        });
    }
};

// 贴纸相关接口
export const stickerApi = {
    // 获取贴纸详情
    getStickerDetail(stickerId) {
        return request({
            url: `/api/sticker/${stickerId}`,
            method: 'GET'
        });
    },

    // 获取所有贴纸
    getAllStickers() {
        return request({
            url: '/api/sticker',
            method: 'GET'
        });
    },

    // 按分类获取贴纸
    getStickersByCategory(category) {
        return request({
            url: `/api/sticker/category/${category}`,
            method: 'GET'
        });
    },

    // 获取免费贴纸
    getFreeStickers() {
        return request({
            url: '/api/sticker/free',
            method: 'GET'
        });
    },

    // 获取所有贴纸分类
    getAllCategories() {
        return request({
            url: '/api/sticker/categories',
            method: 'GET'
        });
    }
};