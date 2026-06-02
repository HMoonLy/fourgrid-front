// 图片导出相关工具函数

/**
 * 将Canvas导出为临时文件路径
 * @param {Object} canvas - Canvas对象信息
 * @param {string} canvas.canvasId - Canvas的ID
 * @param {number} canvas.width - Canvas的宽度
 * @param {number} canvas.height - Canvas的高度
 * @param {Object} context - 页面上下文
 * @returns {Promise<string>} 返回临时文件路径
 */
export const canvasToTempFilePath = (canvas, context) => {
    return new Promise((resolve, reject) => {
        uni.canvasToTempFilePath({
            canvasId: canvas.canvasId,
            width: canvas.width,
            height: canvas.height,
            destWidth: 480, // 固定宽度为480，与参考图匹配
            destHeight: 1390, // 固定高度为1390，与参考图匹配
            quality: 1,
            success: (res) => {
                resolve(res.tempFilePath);
            },
            fail: (err) => {
                console.error('导出图片失败:', err);
                reject(err);
            }
        }, context);
    });
};

/**
 * 保存图片到相册并处理授权问题
 * @param {string} filePath - 图片的临时文件路径
 * @returns {Promise<void>}
 */
export const saveImageToAlbum = (filePath) => {
    return new Promise((resolve, reject) => {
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
                console.error('保存失败:', err);

                // 判断是否是授权问题
                if (err.errMsg.indexOf('auth deny') >= 0 || err.errMsg.indexOf('authorize') >= 0) {
                    showAuthModal().then(() => {
                        reject({ type: 'auth', error: err });
                    }).catch(() => {
                        reject({ type: 'cancel', error: err });
                    });
                } else {
                    uni.showToast({
                        title: '保存失败',
                        icon: 'none'
                    });
                    reject({ type: 'error', error: err });
                }
            }
        });
    });
};

/**
 * 显示授权提示对话框
 * @returns {Promise<void>}
 */
export const showAuthModal = () => {
    return new Promise((resolve, reject) => {
        uni.showModal({
            title: '提示',
            content: '需要您授权保存图片到相册',
            confirmText: '去设置',
            cancelText: '取消',
            success: (res) => {
                if (res.confirm) {
                    uni.openSetting({
                        success: (settingRes) => {
                            if (settingRes.authSetting['scope.writePhotosAlbum']) {
                                resolve();
                            } else {
                                reject();
                            }
                        },
                        fail: () => {
                            reject();
                        }
                    });
                } else {
                    reject();
                }
            },
            fail: () => {
                reject();
            }
        });
    });
};

/**
 * 从Canvas绘制并导出四格照片
 * @param {Object} options - 绘制选项
 * @param {Array<string>} options.photos - 四格照片数组
 * @param {number} options.borderColor - 边框颜色索引
 * @param {number} options.patternType - 图案类型索引
 * @param {string} options.timestamp - 时间戳文本
 * @param {Array<number>} options.photoFilters - 照片滤镜设置
 * @param {Object} context - 页面上下文
 * @returns {Promise<string>} 返回生成的图片路径
 */
