const BASE_URL = 'http://localhost:8080'; // 修改为你的后端实际地址

// 封装请求方法
const request = (options) => {
    return new Promise((resolve, reject) => {
        const token = uni.getStorageSync('token');

        uni.request({
            url: `${BASE_URL}${options.url}`,
            method: options.method || 'GET',
            data: options.data,
            header: {
                'Content-Type': 'application/json',
                'Authorization': token ? `Bearer ${token}` : '',
                ...options.header
            },
            success: (res) => {
                if (res.statusCode === 200) {
                    resolve(res.data);
                } else if (res.statusCode === 401) {
                    // 未授权，跳转到登录页
                    uni.navigateTo({
                        url: '/pages/login/index'
                    });
                    reject(new Error('未授权'));
                } else {
                    uni.showToast({
                        title: res.data.message || '请求失败',
                        icon: 'none'
                    });
                    reject(new Error(res.data.message || '请求失败'));
                }
            },
            fail: (err) => {
                uni.showToast({
                    title: '网络错误',
                    icon: 'none'
                });
                reject(err);
            }
        });
    });
};

// 上传文件
const uploadFile = (filePath) => {
    return new Promise((resolve, reject) => {
        uni.uploadFile({
            url: `${BASE_URL}/api/upload`,
            filePath: filePath,
            name: 'file',
            success: (res) => {
                if (res.statusCode === 200) {
                    const data = JSON.parse(res.data);
                    resolve(data.url);
                } else {
                    reject(new Error('上传失败'));
                }
            },
            fail: (err) => {
                reject(err);
            }
        });
    });
};

export default {
    request,
    uploadFile
};