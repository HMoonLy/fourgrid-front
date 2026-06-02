import { userApi } from './api';

const normalizeUserInfo = (userInfo = {}) => ({
    nickName: userInfo.nickName || userInfo.nick_name || '',
    avatarUrl: userInfo.avatarUrl || userInfo.avatar_url || '',
    userId: userInfo.userId || userInfo.user_id || ''
});

const saveLoginState = (res) => {
    const userInfo = normalizeUserInfo(res && res.userInfo);
    const token = res && res.userInfo && res.userInfo.token;

    if (token) {
        uni.setStorageSync('token', token);
        uni.setStorageSync('sessionId', token);
    }

    uni.setStorageSync('userInfo', userInfo);
    return userInfo;
};

// 用户登录
export const login = () => {
    return new Promise((resolve, reject) => {
        uni.login({
            provider: 'weixin',
            success: async(loginRes) => {
                try {
                    const res = await userApi.login({
                        code: loginRes.code
                    });
                    const userInfo = saveLoginState(res);
                    resolve(userInfo);
                } catch (error) {
                    reject(error);
                }
            },
            fail: (err) => {
                reject(err);
            }
        });
    });
};

// 检查登录状态
export const checkLogin = () => {
    return !!uni.getStorageSync('token');
};

// 获取用户信息
export const getUserProfile = () => {
    return new Promise((resolve, reject) => {
        uni.getUserProfile({
            desc: '用于完善用户资料',
            success: async(res) => {
                try {
                    const userInfo = uni.getStorageSync('userInfo');
                    if (userInfo && userInfo.userId) {
                        // 更新用户信息
                        await userApi.updateUserInfo({
                            nickName: res.userInfo.nickName,
                            avatarUrl: res.userInfo.avatarUrl
                        });
                        const updatedUser = {
                            ...userInfo,
                            nickName: res.userInfo.nickName,
                            avatarUrl: res.userInfo.avatarUrl
                        };
                        uni.setStorageSync('userInfo', updatedUser);
                        resolve(updatedUser);
                    } else {
                        reject(new Error('用户未登录'));
                    }
                } catch (error) {
                    reject(error);
                }
            },
            fail: (err) => {
                reject(err);
            }
        });
    });
};

// 登出
export const logout = () => {
    uni.removeStorageSync('token');
    uni.removeStorageSync('sessionId');
    uni.removeStorageSync('userInfo');
};

// 获取当前用户信息
export const getCurrentUser = () => {
    return uni.getStorageSync('userInfo');
};