export const generateGridPhoto = async(options, context) => {
    return new Promise(async(resolve, reject) => {
        try {
            // 1. 创建canvas上下文
            const canvasId = 'photoGridCanvas';

            // 获取canvas上下文
            const ctx = uni.createCanvasContext(canvasId, context);

            // 画布尺寸 - 根据图片信息调整为正确的尺寸
            const containerWidth = 480; // 从380调整到480
            const containerHeight = 1390; // 从800调整到1390，与图片信息匹配

            // 首先清空画布并填充白色背景（确保透明部分显示为白色）
            ctx.clearRect(0, 0, containerWidth, containerHeight);
            ctx.setFillStyle('#FFFFFF');
            ctx.fillRect(0, 0, containerWidth, containerHeight);

            // 2. 绘制背景图片 - 确保背景色正确应用
            const bgPath = `/static/backgrounds/bg-${options.borderColor}.png`;
            ctx.drawImage(bgPath, 0, 0, containerWidth, containerHeight);

            // 3. 绘制边框图片
            const borderPath = `/static/borders/border-${options.borderColor}.png`;
            ctx.drawImage(borderPath, 0, 0, containerWidth, containerHeight);

            // 4. 绘制图案图片（如果有）
            if (options.patternType > 0) {
                const patternPath = `/static/patterns/pattern-${options.patternType}.png`;
                // 仅使用透明度设置来模拟混合效果
                ctx.setGlobalAlpha(0.75);
                ctx.drawImage(patternPath, 0, 0, containerWidth, containerHeight);
                // 恢复默认设置
                ctx.setGlobalAlpha(1.0);
            }

            // 5. 绘制四张照片 - 调整照片布局以匹配新尺寸
            const padding = 30; // 调整内边距
            const photoWidth = containerWidth - (padding * 2); // 照片宽度随画布宽度变化
            const photoHeight = 300; // 增加照片高度，与新的容器高度匹配
            const photoSpacing = 30; // 调整照片间距为正值，与参考图匹配

            // 计算照片位置
            const photoPositions = [
                { x: padding, y: padding },
                { x: padding, y: padding + photoHeight + photoSpacing },
                { x: padding, y: padding + (photoHeight + photoSpacing) * 2 },
                { x: padding, y: padding + (photoHeight + photoSpacing) * 3 }
            ];

            // 绘制每张照片 - 确保照片保持原始宽高比
            for (let i = 0; i < 4; i++) {
                if (options.photos[i]) {
                    try {
                        // 获取原始照片的尺寸信息
                        const imageInfo = await new Promise((resolve, reject) => {
                            uni.getImageInfo({
                                src: options.photos[i],
                                success: resolve,
                                fail: reject
                            });
                        });

                        // 计算原始照片的宽高比
                        const originalRatio = imageInfo.width / imageInfo.height;

                        // 计算绘制尺寸，保持原始宽高比
                        let drawWidth, drawHeight, offsetX = 0,
                            offsetY = 0;

                        // 以照片区域的高度为基准，计算等比例的宽度
                        drawHeight = photoHeight;
                        drawWidth = photoHeight * originalRatio;

                        // 如果计算出的宽度超出了可用宽度，则以宽度为基准重新计算
                        if (drawWidth > photoWidth) {
                            drawWidth = photoWidth;
                            drawHeight = photoWidth / originalRatio;
                            // 垂直居中
                            offsetY = (photoHeight - drawHeight) / 2;
                        } else {
                            // 水平居中
                            offsetX = (photoWidth - drawWidth) / 2;
                        }

                        // 使用计算出的尺寸绘制照片，确保居中显示
                        ctx.drawImage(
                            options.photos[i],
                            photoPositions[i].x + offsetX,
                            photoPositions[i].y + offsetY,
                            drawWidth,
                            drawHeight
                        );

                        // 获取滤镜索引并应用滤镜效果
                        const filterIndex = options.photoFilters[i] || 0;
                        if (filterIndex > 0) {
                            applyFilterToCanvas(
                                ctx,
                                photoPositions[i].x + offsetX,
                                photoPositions[i].y + offsetY,
                                drawWidth,
                                drawHeight,
                                filterIndex
                            );
                        }
                    } catch (err) {
                        console.error('处理照片失败:', err);
                        // 如果获取照片信息失败，使用默认绘制方式
                        ctx.drawImage(options.photos[i], photoPositions[i].x, photoPositions[i].y, photoWidth, photoHeight);

                        // 获取滤镜索引并应用滤镜效果
                        const filterIndex = options.photoFilters[i] || 0;
                        if (filterIndex > 0) {
                            applyFilterToCanvas(ctx, photoPositions[i].x, photoPositions[i].y, photoWidth, photoHeight, filterIndex);
                        }
                    }
                }
            }

            // 6. 绘制时间戳 - 调整时间戳位置
            const timestampY = photoPositions[3].y + photoHeight + 60; // 调整时间戳位置

            ctx.setFillStyle('#666');
            ctx.setFontSize(24); // 稍微增大字体
            ctx.setTextAlign('center');
            ctx.setTextBaseline('middle');
            ctx.fillText(`Picapica ${options.timestamp}`, containerWidth / 2, timestampY);

            // 执行绘制
            ctx.draw(false, () => {
                // 延迟一点时间确保canvas已经绘制完成
                setTimeout(async() => {
                    try {
                        // 导出为图片
                        const tempFilePath = await canvasToTempFilePath({
                            canvasId,
                            width: containerWidth,
                            height: containerHeight
                        }, context);

                        resolve(tempFilePath);
                    } catch (err) {
                        reject(err);
                    }
                }, 500);
            });
        } catch (error) {
            console.error('生成四格照片失败:', error);
            reject(error);
        }
    });
};

