import { userApi } from './api';

// 用户登录
export const login = () => {
    return new Promise((resolve, reject) => {
        uni.login({
            provider: 'weixin',
            success: async(loginRes) => {
                try {
                    const userInfo = await userApi.login(loginRes.code);
                    // 保存用户信息到本地存储
                    uni.setStorageSync('user', userInfo);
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
    const user = uni.getStorageSync('user');
    return !!user;
};

// 获取用户信息
export const getUserProfile = () => {
    return new Promise((resolve, reject) => {
        uni.getUserProfile({
            desc: '用于完善用户资料',
            success: async(res) => {
                try {
                    const user = uni.getStorageSync('user');
                    if (user && user.id) {
                        // 更新用户信息
                        const updatedUser = await userApi.updateUserInfo(user.id, {
                            nickname: res.userInfo.nickName,
                            avatarUrl: res.userInfo.avatarUrl
                        });
                        uni.setStorageSync('user', updatedUser);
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
    uni.removeStorageSync('user');
};

// 获取当前用户信息
export const getCurrentUser = () => {
    return uni.getStorageSync('user');
};