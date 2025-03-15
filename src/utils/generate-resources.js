/**
 * 资源生成工具
 * 用于生成边框和图案图片静态资源
 */

/**
 * 生成所有边框图片
 */
export async function generateAllBorders() {
    // 边框颜色数据
    const borderColors = [
        { name: '粉色', color: '#ff9eb5' },
        { name: '蓝色', color: '#4a7bff' },
        { name: '浅蓝', color: '#47c1ff' },
        { name: '橙色', color: '#ffb347' },
        { name: '紫色', color: '#c490e4' },
        { name: '红色', color: '#ff7c7c' },
        { name: '绿色', color: '#7dd181' },
        { name: '深蓝', color: '#5d9cec' },
        { name: '黑色', color: '#333333' },
        { name: '灰色', color: '#9e9e9e' },
        { name: '咖啡', color: '#a67c52' },
        { name: '银色', color: '#c0c0c0' },
        { name: '金色', color: '#e6c200' },
        { name: '薄荷', color: '#98d8d8' },
        { name: '珊瑚', color: '#ff7f50' },
        { name: '玫红', color: '#ff1493' },
        { name: '青色', color: '#40e0d0' },
        { name: '酒红', color: '#8b0000' },
        { name: '墨绿', color: '#006400' },
        { name: '藏青', color: '#000080' }
    ];

    // 背景颜色映射
    const bgColors = {
        0: '#fff5f7', // 粉色
        1: '#e6f2ff', // 蓝色
        2: '#e6faff', // 浅蓝
        3: '#fff8ee', // 橙色
        4: '#f9f0ff', // 紫色
        5: '#fff0f0', // 红色
        6: '#f0fff4', // 绿色
        7: '#f0f8ff', // 深蓝
        8: '#f8f8f8', // 黑色 - 边框是黑色，但背景应为浅灰色
        9: '#f5f5f5', // 灰色
        10: '#fff8f4', // 咖啡
        11: '#fafafa', // 银色
        12: '#fffcf0', // 金色
        13: '#e0f5f5', // 薄荷
        14: '#fff0eb', // 珊瑚
        15: '#ffe0f0', // 玫红
        16: '#e0ffff', // 青色
        17: '#ffe0e0', // 酒红
        18: '#e0f5e0', // 墨绿
        19: '#e0e0f5' // 藏青
    };

    // 生成每种边框图片
    for (let i = 0; i < borderColors.length; i++) {
        await generateBorderImage(i, borderColors[i].color, bgColors[i]);
    }

    console.log('所有边框图片生成完成');
}

/**
 * 生成所有图案图片
 */
