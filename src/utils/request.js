const BASE_URL = process.env.VUE_APP_API_BASE_URL;
const MAX_FILE_SIZE = process.env.VUE_APP_MAX_FILE_SIZE;

// 统一错误处理
const handleError = (error) => {
    let message = '网络错误';
    if (error.statusCode) {
        switch (error.statusCode) {
            case 401:
                message = '未授权，请重新登录';
                uni.navigateTo({ url: '/pages/login/login' });
                break;
            case 403:
                message = '拒绝访问';
                break;
            case 404:
                message = '请求错误，未找到该资源';
                break;
            case 500:
                message = '服务器错误';
                break;
            default:
                message = error.data && error.data.message || '未知错误';
        }
    }
    uni.showToast({
        title: message,
        icon: 'none',
        duration: 2000
    });
    return Promise.reject(error);
};

// 封装请求方法
const request = (options) => {
    return new Promise((resolve, reject) => {
        const sessionId = uni.getStorageSync('sessionId');
        const token = uni.getStorageSync('token');

        uni.request({
            url: `${BASE_URL}${options.url}`,
            method: options.method || 'GET',
            data: options.data,
            header: {
                'Content-Type': 'application/json',
                'X-Session-Id': sessionId || '',
                'Authorization': token ? `Bearer ${token}` : '',
                ...options.header
            },
            success: (res) => {
                if (res.statusCode === 200) {
                    resolve(res.data);
                } else {
                    handleError(res);
                }
            },
            fail: (err) => {
                handleError(err);
            }
        });
    });
};

// 上传文件
const uploadFile = (filePath) => {
    return new Promise((resolve, reject) => {
        // 检查文件大小
        uni.getFileInfo({
            filePath,
            success: (res) => {
                if (res.size > MAX_FILE_SIZE) {
                    uni.showToast({
                        title: '文件大小不能超过10MB',
                        icon: 'none'
                    });
                    reject(new Error('文件大小超限'));
                    return;
                }

                const sessionId = uni.getStorageSync('sessionId');
                const token = uni.getStorageSync('token');
                uni.uploadFile({
                    url: `${BASE_URL}/api/upload`,
                    filePath: filePath,
                    name: 'file',
                    header: {
                        'X-Session-Id': sessionId || '',
                        'Authorization': token ? `Bearer ${token}` : ''
                    },
                    success: (res) => {
                        if (res.statusCode === 200) {
                            const data = JSON.parse(res.data);
                            resolve(data.url);
                        } else {
                            handleError(res);
                        }
                    },
                    fail: (err) => {
                        handleError(err);
                    }
                });
            },
            fail: (err) => {
                handleError(err);
            }
        });
    });
};

export default {
    request,
    uploadFile,
    get: (url, params) => request({ url, method: 'GET', data: params }),
    post: (url, data) => request({ url, method: 'POST', data }),
    put: (url, data) => request({ url, method: 'PUT', data }),
    delete: (url) => request({ url, method: 'DELETE' })
};