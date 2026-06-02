// 图片导出相关工具函数
import { getPhotoFilterAdjustments, normalizePhotoFilterIndex } from './photo-filters';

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

const toNumber = (value, fallback) => {
    const number = Number(value);
    return isFinite(number) ? number : fallback;
};

const clampColor = (value) => Math.max(0, Math.min(255, Math.round(value)));

const applyBrightness = (color, amount = 1) => color * amount;

const applyContrast = (color, amount = 1) => ((color - 128) * amount) + 128;

const applySaturation = (pixel, amount = 1) => {
    const gray = (pixel.r * 0.299) + (pixel.g * 0.587) + (pixel.b * 0.114);
    return {
        r: gray + ((pixel.r - gray) * amount),
        g: gray + ((pixel.g - gray) * amount),
        b: gray + ((pixel.b - gray) * amount)
    };
};

const applySepia = (pixel, amount = 1) => {
    const sepia = {
        r: (pixel.r * 0.393) + (pixel.g * 0.769) + (pixel.b * 0.189),
        g: (pixel.r * 0.349) + (pixel.g * 0.686) + (pixel.b * 0.168),
        b: (pixel.r * 0.272) + (pixel.g * 0.534) + (pixel.b * 0.131)
    };

    return {
        r: pixel.r + ((sepia.r - pixel.r) * amount),
        g: pixel.g + ((sepia.g - pixel.g) * amount),
        b: pixel.b + ((sepia.b - pixel.b) * amount)
    };
};

const applyGrayscale = (pixel, amount = 1) => {
    const gray = (pixel.r * 0.299) + (pixel.g * 0.587) + (pixel.b * 0.114);
    return {
        r: pixel.r + ((gray - pixel.r) * amount),
        g: pixel.g + ((gray - pixel.g) * amount),
        b: pixel.b + ((gray - pixel.b) * amount)
    };
};

const applyHueRotate = (pixel, degrees = 0) => {
    const radians = (degrees * Math.PI) / 180;
    const cos = Math.cos(radians);
    const sin = Math.sin(radians);

    return {
        r: pixel.r * (0.213 + (0.787 * cos) - (0.213 * sin)) +
            pixel.g * (0.715 - (0.715 * cos) - (0.715 * sin)) +
            pixel.b * (0.072 - (0.072 * cos) + (0.928 * sin)),
        g: pixel.r * (0.213 - (0.213 * cos) + (0.143 * sin)) +
            pixel.g * (0.715 + (0.285 * cos) + (0.140 * sin)) +
            pixel.b * (0.072 - (0.072 * cos) - (0.283 * sin)),
        b: pixel.r * (0.213 - (0.213 * cos) - (0.787 * sin)) +
            pixel.g * (0.715 - (0.715 * cos) + (0.715 * sin)) +
            pixel.b * (0.072 + (0.928 * cos) + (0.072 * sin))
    };
};

const applyPixelAdjustments = (pixel, adjustments) => {
    let next = { ...pixel };

    if (adjustments.grayscale) {
        next = applyGrayscale(next, adjustments.grayscale);
    }
    if (adjustments.sepia) {
        next = applySepia(next, adjustments.sepia);
    }
    if (adjustments.saturate) {
        next = applySaturation(next, adjustments.saturate);
    }
    if (adjustments.hueRotate) {
        next = applyHueRotate(next, adjustments.hueRotate);
    }
    if (adjustments.brightness) {
        next.r = applyBrightness(next.r, adjustments.brightness);
        next.g = applyBrightness(next.g, adjustments.brightness);
        next.b = applyBrightness(next.b, adjustments.brightness);
    }
    if (adjustments.contrast) {
        next.r = applyContrast(next.r, adjustments.contrast);
        next.g = applyContrast(next.g, adjustments.contrast);
        next.b = applyContrast(next.b, adjustments.contrast);
    }

    return {
        r: clampColor(next.r),
        g: clampColor(next.g),
        b: clampColor(next.b)
    };
};

