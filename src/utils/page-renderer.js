/**
 * 页面渲染器 - 专用于H5环境下使用html2canvas实现截图
 */
import html2canvas from 'html2canvas';

// #ifdef H5
/**
 * 在H5环境中使用html2canvas渲染页面
 * @param {String} selector - 要截取的元素选择器
 * @param {Number} pixelRatio - 设备像素比
 * @returns {Promise<String>} - 返回图片的base64数据
 */
export async function renderPageToImage(selector, pixelRatio = 2) {
    return new Promise(async(resolve, reject) => {
        try {
            const element = document.querySelector(selector);
            if (!element) {
                reject(new Error(`未找到元素: ${selector}`));
                return;
            }

            // 使用html2canvas渲染页面
            const canvas = await html2canvas(element, {
                scale: pixelRatio,
                useCORS: true,
                logging: false,
                allowTaint: true,
                backgroundColor: null,
                imageTimeout: 15000,
                // 确保能够加载所有资源
                onclone: (documentClone) => {
                    // 处理文档克隆，确保样式被正确复制
                    const targetElement = documentClone.querySelector(selector);
                    if (targetElement) {
                        // 确保所有CSS样式被正确应用
                        Array.from(document.styleSheets).forEach(styleSheet => {
                            try {
                                const rules = styleSheet.cssRules || styleSheet.rules;
                                if (rules) {
                                    const newStyle = document.createElement('style');
                                    Array.from(rules).forEach(rule => {
                                        newStyle.appendChild(document.createTextNode(rule.cssText));
                                    });
                                    documentClone.head.appendChild(newStyle);
                                }
                            } catch (e) {
                                console.warn('无法访问样式表:', e);
                            }
                        });
                    }
                }
            });

            // 导出为图片数据
            const imageData = canvas.toDataURL('image/png');
            resolve(imageData);
        } catch (error) {
            console.error('渲染页面失败:', error);
            reject(error);
        }
    });
}

/**
 * 将base64格式的图片数据转换为Blob对象
 * @param {String} base64Data - base64格式的图片数据
 * @returns {Blob} - 图片的Blob对象
 */
export function dataURLtoBlob(base64Data) {
    const parts = base64Data.split(';base64,');
    const contentType = parts[0].split(':')[1];
    const raw = window.atob(parts[1]);
    const rawLength = raw.length;
    const uInt8Array = new Uint8Array(rawLength);

    for (let i = 0; i < rawLength; ++i) {
        uInt8Array[i] = raw.charCodeAt(i);
    }

    return new Blob([uInt8Array], { type: contentType });
}

/**
 * 将图片保存到本地
 * @param {String} base64Data - base64格式的图片数据
 * @param {String} fileName - 保存的文件名
 */
export function saveImageToLocal(base64Data, fileName = 'fourgrid.png') {
    const blob = dataURLtoBlob(base64Data);
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.style.display = 'none';

    document.body.appendChild(link);
    link.click();

    // 清理
    setTimeout(() => {
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }, 100);
}
// #endif

/**
 * 统一的页面截图保存接口，兼容H5和小程序环境
 * @param {Object} options - 配置选项
 */
export async function capturePageAndSave(options = {}) {
    const { selector = '.grid-container', pixelRatio = 2, fileName = 'fourgrid.png' } = options;

    uni.showLoading({ title: '正在截图...' });

    try {
        // #ifdef H5
        // H5环境下使用html2canvas直接渲染
        const imageData = await renderPageToImage(selector, pixelRatio);
        saveImageToLocal(imageData, fileName);

        uni.showToast({
            title: '已保存到本地',
            icon: 'success'
        });
        // #endif

        // #ifndef H5
        // 小程序环境下使用原生API
        const query = uni.createSelectorQuery();
        query.select(selector)
            .fields({
                node: true,
                size: true,
                rect: true
            }, async(res) => {
                if (!res) {
                    throw new Error(`未找到元素: ${selector}`);
                }

                // 获取元素尺寸
                const width = res.width || 500;
                const height = res.height || 1500;

                // 创建Canvas上下文
                const canvasId = 'captureCanvas';
                const ctx = uni.createCanvasContext(canvasId);

                // 截取当前页面为图片
                const systemInfo = uni.getSystemInfoSync();
                const tempFilePath = await new Promise((resolve, reject) => {
                    uni.canvasToTempFilePath({
                        x: res.left,
                        y: res.top,
                        width: width,
                        height: height,
                        destWidth: width * pixelRatio,
                        destHeight: height * pixelRatio,
                        canvasId: canvasId,
                        success: (result) => {
                            resolve(result.tempFilePath);
                        },
                        fail: (err) => {
                            reject(err);
                        }
                    });
                });

                // 保存到相册
                await new Promise((resolve, reject) => {
                    uni.saveImageToPhotosAlbum({
                        filePath: tempFilePath,
                        success: () => {
                            uni.showToast({
                                title: '已保存到相册',
                                icon: 'success'
                            });
                            resolve();
                        },
                        fail: (err) => {
                            reject(err);
                        }
                    });
                });
            }).exec();
        // #endif
    } catch (error) {
        console.error('截图保存失败:', error);
        uni.showToast({
            title: '截图失败',
            icon: 'none'
        });
    } finally {
        uni.hideLoading();
    }
}