export async function generateAllPatterns() {
    // 图案类型映射
    const patternTypes = {
        0: [], // 无图案
        1: ['💗', '💖', '💓', '💕', '💞'], // 爱心系列
        2: ['⭐', '✨', '🌟', '💫'], // 星星系列
        3: ['🫧', '🔵', '🔹', '💧', '🌊', '💦', '🔷', '🫐'], // 气泡系列
        4: ['☀️', '🔆', '🌞', '🌻', '🔅', '💮', '🌈', '🌟'], // 阳光系列
        5: ['🦄', '🌈', '💫', '🍭', '🧁', '🎀', '🦋', '✿'], // 少女系列
        6: ['🍓', '🍒', '🍎', '🎂', '🧁', '🍰', '🍧', '🧋'], // 草莓系列
        7: ['🌿', '🍃', '🌱', '☘️', '🍀', '🌵', '🌴', '🪴'], // 薄荷系列
        8: ['🌊', '🔷', '🐬', '🐋', '💙', '🐳', '🐟', '🦈'], // 海洋系列
        9: ['◈', '◇', '□', '△', '○', '⬡', '⬢', '⬠'], // 几何系列
        10: ['—', '|', '/', '\\', '〰️', '⚋', '⚊', '‥'], // 线条系列
        11: ['📜', '⌛', '🗝️', '📯', '📝', '🏺', '📓', '📔'], // 复古系列
        12: ['•', '⋯', '⁘', '⁙', ':', '··', '∴', '∷'], // 点点系列
        13: ['🌸', '🌺', '🌹', '🌷', '💐', '🌻', '🌼', '🏵️'], // 花瓣系列
        14: ['♪', '♫', '♬', '♩', '♭', '♮', '♯', '🎵'], // 音符系列
        15: ['❄️', '❅', '❆', '⛄', '☃️', '⚡', '💨', '☁️'], // 雪花系列
        16: ['🦋', '🐝', '🐞', '🐌', '🦗', '🕷️', '🦂', '🦟'], // 蝴蝶系列
        17: ['🌙', '🌛', '🌜', '🌝', '🌚', '✨', '⭐', '🌟'], // 月亮系列
        18: ['🌈', '☁️', '⛅', '🌤️', '🌥️', '🌦️', '🌧️', '⛈️'], // 彩虹系列
        19: ['🐱', '🐈', '😺', '😸', '😻', '😽', '🙀', '😿'] // 猫咪系列
    };

    // 图案颜色映射
    const patternColors = {
        1: '#ff8da1', // 爱心
        2: '#4169e1', // 星星
        3: '#00bfff', // 气泡
        4: '#ff8c00', // 阳光
        5: '#da70d6', // 少女
        6: '#ff4d4d', // 草莓
        7: '#3cb371', // 薄荷
        8: '#1e90ff', // 海洋
        9: '#000000', // 几何
        10: '#000000', // 墨迹
        11: '#333333', // 线条
        12: '#8b4513', // 复古
        13: '#ff69b4', // 花瓣
        14: '#9370db', // 音符
        15: '#87ceeb', // 雪花
        16: '#9932cc', // 蝴蝶
        17: '#ffd700', // 月亮
        18: '#ff6347', // 彩虹
        19: '#ff8c00' // 猫咪
    };

    // 生成每种图案图片
    for (let i = 0; i < 20; i++) {
        const icons = patternTypes[i];
        const color = patternColors[i] || '#000000';
        await generatePatternImage(i, icons, color);
    }

    console.log('所有图案图片生成完成');
}

/**
 * 生成单个边框图片
 * @param {number} index - 边框索引
 * @param {string} borderColor - 边框颜色
 * @param {string} backgroundColor - 背景颜色
 * @returns {Promise<string>} - 图片路径
 */
export function generateBorderImage(index, borderColor, backgroundColor) {
    return new Promise((resolve, reject) => {
        try {
            // 创建Canvas上下文
            const canvasId = 'borderCanvas';
            const ctx = uni.createCanvasContext(canvasId);

            // 容器尺寸
            const containerWidth = 500;
            const containerHeight = 1500;
            const borderWidth = index === 8 ? 20 : 15; // 黑色边框特殊处理
            const borderRadius = 20;

            // 清空画布
            ctx.clearRect(0, 0, containerWidth, containerHeight);

            // 绘制背景
            ctx.setFillStyle(backgroundColor);
            ctx.fillRect(0, 0, containerWidth, containerHeight);

            // 绘制边框
            ctx.setStrokeStyle(borderColor);
            ctx.setLineWidth(borderWidth);
            ctx.beginPath();
            drawRoundRect(ctx, borderWidth / 2, borderWidth / 2, containerWidth - borderWidth, containerHeight - borderWidth, borderRadius);
            ctx.stroke();

            // 导出图片
            ctx.draw(false, () => {
                setTimeout(() => {
                    // 导出为图片
                    uni.canvasToTempFilePath({
                        canvasId,
                        x: 0,
                        y: 0,
                        width: containerWidth,
                        height: containerHeight,
                        destWidth: containerWidth * 2,
                        destHeight: containerHeight * 2,
                        fileType: 'png',
                        quality: 1,
                        success: (res) => {
                            console.log(`边框${index}生成成功:`, res.tempFilePath);

                            // 文件命名
                            const fileName = `border-${index}.png`;

                            // 保存到相册
                            uni.saveImageToPhotosAlbum({
                                filePath: res.tempFilePath,
                                success: () => {
                                    console.log(`边框图片${fileName}已保存到相册`);
                                },
                                fail: (err) => {
                                    console.error(`保存边框图片${fileName}到相册失败:`, err);
                                }
                            });

                            resolve(res.tempFilePath);
                        },
                        fail: (err) => {
                            console.error('导出边框图片失败:', err);
                            reject(err);
                        }
                    });
                }, 300);
            });
        } catch (error) {
            console.error('生成边框图片失败:', error);
            reject(error);
        }
    });
}