const waitForCanvasDraw = (ctx, context, reserve = true) => {
    return new Promise((resolve) => {
        ctx.draw(reserve, () => {
            setTimeout(resolve, 60);
        }, context);
    });
};

const normalizeCanvasRegion = (x, y, width, height) => {
    return {
        x: Math.max(0, Math.round(x)),
        y: Math.max(0, Math.round(y)),
        width: Math.max(1, Math.round(width)),
        height: Math.max(1, Math.round(height))
    };
};

const getCanvasImageData = (canvasId, region, context) => {
    return new Promise((resolve, reject) => {
        uni.canvasGetImageData({
            canvasId,
            x: region.x,
            y: region.y,
            width: region.width,
            height: region.height,
            success: resolve,
            fail: reject
        }, context);
    });
};

const putCanvasImageData = (canvasId, region, data, context) => {
    return new Promise((resolve, reject) => {
        uni.canvasPutImageData({
            canvasId,
            x: region.x,
            y: region.y,
            width: region.width,
            height: region.height,
            data,
            success: resolve,
            fail: reject
        }, context);
    });
};

const applyFilterToImageData = (imageData, filterIndex) => {
    const adjustments = getPhotoFilterAdjustments(filterIndex);
    const data = imageData.data;

    for (let i = 0; i < data.length; i += 4) {
        const next = applyPixelAdjustments({
            r: data[i],
            g: data[i + 1],
            b: data[i + 2]
        }, adjustments);

        data[i] = next.r;
        data[i + 1] = next.g;
        data[i + 2] = next.b;
    }

    return data;
};

const drawImageCover = (ctx, imagePath, imageInfo, x, y, width, height) => {
    const sourceWidth = imageInfo.width;
    const sourceHeight = imageInfo.height;
    const sourceRatio = sourceWidth / sourceHeight;
    const targetRatio = width / height;

    let drawWidth = width;
    let drawHeight = height;
    let drawX = x;
    let drawY = y;

    if (sourceRatio > targetRatio) {
        drawHeight = height;
        drawWidth = height * sourceRatio;
        drawX = x - ((drawWidth - width) / 2);
    } else {
        drawWidth = width;
        drawHeight = width / sourceRatio;
        drawY = y - ((drawHeight - height) / 2);
    }

    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, width, height);
    ctx.clip();
    ctx.drawImage(imagePath, drawX, drawY, drawWidth, drawHeight);
    ctx.restore();
};

const getPhotoLayout = (layout, containerWidth) => {
    const padding = 28;
    const innerWidth = containerWidth - (padding * 2);

    if (layout === 'grid' || layout === 'twoByTwo') {
        const gap = 20;
        const size = (innerWidth - gap) / 2;
        return {
            positions: [
                { x: padding, y: padding, width: size, height: size },
                { x: padding + size + gap, y: padding, width: size, height: size },
                { x: padding, y: padding + size + gap, width: size, height: size },
                { x: padding + size + gap, y: padding + size + gap, width: size, height: size }
            ],
            timestampY: padding + (size * 2) + gap + 60
        };
    }

    if (layout === 'horizontal') {
        const gap = 10;
        const width = (innerWidth - (gap * 3)) / 4;
        const height = 300;
        return {
            positions: [0, 1, 2, 3].map(index => ({
                x: padding + ((width + gap) * index),
                y: padding,
                width,
                height
            })),
            timestampY: padding + height + 60
        };
    }

    if (layout === 'threeAndOne') {
        const gap = 20;
        const smallSize = (innerWidth - gap) / 2;
        return {
            positions: [
                { x: padding, y: padding, width: smallSize, height: (smallSize * 2) + gap },
                { x: padding + smallSize + gap, y: padding, width: smallSize, height: smallSize },
                { x: padding + smallSize + gap, y: padding + smallSize + gap, width: smallSize, height: smallSize },
                { x: padding, y: padding + (smallSize * 2) + (gap * 2), width: innerWidth, height: smallSize }
            ],
            timestampY: padding + (smallSize * 3) + (gap * 2) + 60
        };
    }

    const photoHeight = 286;
    const photoSpacing = 26;
    return {
        positions: [0, 1, 2, 3].map(index => ({
            x: padding,
            y: padding + ((photoHeight + photoSpacing) * index),
            width: innerWidth,
            height: photoHeight
        })),
        timestampY: padding + ((photoHeight + photoSpacing) * 3) + photoHeight + 60
    };
};

