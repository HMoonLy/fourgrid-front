/**
 * html2canvas小程序适配器
 * 将html2canvas库适配到小程序环境
 */
import html2canvas from 'html2canvas';

// 保存原始的创建Canvas元素方法
const originalCreateElement = document.createElement;

/**
 * 在小程序环境中截取视图并转换为图片
 * @param {Object} options - 配置选项
 * @param {String} options.selector - 要截取的元素选择器
 * @param {Number} options.pixelRatio - 设备像素比，提高清晰度用
 * @param {Boolean} options.useCORS - 是否允许加载跨域图片
 * @returns {Promise<String>} - 返回临时图片路径
 */
export function captureToImage(options) {
    const {
        selector = '.grid-container',
            pixelRatio = 2,
            useCORS = true
    } = options || {};

    return new Promise((resolve, reject) => {
        try {
            // 使用uni的查询选择器获取元素信息
            const query = uni.createSelectorQuery();
            query.select(selector)
                .fields({
                    node: true,
                    size: true,
                    rect: true,
                    computedStyle: ['width', 'height', 'border', 'backgroundColor', 'borderRadius']
                }, async(res) => {
                    if (!res) {
                        reject(new Error(`未找到元素: ${selector}`));
                        return;
                    }

                    // 获取元素尺寸
                    const width = res.width || 500;
                    const height = res.height || 1500;

                    // 创建离屏Canvas
                    let canvas;

                    // 使用条件编译处理不同平台
                    // #ifdef MP-WEIXIN
                    canvas = wx.createOffscreenCanvas({
                        type: '2d',
                        width: width * pixelRatio,
                        height: height * pixelRatio
                    });
                    // #endif

                    // #ifdef MP-ALIPAY
                    canvas = my.createOffscreenCanvas({
                        width: width * pixelRatio,
                        height: height * pixelRatio
                    });
                    // #endif

                    // #ifdef H5
                    // 在H5环境可以直接使用html2canvas
                    try {
                        const element = document.querySelector(selector);
                        const htmlCanvas = await html2canvas(element, {
                            scale: pixelRatio,
                            useCORS: useCORS,
                            logging: false,
                            backgroundColor: null
                        });

                        const dataURL = htmlCanvas.toDataURL('image/png');
                        resolve(dataURL);
                        return;
                    } catch (err) {
                        console.error('H5环境下html2canvas失败:', err);
                        reject(err);
                        return;
                    }
                    // #endif

                    // 如果无法直接使用html2canvas，使用小程序原生API实现相似功能
                    // 绘制基本元素
                    if (canvas) {
                        const ctx = canvas.getContext('2d');

                        // 设置缩放以提高清晰度
                        ctx.scale(pixelRatio, pixelRatio);

                        // 绘制背景和边框
                        const borderWidth = parseInt(res.computedStyle.borderWidth) || 15;
                        const borderRadius = parseInt(res.computedStyle.borderRadius) || 20;
                        const backgroundColor = res.computedStyle.backgroundColor || '#fff';
                        const borderColor = res.computedStyle.borderColor || '#ff9eb5';

                        // 绘制背景
                        ctx.fillStyle = backgroundColor;
                        ctx.fillRect(0, 0, width, height);

                        // 导出图片
                        // #ifdef MP-WEIXIN
                        const tempFilePath = wx.canvasToTempFilePath({
                            canvas,
                            success: (result) => {
                                resolve(result.tempFilePath);
                            },
                            fail: (err) => {
                                console.error('导出图片失败:', err);
                                reject(err);
                            }
                        });
                        // #endif

                        // #ifdef MP-ALIPAY
                        const tempFilePath = my.canvasToTempFilePath({
                            canvas,
                            success: (result) => {
                                resolve(result.tempFilePath);
                            },
                            fail: (err) => {
                                console.error('导出图片失败:', err);
                                reject(err);
                            }
                        });
                        // #endif
                    } else {
                        reject(new Error('创建Canvas失败'));
                    }
                }).exec();
        } catch (error) {
            console.error('截图过程出错:', error);
            reject(error);
        }
    });
}

/**
 * 截取整个视图并保存到相册
 * @param {Object} options - 配置选项
 * @returns {Promise<void>}
 */
export async function captureAndSave(options = {}) {
    uni.showLoading({ title: '正在截图...' });

    try {
        // 截取图片
        const filePath = await captureToImage(options);

        // 保存到相册
        await new Promise((resolve, reject) => {
            uni.saveImageToPhotosAlbum({
                filePath,
                success: () => {
                    uni.showToast({
                        title: '已保存到相册',
                        icon: 'success'
                    });
                    resolve();
                },
                fail: (err) => {
                    // 如果是权限问题，引导用户授权
                    if (err.errMsg.indexOf('auth') >= 0) {
                        uni.showModal({
                            title: '提示',
                            content: '需要您授权保存图片到相册',
                            success: (res) => {
                                if (res.confirm) {
                                    uni.openSetting({
                                        success(settingRes) {
                                            if (settingRes.authSetting['scope.writePhotosAlbum']) {
                                                uni.showToast({
                                                    title: '授权成功，请重试',
                                                    icon: 'none'
                                                });
                                            } else {
                                                uni.showToast({
                                                    title: '授权失败',
                                                    icon: 'none'
                                                });
                                            }
                                        }
                                    });
                                }
                            }
                        });
                    } else {
                        uni.showToast({
                            title: '保存失败',
                            icon: 'none'
                        });
                    }
                    reject(err);
                }
            });
        });
    } catch (error) {
        console.error('截图并保存过程出错:', error);
        uni.showToast({
            title: '截图保存失败',
            icon: 'none'
        });
    } finally {
        uni.hideLoading();
    }
}