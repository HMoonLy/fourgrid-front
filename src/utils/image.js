import request from './request';

// 选择图片
export const chooseImage = (count = 1) => {
    return new Promise((resolve, reject) => {
        uni.chooseImage({
            count,
            sizeType: ['compressed'],
            sourceType: ['camera', 'album'],
            success: (res) => {
                resolve(res.tempFilePaths);
            },
            fail: (err) => {
                reject(err);
            }
        });
    });
};

// 压缩图片
export const compressImage = (tempFilePath) => {
    return new Promise((resolve, reject) => {
        uni.compressImage({
            src: tempFilePath,
            quality: 80,
            success: (res) => {
                resolve(res.tempFilePath);
            },
            fail: (err) => {
                reject(err);
            }
        });
    });
};

// 上传图片
export const uploadImage = async(tempFilePath) => {
    try {
        // 先压缩图片
        const compressedPath = await compressImage(tempFilePath);
        // 再上传
        return await request.uploadFile(compressedPath);
    } catch (error) {
        throw error;
    }
};

// 预览图片
export const previewImage = (current, urls) => {
    return new Promise((resolve, reject) => {
        uni.previewImage({
            current,
            urls,
            success: () => {
                resolve();
            },
            fail: (err) => {
                reject(err);
            }
        });
    });
};

// 保存图片到相册
export const saveImageToAlbum = (filePath) => {
    return new Promise((resolve, reject) => {
        uni.saveImageToPhotosAlbum({
            filePath,
            success: () => {
                uni.showToast({
                    title: '保存成功',
                    icon: 'success'
                });
                resolve();
            },
            fail: (err) => {
                uni.showToast({
                    title: '保存失败',
                    icon: 'none'
                });
                reject(err);
            }
        });
    });
};

// 获取图片信息
export const getImageInfo = (src) => {
    return new Promise((resolve, reject) => {
        uni.getImageInfo({
            src,
            success: (res) => {
                resolve(res);
            },
            fail: (err) => {
                reject(err);
            }
        });
    });
};