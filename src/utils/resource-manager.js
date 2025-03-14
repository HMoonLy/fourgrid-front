/**
 * 资源管理器
 * 用于缓存和管理静态图片资源
 */

import {
    generateBorderImage,
    generatePatternImage,
    generateAllBorderImages,
    generateAllPatternImages
} from './image-generator';

class ResourceManager {
    constructor() {
        // 资源缓存
        this.resources = {
            borders: Array(20).fill(''), // 20种边框颜色
            patterns: Array(20).fill(''), // 20种图案类型
            hasInitialized: false,
            isInitializing: false
        };

        // 超时控制
        this.initTimeout = null;
    }

    /**
     * 初始化资源
     * @param {boolean} loadAll - 是否加载所有资源，默认为false，只加载常用资源
     * @returns {Promise<void>}
     */
    async initialize(loadAll = false) {
        // 如果已经初始化完成，直接返回
        if (this.resources.hasInitialized) {
            console.log('资源管理器已初始化');
            return;
        }

        // 如果正在初始化，避免重复初始化
        if (this.resources.isInitializing) {
            console.log('资源管理器正在初始化中...');
            return;
        }

        try {
            console.log('开始初始化资源管理器...');
            this.resources.isInitializing = true;

            // 显示加载提示，最多等待30秒
            uni.showLoading({
                title: '加载资源中...',
                mask: true
            });

            // 设置超时处理
            this.initTimeout = setTimeout(() => {
                console.warn('资源初始化超时，已自动中止');
                uni.hideLoading();
                uni.showToast({
                    title: '资源加载超时，将在使用时再加载',
                    icon: 'none',
                    duration: 2000
                });

                // 标记为已初始化，但使用时会按需加载
                this.resources.hasInitialized = true;
                this.resources.isInitializing = false;
            }, 30000); // 30秒超时

            // 从本地存储加载资源
            await this.loadResourcesFromStorage();

            // 根据loadAll参数决定加载策略
            if (loadAll) {
                // 全量加载模式
                await this.loadAllResources();
            } else {
                // 按需加载模式 - 只预加载前5种常用边框和图案
                await this.loadCommonResources();
            }

            // 清除超时定时器
            if (this.initTimeout) {
                clearTimeout(this.initTimeout);
                this.initTimeout = null;
            }

            this.resources.hasInitialized = true;
            this.resources.isInitializing = false;
            console.log('资源管理器初始化完成');

            uni.hideLoading();
            uni.showToast({
                title: '资源加载完成',
                icon: 'success',
                duration: 1500
            });
        } catch (error) {
            // 清除超时定时器
            if (this.initTimeout) {
                clearTimeout(this.initTimeout);
                this.initTimeout = null;
            }

            this.resources.isInitializing = false;
            uni.hideLoading();
            console.error('资源管理器初始化失败:', error);

            // 显示错误提示
            uni.showToast({
                title: '资源加载失败，将在使用时再加载',
                icon: 'none',
                duration: 2000
            });
        }
    }

    /**
     * 加载所有资源
     * @returns {Promise<void>}
     */
    async loadAllResources() {
        // 检查是否缺失资源
        const missingBorders = this.resources.borders.some(item => !item);
        const missingPatterns = this.resources.patterns.some((item, index) => index > 0 && !item);

        if (missingBorders || missingPatterns) {
            console.log('检测到资源缺失，重新生成资源...');

            if (missingBorders) {
                // 生成所有边框图片
                this.resources.borders = await generateAllBorderImages();
                // 保存到存储
                uni.setStorageSync('borderImages', this.resources.borders);
            }

            if (missingPatterns) {
                // 生成所有图案图片
                this.resources.patterns = await generateAllPatternImages();
                // 保存到存储
                uni.setStorageSync('patternImages', this.resources.patterns);
            }
        }
    }