/**
 * 生成单个图案图片
 * @param {number} index - 图案索引
 * @param {Array} icons - 图案图标数组
 * @param {string} color - 图案颜色
 * @returns {Promise<string>} - 图片路径
 */
export function generatePatternImage(index, icons, color) {
    return new Promise((resolve, reject) => {
        try {
            // 如果是"无图案"，直接返回空图片
            if (index === 0 || !icons || icons.length === 0) {
                console.log('无图案，跳过生成');
                resolve('');
                return;
            }

            // 创建Canvas上下文
            const canvasId = 'patternCanvas';
            const ctx = uni.createCanvasContext(canvasId);

            // 容器尺寸
            const containerWidth = 500;
            const containerHeight = 1500;
            const borderWidth = 15;
            const decorSize = 26; // 装饰元素大小

            // 清空画布并设置透明背景
            ctx.clearRect(0, 0, containerWidth, containerHeight);

            // 计算边框上的位置
            const topBorderY = borderWidth / 2;
            const bottomBorderY = containerHeight - borderWidth / 2;
            const leftBorderX = borderWidth / 2;
            const rightBorderX = containerWidth - borderWidth / 2;

            // 计算可用分布区域的边界
            const topY = 120; // 从容器顶部开始
            const bottomY = containerHeight - 60; // 为时间戳预留空间

            // 边框上分布装饰元素
            const topBottomCount = 8; // 顶部和底部每边的装饰元素数量
            const leftRightCount = 22; // 左侧和右侧每边的装饰元素数量

            // 计算间距
            const topSpacing = (containerWidth - borderWidth) / (topBottomCount - 1);
            const leftSpacing = (containerHeight - topY - borderWidth) / (leftRightCount - 1);

            // 设置字体和颜色
            ctx.setFontSize(decorSize);
            ctx.setFillStyle(color);
            ctx.setTextAlign('center');
            ctx.setTextBaseline('middle');

            // 顶部边框装饰
            for (let i = 0; i < topBottomCount; i++) {
                const icon = icons[Math.floor(Math.random() * icons.length)];
                const x = borderWidth + (i * topSpacing);
                const y = topBorderY;
                ctx.fillText(icon, x, y);
            }

            // 底部边框装饰
            for (let i = 0; i < topBottomCount; i++) {
                const icon = icons[Math.floor(Math.random() * icons.length)];
                const x = borderWidth + (i * topSpacing);
                const y = bottomBorderY;
                ctx.fillText(icon, x, y);
            }

            // 左侧边框装饰
            for (let i = 0; i < leftRightCount; i++) {
                const icon = icons[Math.floor(Math.random() * icons.length)];
                const x = leftBorderX;
                const y = topY + (i * leftSpacing);
                ctx.fillText(icon, x, y);
            }

            // 右侧边框装饰
            for (let i = 0; i < leftRightCount; i++) {
                const icon = icons[Math.floor(Math.random() * icons.length)];
                const x = rightBorderX;
                const y = topY + (i * leftSpacing);
                ctx.fillText(icon, x, y);
            }

            // 添加四个角落的装饰元素
            const cornerIcon = icons[0];
            ctx.fillText(cornerIcon, leftBorderX + decorSize, topBorderY + decorSize);
            ctx.fillText(cornerIcon, rightBorderX - decorSize, topBorderY + decorSize);
            ctx.fillText(cornerIcon, leftBorderX + decorSize, bottomBorderY - decorSize);
            ctx.fillText(cornerIcon, rightBorderX - decorSize, bottomBorderY - decorSize);

            // 导出图片
            ctx.draw(false, () => {
                setTimeout(() => {
                    // 导出为图片
                    uni.canvasToTempFilePath({
                        canvasId,
                        x: 0,
                        y: 0,
                        width: containerWidth,
                        height: containerHeight,
                        destWidth: containerWidth * 2,
                        destHeight: containerHeight * 2,
                        fileType: 'png',
                        quality: 1,
                        success: (res) => {
                            console.log(`图案${index}生成成功:`, res.tempFilePath);

                            // 文件命名
                            const fileName = `pattern-${index}.png`;

                            // 保存到相册
                            uni.saveImageToPhotosAlbum({
                                filePath: res.tempFilePath,
                                success: () => {
                                    console.log(`图案图片${fileName}已保存到相册`);
                                },
                                fail: (err) => {
                                    console.error(`保存图案图片${fileName}到相册失败:`, err);
                                }
                            });

                            resolve(res.tempFilePath);
                        },
                        fail: (err) => {
                            console.error('导出图案图片失败:', err);
                            reject(err);
                        }
                    });
                }, 300);
            });
        } catch (error) {
            console.error('生成图案图片失败:', error);
            reject(error);
        }
    });
}

