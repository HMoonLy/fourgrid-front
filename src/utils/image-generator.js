/**
 * 边框和图案静态图片生成工具
 * 用于生成边框和图案的静态图片文件
 */

// 边框颜色列表
export const borderColors = [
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

// 图案类型列表
export const patternTypes = {
    0: { name: '无图案', icons: [] },
    1: { name: '爱心', icons: ['💗', '💖', '💓', '💕', '💞'], color: '#ff8da1' },
    2: { name: '星星', icons: ['⭐', '✨', '🌟', '💫'], color: '#4169e1' },
    3: { name: '气泡', icons: ['🫧', '🔵', '🔹', '💧', '🌊', '💦', '🔷', '🫐'], color: '#00bfff' },
    4: { name: '阳光', icons: ['☀️', '🔆', '🌞', '🌻', '🔅', '💮', '🌈', '🌟'], color: '#ff8c00' },
    5: { name: '少女', icons: ['🦄', '🌈', '💫', '🍭', '🧁', '🎀', '🦋', '✿'], color: '#da70d6' },
    6: { name: '草莓', icons: ['🍓', '🍒', '🍎', '🎂', '🧁', '🍰', '🍧', '🧋'], color: '#ff4d4d' },
    7: { name: '薄荷', icons: ['🌿', '🍃', '🌱', '☘️', '🍀', '🌵', '🌴', '🪴'], color: '#3cb371' },
    8: { name: '海洋', icons: ['🌊', '🔷', '🐬', '🐋', '💙', '🐳', '🐟', '🦈'], color: '#1e90ff' },
    9: { name: '几何', icons: ['◈', '◇', '□', '△', '○', '⬡', '⬢', '⬠'], color: '#000000' },
    10: { name: '线条', icons: ['—', '|', '/', '\\', '〰️', '⚋', '⚊', '‥'], color: '#000000' },
    11: { name: '复古', icons: ['📜', '⌛', '🗝️', '📯', '📝', '🏺', '📓', '📔'], color: '#8b4513' },
    12: { name: '点点', icons: ['•', '⋯', '⁘', '⁙', ':', '··', '∴', '∷'], color: '#333333' },
    13: { name: '花瓣', icons: ['🌸', '🌺', '🌹', '🌷', '💐', '🌻', '🌼', '🏵️'], color: '#ff69b4' },
    14: { name: '音符', icons: ['♪', '♫', '♬', '♩', '♭', '♮', '♯', '🎵'], color: '#9370db' },
    15: { name: '雪花', icons: ['❄️', '❅', '❆', '⛄', '☃️', '⚡', '💨', '☁️'], color: '#87ceeb' },
    16: { name: '蝴蝶', icons: ['🦋', '🐝', '🐞', '🐌', '🦗', '🕷️', '🦂', '🦟'], color: '#9932cc' },
    17: { name: '月亮', icons: ['🌙', '🌛', '🌜', '🌝', '🌚', '✨', '⭐', '🌟'], color: '#ffd700' },
    18: { name: '彩虹', icons: ['🌈', '☁️', '⛅', '🌤️', '🌥️', '🌦️', '🌧️', '⛈️'], color: '#ff6347' },
    19: { name: '猫咪', icons: ['🐱', '🐈', '😺', '😸', '😻', '😽', '🙀', '😿'], color: '#ff8c00' }
};

/**
 * 生成边框图片
 * @param {number} borderIndex - 边框颜色索引
 * @returns {Promise<string>} - 返回边框图片的临时路径
 */
export function generateBorderImage(borderIndex) {
    return new Promise((resolve, reject) => {
        try {
            const canvasId = 'borderCanvas';
            const ctx = uni.createCanvasContext(canvasId);

            // 容器尺寸
            const containerWidth = 500;
            const containerHeight = 1500;
            const borderWidth = 15;
            const radius = 20; // 圆角半径

            // 边框颜色
            let borderColor = '#ff9eb5';
            if (borderColors[borderIndex] && borderColors[borderIndex].color) {
                borderColor = borderColors[borderIndex].color;
            }

            // 清空画布
            ctx.clearRect(0, 0, containerWidth, containerHeight);

            // 绘制边框（带圆角）
            ctx.save();

            // 外圆角矩形（边框色）
            ctx.setFillStyle(borderColor);
            ctx.beginPath();
            ctx.moveTo(0, radius);
            ctx.arcTo(0, 0, radius, 0, radius);
            ctx.lineTo(containerWidth - radius, 0);
            ctx.arcTo(containerWidth, 0, containerWidth, radius, radius);
            ctx.lineTo(containerWidth, containerHeight - radius);
            ctx.arcTo(containerWidth, containerHeight, containerWidth - radius, containerHeight, radius);
            ctx.lineTo(radius, containerHeight);
            ctx.arcTo(0, containerHeight, 0, containerHeight - radius, radius);
            ctx.lineTo(0, radius);
            ctx.fill();

            // 内圆角矩形（白色背景）
            ctx.setFillStyle('#FFFFFF');
            ctx.beginPath();
            ctx.moveTo(borderWidth, borderWidth + radius);
            ctx.arcTo(borderWidth, borderWidth, borderWidth + radius, borderWidth, radius);
            ctx.lineTo(containerWidth - borderWidth - radius, borderWidth);
            ctx.arcTo(containerWidth - borderWidth, borderWidth, containerWidth - borderWidth, borderWidth + radius, radius);
            ctx.lineTo(containerWidth - borderWidth, containerHeight - borderWidth - radius);
            ctx.arcTo(containerWidth - borderWidth, containerHeight - borderWidth, containerWidth - borderWidth - radius, containerHeight - borderWidth, radius);
            ctx.lineTo(borderWidth + radius, containerHeight - borderWidth);
            ctx.arcTo(borderWidth, containerHeight - borderWidth, borderWidth, containerHeight - borderWidth - radius, radius);
            ctx.lineTo(borderWidth, borderWidth + radius);
            ctx.fill();

            ctx.restore();

            // 绘制完成后输出图片
            ctx.draw(false, () => {
                setTimeout(() => {
                    uni.canvasToTempFilePath({
                        canvasId: canvasId,
                        success: (res) => {
                            resolve(res.tempFilePath);
                        },
                        fail: (err) => {
                            console.error('导出边框图片失败:', err);
                            reject(err);
                        }
                    });
                }, 500); // 延迟确保绘制完成
            });
        } catch (error) {
            console.error('生成边框图片失败:', error);
            reject(error);
        }
    });
}

/**
 * 生成图案图片
 * @param {number} patternIndex - 图案类型索引
 * @returns {Promise<string>} - 返回图案图片的临时路径
 */
export function generatePatternImage(patternIndex) {
    return new Promise((resolve, reject) => {
        try {
            // 如果是"无图案"，直接返回空字符串
            if (patternIndex === 0) {
                resolve('');
                return;
            }

            const canvasId = 'patternCanvas';
            const ctx = uni.createCanvasContext(canvasId);

            // 容器尺寸
            const containerWidth = 500;
            const containerHeight = 1500;
            const borderWidth = 15;

            // 图案设置
            const pattern = patternTypes[patternIndex];
            if (!pattern) {
                reject(new Error('无效的图案类型'));
                return;
            }

            // 清空画布
            ctx.clearRect(0, 0, containerWidth, containerHeight);

            // 设置画布透明背景
            ctx.setFillStyle('rgba(0, 0, 0, 0)');
            ctx.fillRect(0, 0, containerWidth, containerHeight);

            // 设置装饰元素属性
            ctx.setFontSize(26);
            ctx.setFillStyle(pattern.color);
            ctx.setTextAlign('center');
            ctx.setTextBaseline('middle');

            const decorSize = 26; // 装饰元素大小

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
            const topSpacing = containerWidth / topBottomCount;
            const leftSpacing = (bottomY - topY) / leftRightCount;

            // 使用固定的随机种子以保证图案的一致性
            let seed = patternIndex * 1000;
            const random = (min, max) => {
                seed = (seed * 9301 + 49297) % 233280;
                return min + (seed / 233280) * (max - min);
            };

            const randomIcon = () => pattern.icons[Math.floor(random(0, pattern.icons.length))];
            const randomOffset = () => random(-5, 5);

            // 顶部边框装饰
            for (let i = 0; i < topBottomCount; i++) {
                const icon = randomIcon();
                ctx.fillText(
                    icon,
                    i * topSpacing + topSpacing / 2 + randomOffset(),
                    topBorderY + randomOffset()
                );
            }

            // 底部边框装饰
            for (let i = 0; i < topBottomCount; i++) {
                const icon = randomIcon();
                ctx.fillText(
                    icon,
                    i * topSpacing + topSpacing / 2 + randomOffset(),
                    bottomBorderY + randomOffset()
                );
            }

            // 左侧边框装饰
            for (let i = 1; i < leftRightCount - 1; i++) {
                const icon = randomIcon();
                ctx.fillText(
                    icon,
                    leftBorderX + randomOffset(),
                    topY + i * leftSpacing + randomOffset()
                );
            }

            // 右侧边框装饰
            for (let i = 1; i < leftRightCount - 1; i++) {
                const icon = randomIcon();
                ctx.fillText(
                    icon,
                    rightBorderX + randomOffset(),
                    topY + i * leftSpacing + randomOffset()
                );
            }

            // 添加四个角落的装饰元素
            const cornerIcon = pattern.icons[0];
            ctx.fillText(cornerIcon, leftBorderX + decorSize, topBorderY + decorSize);
            ctx.fillText(cornerIcon, rightBorderX - decorSize, topBorderY + decorSize);
            ctx.fillText(cornerIcon, leftBorderX + decorSize, bottomBorderY - decorSize);
            ctx.fillText(cornerIcon, rightBorderX - decorSize, bottomBorderY - decorSize);

            // 绘制完成后输出图片
            ctx.draw(false, () => {
                setTimeout(() => {
                    uni.canvasToTempFilePath({
                        canvasId: canvasId,
                        success: (res) => {
                            resolve(res.tempFilePath);
                        },
                        fail: (err) => {
                            console.error('导出图案图片失败:', err);
                            reject(err);
                        }
                    });
                }, 500); // 延迟确保绘制完成
            });
        } catch (error) {
            console.error('生成图案图片失败:', error);
            reject(error);
        }
    });
}

/**
 * 生成所有边框图片
 * @returns {Promise<string[]>} - 返回所有边框图片的临时路径数组
 */
export async function generateAllBorderImages() {
    const borderImages = [];

    for (let i = 0; i < borderColors.length; i++) {
        try {
            const borderImage = await generateBorderImage(i);
            borderImages.push(borderImage);
        } catch (error) {
            console.error(`生成边框图片 ${i} 失败:`, error);
            // 添加一个空字符串作为占位符
            borderImages.push('');
        }
    }

    return borderImages;
}

/**
 * 生成所有图案图片
 * @returns {Promise<string[]>} - 返回所有图案图片的临时路径数组
 */
export async function generateAllPatternImages() {
    const patternImages = [];

    for (let i = 0; i < Object.keys(patternTypes).length; i++) {
        try {
            const patternImage = await generatePatternImage(i);
            patternImages.push(patternImage);
        } catch (error) {
            console.error(`生成图案图片 ${i} 失败:`, error);
            // 添加一个空字符串作为占位符
            patternImages.push('');
        }
    }

    return patternImages;
}