const drawStickerOverlays = (ctx, stickers = []) => {
    stickers.forEach(sticker => {
        const imageUrl = sticker.imageUrl || sticker.url || sticker.src;
        if (!imageUrl) return;

        const size = toNumber(sticker.size, 100);
        const x = toNumber(sticker.x, 150);
        const y = toNumber(sticker.y, 150);
        const scale = toNumber(sticker.scale, 1);
        const rotate = toNumber(sticker.rotate, 0);

        ctx.save();
        ctx.translate(x + size / 2, y + size / 2);
        ctx.rotate((rotate * Math.PI) / 180);
        ctx.scale(scale, scale);
        ctx.drawImage(imageUrl, -size / 2, -size / 2, size, size);
        ctx.restore();
    });
};

const drawTextOverlays = (ctx, texts = []) => {
    texts.forEach(text => {
        if (!text.content) return;

        const x = toNumber(text.x, 150);
        const y = toNumber(text.y, 150);
        const scale = toNumber(text.scale, 1);
        const rotate = toNumber(text.rotate, 0);

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate((rotate * Math.PI) / 180);
        ctx.scale(scale, scale);
        ctx.setFillStyle(text.color || '#ffffff');
        ctx.setFontSize(toNumber(text.size, 24));
        ctx.setTextAlign('left');
        ctx.setTextBaseline('top');
        ctx.fillText(String(text.content), 0, 0);
        ctx.restore();
    });
};

const drawPaper = (ctx, width, height, backgroundColor) => {
    ctx.setFillStyle(backgroundColor || '#fff5f7');
    ctx.fillRect(0, 0, width, height);
};

const drawCoolBoothBackground = (ctx, width, height) => {
    ctx.save();
    ctx.setFillStyle('#101010');
    ctx.fillRect(0, 0, 30, height);
    ctx.fillRect(width - 24, 0, 24, height);
    ctx.fillRect(0, height - 120, 140, 120);
    ctx.restore();

    ctx.save();
    ctx.setGlobalAlpha(0.22);
    ctx.setFillStyle('#ffffff');
    for (let i = 0; i < 22; i++) {
        const x = (i % 2 === 0) ? 8 + ((i * 7) % 18) : width - 20 + ((i * 5) % 12);
        const y = 42 + (i * 58);
        ctx.fillRect(x, y, 2, 38);
    }
    ctx.restore();
};

const drawCoolBoothForeground = (ctx, width, height) => {
    ctx.save();
    ctx.setFillStyle('#101010');
    ctx.setTextBaseline('middle');

    ctx.setFontSize(28);
    ctx.setTextAlign('left');
    ctx.fillText('cool', width - 96, 76);
    ctx.fillText('cute', 34, 402);
    ctx.fillText('smile :)', 34, height - 112);

    ctx.setFontSize(40);
    ctx.fillText('★', 34, 54);
    ctx.fillText('✦', width - 56, 724);
    ctx.setFontSize(54);
    ctx.fillText('+', 24, height - 72);

    ctx.setFontSize(44);
    ctx.fillText('FourGrid', 58, height - 36);
    ctx.restore();
};