/**
 * 生成单个背景图片
 * @param {number} index - 背景索引
 * @param {string} backgroundColor - 背景颜色
 * @returns {Promise<string>} - 图片路径
 */
export function generateBackgroundImage(index, backgroundColor) {
    return new Promise((resolve, reject) => {
        try {
            // 创建Canvas上下文
            const canvasId = 'bgCanvas';
            const ctx = uni.createCanvasContext(canvasId);

            // 容器尺寸
            const containerWidth = 500;
            const containerHeight = 1500;

            // 清空画布
            ctx.clearRect(0, 0, containerWidth, containerHeight);

            // 绘制背景色
            ctx.setFillStyle(backgroundColor);
            ctx.fillRect(0, 0, containerWidth, containerHeight);

            // 导出图片
            ctx.draw(false, () => {
                setTimeout(() => {
                    uni.canvasToTempFilePath({
                        canvasId,
                        fileType: 'png',
                        quality: 1,
                        success: (res) => {
                            console.log(`背景${index}生成成功:`, res.tempFilePath);

                            // 文件命名
                            const fileName = `bg-${index}.png`;

                            // 保存到相册
                            uni.saveImageToPhotosAlbum({
                                filePath: res.tempFilePath,
                                success: () => {
                                    console.log(`背景图片${fileName}已保存到相册`);
                                },
                                fail: (err) => {
                                    console.error(`保存背景图片${fileName}到相册失败:`, err);
                                }
                            });

                            resolve(res.tempFilePath);
                        },
                        fail: (err) => {
                            console.error('导出背景图片失败:', err);
                            reject(err);
                        }
                    });
                }, 300);
            });
        } catch (error) {
            console.error('生成背景图片失败:', error);
            reject(error);
        }
    });
}

/**
 * 辅助函数：绘制圆角矩形路径
 */
function drawRoundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    // 左上角
    ctx.arc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5);
    // 上边
    ctx.lineTo(x + width - radius, y);
    // 右上角
    ctx.arc(x + width - radius, y + radius, radius, Math.PI * 1.5, Math.PI * 2);
    // 右边
    ctx.lineTo(x + width, y + height - radius);
    // 右下角
    ctx.arc(x + width - radius, y + height - radius, radius, 0, Math.PI * 0.5);
    // 下边
    ctx.lineTo(x + radius, y + height);
    // 左下角
    ctx.arc(x + radius, y + height - radius, radius, Math.PI * 0.5, Math.PI);
    // 左边
    ctx.lineTo(x, y + radius);
    // 闭合路径
    ctx.closePath();
}