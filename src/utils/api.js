import request from './request';

// 用户相关接口
export const userApi = {
    // 登录
    login: (data) => request.post('/api/user/login', data),

    // 获取用户信息
    getUserInfo: () => request.get('/api/user/info'),

    // 获取用户统计数据
    getUserStats: () => request.get('/api/user/stats'),

    // 更新用户信息
    updateUserInfo: (data) => request.put('/api/user/info', data)
};

// 作品相关接口
export const artworkApi = {
    // 创建作品
    createArtwork: (data) => request.post('/api/artwork', data),

    // 获取作品详情
    getArtworkDetail: (id) => request.get(`/api/artwork/${id}`),

    // 获取用户作品列表
    getUserArtworks: () => request.get('/api/artwork/user'),

    // 增加浏览次数
    increaseViewCount: (id) => request.put(`/api/artwork/${id}/view`),

    // 增加分享次数
    increaseShareCount: (id) => request.put(`/api/artwork/${id}/share`)
};

// 文件上传接口
export const uploadApi = {
    // 上传单个文件
    uploadFile: (filePath) => request.uploadFile(filePath)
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

// 添加请求拦截器
uni.addInterceptor('request', {
    invoke(args) {
        const token = uni.getStorageSync('token');
        if (token) {
            args.header = {
                ...args.header,
                'Authorization': `Bearer ${token}`
            };
        }
    }
});