const drawTimestamp = (ctx, width, height, timestamp) => {
    ctx.save();
    ctx.setFillStyle('#ffd84a');
    ctx.setFontSize(24);
    ctx.setTextAlign('right');
    ctx.setTextBaseline('middle');
    ctx.fillText(String(timestamp || ''), width - 30, height - 34);
    ctx.restore();
};

/**
 * 从Canvas绘制并导出四格照片
 * @param {Object} options - 绘制选项
 * @param {Array<string>} options.photos - 四格照片数组
 * @param {number} options.patternType - 图案类型索引
 * @param {string} options.timestamp - 时间戳文本
 * @param {Array<number>} options.photoFilters - 照片滤镜设置
 * @param {Array<Object>} options.stickers - 贴纸叠加层
 * @param {Array<Object>} options.texts - 文字叠加层
 * @param {string} options.layout - 照片布局类型
 * @param {string} options.backgroundColor - 背景颜色值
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
            drawPaper(ctx, containerWidth, containerHeight, options.backgroundColor);

            // 4. 绘制图案图片（如果有）
            if (options.patternType === 1) {
                drawCoolBoothBackground(ctx, containerWidth, containerHeight);
            } else if (options.patternType > 0) {
                const patternPath = `/static/patterns/pattern-${options.patternType}.png`;
                // 仅使用透明度设置来模拟混合效果
                ctx.setGlobalAlpha(0.75);
                ctx.drawImage(patternPath, 0, 0, containerWidth, containerHeight);
                // 恢复默认设置
                ctx.setGlobalAlpha(1.0);
            }

            // 5. 绘制四张照片
            const layout = getPhotoLayout(options.layout || 'vertical', containerWidth);
            const photoPositions = layout.positions;

            // 绘制每张照片 - 确保照片保持原始宽高比
            for (let i = 0; i < 4; i++) {
                if (options.photos[i]) {
                    const photoPosition = photoPositions[i];
                    const photoWidth = photoPosition.width;
                    const photoHeight = photoPosition.height;

                    try {
                        // 获取原始照片的尺寸信息
                        const imageInfo = await new Promise((resolve, reject) => {
                            uni.getImageInfo({
                                src: options.photos[i],
                                success: resolve,
                                fail: reject
                            });
                        });

                        drawImageCover(
                            ctx,
                            options.photos[i],
                            imageInfo,
                            photoPosition.x,
                            photoPosition.y,
                            photoWidth,
                            photoHeight
                        );

                        // 获取滤镜索引并应用滤镜效果
                        const filterIndex = normalizePhotoFilterIndex(options.photoFilters[i] || 0);
                        if (filterIndex > 0) {
                            await waitForCanvasDraw(ctx, context, true);
                            const applied = await applyFilterToCanvas(
                                canvasId,
                                context,
                                photoPosition.x,
                                photoPosition.y,
                                photoWidth,
                                photoHeight,
                                filterIndex
                            );
                            if (!applied) {
                                drawFilterOverlay(ctx, photoPosition.x, photoPosition.y, photoWidth, photoHeight, filterIndex);
                            }
                        }
                    } catch (err) {
                        console.error('处理照片失败:', err);
                        // 如果获取照片信息失败，使用默认绘制方式
                        ctx.drawImage(options.photos[i], photoPosition.x, photoPosition.y, photoWidth, photoHeight);

                        // 获取滤镜索引并应用滤镜效果
                        const filterIndex = normalizePhotoFilterIndex(options.photoFilters[i] || 0);
                        if (filterIndex > 0) {
                            await waitForCanvasDraw(ctx, context, true);
                            const applied = await applyFilterToCanvas(
                                canvasId,
                                context,
                                photoPosition.x,
                                photoPosition.y,
                                photoWidth,
                                photoHeight,
                                filterIndex
                            );
                            if (!applied) {
                                drawFilterOverlay(ctx, photoPosition.x, photoPosition.y, photoWidth, photoHeight, filterIndex);
                            }
                        }
                    }
                }
            }

            drawStickerOverlays(ctx, options.stickers || []);
            drawTextOverlays(ctx, options.texts || []);

            if (options.patternType === 1) {
                drawCoolBoothForeground(ctx, containerWidth, containerHeight);
            }

            drawTimestamp(ctx, containerWidth, containerHeight, options.timestamp);

            // 执行绘制
            ctx.draw(true, () => {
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

const drawFilterOverlay = (ctx, x, y, width, height, filterIndex) => {
    ctx.save();

    switch (filterIndex) {
        case 1: // 暖阳
            ctx.setGlobalAlpha(0.22);
            ctx.setFillStyle('rgba(255, 205, 120, 0.45)');
            ctx.fillRect(x, y, width, height);
            break;
        case 2: // 黑白
            ctx.setGlobalAlpha(0.18);
            ctx.setFillStyle('rgba(120, 120, 120, 0.6)');
            ctx.fillRect(x, y, width, height);
            break;
        case 3: // 复古
            ctx.setGlobalAlpha(0.26);
            ctx.setFillStyle('rgba(210, 160, 95, 0.5)');
            ctx.fillRect(x, y, width, height);
            break;
        case 4: // 清新
            ctx.setGlobalAlpha(0.16);
            ctx.setFillStyle('rgba(180, 255, 230, 0.45)');
            ctx.fillRect(x, y, width, height);
            break;
        case 5: // 淡雅
            ctx.setGlobalAlpha(0.18);
            ctx.setFillStyle('rgba(245, 235, 255, 0.45)');
            ctx.fillRect(x, y, width, height);
            break;
        case 6: // 粉嫩
            ctx.setGlobalAlpha(0.2);
            ctx.setFillStyle('rgba(255, 170, 215, 0.45)');
            ctx.fillRect(x, y, width, height);
            break;
        case 7: // 冷色
            ctx.setGlobalAlpha(0.2);
            ctx.setFillStyle('rgba(120, 185, 255, 0.45)');
            ctx.fillRect(x, y, width, height);
            break;
        case 8: // 胶片
            ctx.setGlobalAlpha(0.2);
            ctx.setFillStyle('rgba(105, 80, 60, 0.45)');
            ctx.fillRect(x, y, width, height);
            ctx.setGlobalAlpha(0.12);
            for (let i = 0; i < 100; i++) {
                const randomX = x + Math.random() * width;
                const randomY = y + Math.random() * height;
                const randomSize = Math.random() * 3 + 1;
                ctx.setFillStyle('rgba(0, 0, 0, 0.1)');
                ctx.fillRect(randomX, randomY, randomSize, randomSize);
            }
            break;
        case 9: // 日系
            ctx.setGlobalAlpha(0.18);
            ctx.setFillStyle('rgba(255, 245, 235, 0.55)');
            ctx.fillRect(x, y, width, height);
            break;
        default:
            break;
    }

    ctx.restore();
};

/**
 * 应用滤镜效果到Canvas像素数据
 * @param {string} canvasId - Canvas ID
 * @param {Object} context - 页面上下文
 * @param {number} x - X坐标
 * @param {number} y - Y坐标
 * @param {number} width - 宽度
 * @param {number} height - 高度
 * @param {number} filterIndex - 滤镜索引
 * @returns {Promise<boolean>} 是否成功写入像素滤镜
 */
export const applyFilterToCanvas = async(canvasId, context, x, y, width, height, filterIndex) => {
    const normalizedIndex = normalizePhotoFilterIndex(filterIndex);
    if (normalizedIndex === 0) {
        return true;
    }

    try {
        const region = normalizeCanvasRegion(x, y, width, height);
        const imageData = await getCanvasImageData(canvasId, region, context);
        const data = applyFilterToImageData(imageData, normalizedIndex);
        await putCanvasImageData(canvasId, region, data, context);
        return true;
    } catch (error) {
        console.error('应用像素滤镜失败，使用降级滤镜:', error);
        return false;
    }
};