    /**
     * 只加载常用资源（前5种）
     * @returns {Promise<void>}
     */
    async loadCommonResources() {
        const commonBorderCount = 5; // 只加载前5种常用边框
        const commonPatternCount = 5; // 只加载前5种常用图案

        // 加载常用边框
        for (let i = 0; i < commonBorderCount; i++) {
            if (!this.resources.borders[i]) {
                try {
                    this.resources.borders[i] = await generateBorderImage(i);
                } catch (error) {
                    console.error(`生成边框图片 ${i} 失败:`, error);
                }
            }
        }

        // 加载常用图案
        for (let i = 0; i < commonPatternCount; i++) {
            if (i > 0 && !this.resources.patterns[i]) {
                try {
                    this.resources.patterns[i] = await generatePatternImage(i);
                } catch (error) {
                    console.error(`生成图案图片 ${i} 失败:`, error);
                }
            }
        }

        // 保存到存储
        uni.setStorageSync('borderImages', this.resources.borders);
        uni.setStorageSync('patternImages', this.resources.patterns);
    }

    /**
     * 从本地存储加载资源
     * @returns {Promise<void>}
     */
    async loadResourcesFromStorage() {
        // 从本地存储加载边框图片
        const borderImages = uni.getStorageSync('borderImages');
        if (borderImages && Array.isArray(borderImages)) {
            this.resources.borders = borderImages;
            console.log('从本地存储加载边框图片成功');
        }

        // 从本地存储加载图案图片
        const patternImages = uni.getStorageSync('patternImages');
        if (patternImages && Array.isArray(patternImages)) {
            this.resources.patterns = patternImages;
            console.log('从本地存储加载图案图片成功');
        }
    }

    /**
     * 获取边框图片
     * @param {number} index - 边框索引
     * @returns {Promise<string>} - 返回边框图片的临时路径
     */
    async getBorderImage(index) {
        // 确保索引在有效范围内
        const validIndex = Math.max(0, Math.min(19, index));

        // 如果缓存中没有该边框图片，则生成
        if (!this.resources.borders[validIndex]) {
            console.log(`缓存中没有边框图片 ${validIndex}，正在生成...`);

            // 显示小型加载提示
            uni.showLoading({
                title: '生成资源中...',
                mask: true
            });

            try {
                this.resources.borders[validIndex] = await generateBorderImage(validIndex);
                // 更新存储
                uni.setStorageSync('borderImages', this.resources.borders);
                uni.hideLoading();
            } catch (error) {
                uni.hideLoading();
                console.error(`生成边框图片 ${validIndex} 失败:`, error);
                // 返回默认边框图片
                return this.resources.borders[0] || '';
            }
        }

        return this.resources.borders[validIndex];
    }

    /**
     * 获取图案图片
     * @param {number} index - 图案索引
     * @returns {Promise<string>} - 返回图案图片的临时路径
     */
    async getPatternImage(index) {
        // 如果是"无图案"，直接返回空字符串
        if (index === 0) {
            return '';
        }

        // 确保索引在有效范围内
        const validIndex = Math.max(0, Math.min(19, index));

        // 如果缓存中没有该图案图片，则生成
        if (!this.resources.patterns[validIndex]) {
            console.log(`缓存中没有图案图片 ${validIndex}，正在生成...`);

            // 显示小型加载提示
            uni.showLoading({
                title: '生成资源中...',
                mask: true
            });

            try {
                this.resources.patterns[validIndex] = await generatePatternImage(validIndex);
                // 更新存储
                uni.setStorageSync('patternImages', this.resources.patterns);
                uni.hideLoading();
            } catch (error) {
                uni.hideLoading();
                console.error(`生成图案图片 ${validIndex} 失败:`, error);
                return '';
            }
        }

        return this.resources.patterns[validIndex];
    }

    /**
     * 清除资源缓存
     */
    clearCache() {
        this.resources.borders = Array(20).fill('');
        this.resources.patterns = Array(20).fill('');
        this.resources.hasInitialized = false;
        this.resources.isInitializing = false;

        // 清除本地存储
        uni.removeStorageSync('borderImages');
        uni.removeStorageSync('patternImages');

        console.log('资源缓存已清除');
    }
}

// 导出单例实例
export const resourceManager = new ResourceManager();