/**
 * 应用滤镜效果到Canvas
 * @param {CanvasContext} ctx - Canvas上下文
 * @param {number} x - X坐标
 * @param {number} y - Y坐标
 * @param {number} width - 宽度
 * @param {number} height - 高度
 * @param {number} filterIndex - 滤镜索引
 */
export const applyFilterToCanvas = (ctx, x, y, width, height, filterIndex) => {
    ctx.save();

    // 根据滤镜索引应用不同的效果
    switch (filterIndex) {
        case 1: // 暖阳
            ctx.setGlobalAlpha(0.5);
            ctx.setFillStyle('rgba(255, 200, 100, 0.3)');
            ctx.fillRect(x, y, width, height);
            // 增加额外的暖色调
            ctx.setGlobalAlpha(0.2);
            ctx.setFillStyle('rgba(255, 160, 60, 0.25)');
            ctx.fillRect(x, y, width, height);
            break;
        case 2: // 黑白
            // 使用灰度滤镜模拟黑白效果 - 移除不兼容的混合模式
            ctx.setGlobalAlpha(0.8);
            ctx.setFillStyle('rgba(0, 0, 0, 0.6)');
            ctx.fillRect(x, y, width, height);
            break;
        case 3: // 复古
            ctx.setGlobalAlpha(0.6);
            ctx.setFillStyle('rgba(255, 230, 170, 0.4)');
            ctx.fillRect(x, y, width, height);
            // 添加复古暗角效果
            ctx.setGlobalAlpha(0.3);
            ctx.setFillStyle('rgba(120, 100, 80, 0.3)');
            ctx.fillRect(x, y, width, height);
            break;
        case 4: // 清新
            ctx.setGlobalAlpha(0.3);
            ctx.setFillStyle('rgba(100, 255, 200, 0.25)');
            ctx.fillRect(x, y, width, height);
            // 增加亮度
            ctx.setGlobalAlpha(0.1);
            ctx.setFillStyle('rgba(255, 255, 255, 0.3)');
            ctx.fillRect(x, y, width, height);
            break;
        case 5: // 淡雅
            ctx.setGlobalAlpha(0.3);
            ctx.setFillStyle('rgba(240, 240, 255, 0.4)');
            ctx.fillRect(x, y, width, height);
            break;
        case 6: // 粉嫩
            ctx.setGlobalAlpha(0.4);
            ctx.setFillStyle('rgba(255, 150, 200, 0.3)');
            ctx.fillRect(x, y, width, height);
            // 增加额外的粉色调
            ctx.setGlobalAlpha(0.2);
            ctx.setFillStyle('rgba(255, 200, 220, 0.25)');
            ctx.fillRect(x, y, width, height);
            break;
        case 7: // 冷色
            ctx.setGlobalAlpha(0.4);
            ctx.setFillStyle('rgba(100, 180, 255, 0.3)');
            ctx.fillRect(x, y, width, height);
            // 增加额外的蓝色调
            ctx.setGlobalAlpha(0.2);
            ctx.setFillStyle('rgba(140, 190, 230, 0.25)');
            ctx.fillRect(x, y, width, height);
            break;
        case 8: // 胶片
            ctx.setGlobalAlpha(0.5);
            ctx.setFillStyle('rgba(100, 80, 60, 0.3)');
            ctx.fillRect(x, y, width, height);
            // 增加胶片特有的颗粒感
            ctx.setGlobalAlpha(0.2);
            for (let i = 0; i < 100; i++) {
                const randomX = x + Math.random() * width;
                const randomY = y + Math.random() * height;
                const randomSize = Math.random() * 3 + 1;
                ctx.setFillStyle('rgba(0, 0, 0, 0.1)');
                ctx.fillRect(randomX, randomY, randomSize, randomSize);
            }
            break;
        case 9: // 日系
            ctx.setGlobalAlpha(0.4);
            ctx.setFillStyle('rgba(255, 240, 230, 0.3)');
            ctx.fillRect(x, y, width, height);
            // 增加日系特有的柔和高光
            ctx.setGlobalAlpha(0.1);
            ctx.setFillStyle('rgba(255, 255, 255, 0.3)');
            ctx.fillRect(x, y, width, height);
            break;
        default:
            // 不应用滤镜
            break;
    }

    ctx.restore();
};