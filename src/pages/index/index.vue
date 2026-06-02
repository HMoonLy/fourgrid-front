<template>
  <view class="container">
    <!-- 顶部操作栏 -->
    <view class="header">
      <text class="title">人生四格</text>
    </view>

    <!-- 相纸颜色选择器 -->
    <view class="selector-section">
      <text class="section-title">选择相纸颜色</text>
      <view class="paper-selector">
        <view
          v-for="(theme, index) in paperThemes"
          :key="index"
          class="paper-option"
          :class="{ active: currentPaperTheme === index }"
          @tap="selectPaperTheme(index)"
        >
          <view
            class="color-preview"
            :style="{ backgroundColor: theme.color }"
          ></view>
          <text>{{ theme.name }}</text>
          <view v-if="currentPaperTheme === index" class="selected-dot"></view>
        </view>
      </view>
      <view class="indicator">
        <view
          v-for="(theme, index) in paperThemes"
          :key="index"
          class="dot"
          :class="{ active: currentPaperTheme === index }"
        ></view>
      </view>
    </view>

    <!-- 图案选择器 -->
    <view class="selector-section">
      <text class="section-title">选择装饰图案</text>
      <view class="pattern-selector">
        <view
          v-for="(pattern, index) in patterns"
          :key="index"
          class="pattern-option"
          :class="{ active: currentPattern === index }"
          @tap="selectPattern(index)"
        >
          <text class="pattern-preview">{{ pattern.preview }}</text>
          <text>{{ pattern.name }}</text>
          <view v-if="currentPattern === index" class="selected-dot"></view>
        </view>
      </view>
      <view class="indicator">
        <view
          v-for="(pattern, index) in patterns"
          :key="index"
          class="dot"
          :class="{ active: currentPattern === index }"
        ></view>
      </view>
    </view>

    <!-- 四格照片区域 -->
    <view class="grid-container-wrapper" :style="currentFrameStyle">
      <view v-if="currentPattern === 1" class="cool-pattern">
        <text class="cool-text cool-text-1">cool</text>
        <text class="cool-text cool-text-2">cute</text>
        <text class="cool-text cool-text-3">smile :)</text>
        <text class="cool-star cool-star-1">★</text>
        <text class="cool-star cool-star-2">✦</text>
        <text class="cool-star cool-star-3">+</text>
        <text class="cool-brand">FourGrid</text>
      </view>
      <!-- 上层图案图片 -->
      <image
        v-else-if="currentPattern > 0"
        class="pattern-image"
        :src="'/static/patterns/pattern-' + currentPattern + '.png'"
        mode="aspectFill"
        @error="handleImageError('pattern', currentPattern)"
        @load="handleImageLoad('pattern', currentPattern)"
      />

      <!-- 内容区域 - 照片和时间戳 -->
      <view class="grid-content">
        <!-- 照片格子 -->
        <view
          v-for="(photo, index) in photos"
          :key="index"
          class="grid-item"
          @tap="handlePhotoTap(index)"
        >
          <image
            v-if="photo"
            :src="photo"
            :style="photoStyles[index]"
            mode="aspectFill"
            class="photo"
            @error="handleImageError('photo', index)"
            @load="handleImageLoad('photo', index)"
          />
          <view v-else class="placeholder">
            <text class="plus">+</text>
            <text class="tip">{{ index === 0 ? "开始拍照" : "继续拍照" }}</text>
          </view>
        </view>

        <!-- 时间戳 -->
        <text class="timestamp">{{ currentTime }}</text>
      </view>
    </view>

    <!-- 生成按钮 -->
    <button
      class="generate-btn"
      :class="{ 'generate-btn-active': isComplete }"
      :disabled="!isComplete"
      @tap="handleGenerate"
    >
      生成四格照片
    </button>

    <!-- 隐藏的画布用于图片合成 -->
    <canvas
      canvas-id="photoGridCanvas"
      style="
        width: 480px;
        height: 1390px;
        position: fixed;
        top: -9999px;
        left: -9999px;
      "
    ></canvas>
  </view>
</template>

<script>
import { getCurrentUser } from "@/utils/auth";
import { artworkApi } from "@/utils/api";
import { generateGridPhoto } from "@/utils/image-exporter";
import {
  getPhotoFilterStyle,
  normalizePhotoFilterIndex,
} from "@/utils/photo-filters";

export default {
  data() {
    return {
      // 用户信息
      userInfo: null,
      // 四格照片数组
      photos: [null, null, null, null],
      // 照片滤镜设置 (滤镜索引数组)
      photoFilters: [0, 0, 0, 0],
      // 当前选中的格子索引
      currentIndex: -1,
      // 页面是否已准备就绪
      isReady: false,
      // 当前时间
      currentTime: "",
      currentPaperTheme: 0,
      showDebug: false,
      timeTimer: null,
      paperThemes: [
        { name: "酷黑", color: "#111111", bgColor: "#111111" },
        { name: "粉色", color: "#ff9eb5", bgColor: "#fff5f7" },
        { name: "蓝色", color: "#4a7bff", bgColor: "#e6f2ff" },
        { name: "浅蓝", color: "#47c1ff", bgColor: "#e6faff" },
        { name: "橙色", color: "#ffb347", bgColor: "#fff8ee" },
        { name: "紫色", color: "#c490e4", bgColor: "#f9f0ff" },
        { name: "红色", color: "#ff7c7c", bgColor: "#fff0f0" },
        { name: "绿色", color: "#7dd181", bgColor: "#f0fff4" },
        { name: "深蓝", color: "#5d9cec", bgColor: "#f0f8ff" },
        { name: "黑色", color: "#333333", bgColor: "#f8f8f8" },
        { name: "灰色", color: "#9e9e9e", bgColor: "#f5f5f5" },
        { name: "咖啡", color: "#a67c52", bgColor: "#fff8f4" },
        { name: "银色", color: "#c0c0c0", bgColor: "#fafafa" },
        { name: "金色", color: "#e6c200", bgColor: "#fffcf0" },
        { name: "薄荷", color: "#98d8d8", bgColor: "#e0f5f5" },
        { name: "珊瑚", color: "#ff7f50", bgColor: "#fff0eb" },
        { name: "玫红", color: "#ff1493", bgColor: "#ffe0f0" },
        { name: "青色", color: "#40e0d0", bgColor: "#e0ffff" },
        { name: "酒红", color: "#8b0000", bgColor: "#ffe0e0" },
        { name: "墨绿", color: "#006400", bgColor: "#e0f5e0" },
        { name: "藏青", color: "#000080", bgColor: "#e0e0f5" },
      ],
      currentPattern: 1, // 当前选择的装饰图案
      patterns: [
        { name: "无图案", preview: "✖️" },
        { name: "酷黑", preview: "★" },
        { name: "星星", preview: "✨" },
        { name: "气泡", preview: "🫧" },
        { name: "阳光", preview: "☀️" },
        { name: "少女", preview: "🦄" },
        { name: "草莓", preview: "🍒" },
        { name: "薄荷", preview: "🌿" },
        { name: "海洋", preview: "🌊" },
        { name: "几何", preview: "◈◇" },
        { name: "线条", preview: "〰️" },
        { name: "复古", preview: "📜" },
        { name: "点点", preview: "••" },
        { name: "花瓣", preview: "🌸" },
        { name: "音符", preview: "♪♫" },
        { name: "雪花", preview: "❄️" },
        { name: "蝴蝶", preview: "🦋" },
        { name: "月亮", preview: "🌙" },
        { name: "彩虹", preview: "🌈" },
        { name: "猫咪", preview: "🐱" },
      ],
    };
  },

  computed: {
    // 是否有照片
    hasPhotos() {
      return this.photos.some((photo) => photo !== null);
    },
    // 是否完成拍摄
    isComplete() {
      return this.photos.every((photo) => photo !== null);
    },
    currentTheme() {
      const theme =
        this.paperThemes[this.currentPaperTheme] || this.paperThemes[0];
      return theme;
    },
    currentFrameStyle() {
      return [`background-color: ${this.currentTheme.bgColor}`].join(";");
    },
    // 照片样式数组
    photoStyles() {
      return this.photoFilters.map((filterIndex) =>
        getPhotoFilterStyle(filterIndex),
      );
    },
  },

  beforeCreate() {
    // 在页面创建前不进行任何API调用
    console.log("页面创建前");
  },

  created() {
    // 仅在created时进行基本初始化
    console.log("页面已创建");
  },

  onLoad() {
    console.log("页面加载");
  },

  mounted() {
    // 在页面挂载后延迟初始化
    console.log("页面挂载");
    setTimeout(() => {
      this.initPage();
    }, 300);

    // 更新当前时间
    this.updateTime();
    // 每分钟更新一次时间
    this.timeTimer = setInterval(this.updateTime, 60000);
  },

  onShow() {
    this.syncStoredFilters();
  },

  beforeDestroy() {
    if (this.timeTimer) {
      clearInterval(this.timeTimer);
      this.timeTimer = null;
    }
  },

  methods: {
    // 图片加载错误处理
    handleImageError(type, index) {
      const errorPath = `/static/${type}s/${type}-${index}.png`;
      console.error(`${type}图片加载失败，索引: ${index}，路径: ${errorPath}`);

      // 显示UI错误提示
      uni.showToast({
        title: `${type}图片加载失败`,
        icon: "none",
        duration: 2000,
      });

      // 尝试记录更详细的错误信息
      uni.getImageInfo({
        src: errorPath,
        fail: (err) => {
          console.error(`获取${type}图片详细信息失败:`, err);
        },
      });
    },

    // 图片加载成功处理
    handleImageLoad(type, index) {
      console.log(`${type}图片加载成功，索引: ${index}`);
    },

    // 页面初始化
    async initPage() {
      try {
        console.log("开始初始化页面");

        // 获取用户信息
        const currentUser = getCurrentUser();
        if (currentUser) {
          this.userInfo = currentUser;
          console.log("获取用户信息成功:", this.userInfo);
        }

        this.syncStoredFilters();

        const paperThemeSetting = uni.getStorageSync("currentPaperTheme");
        if (paperThemeSetting !== "" && paperThemeSetting !== undefined) {
          this.currentPaperTheme = Number(paperThemeSetting);
          console.log("加载相纸颜色设置:", this.currentPaperTheme);
        }

        // 获取图案设置
        const patternSetting = uni.getStorageSync("currentPattern");
        if (patternSetting !== "" && patternSetting !== undefined) {
          this.currentPattern = Number(patternSetting);
          console.log("加载图案设置:", this.currentPattern);
        }

        // 标记页面准备就绪
        this.isReady = true;
        console.log("页面初始化完成");
      } catch (error) {
        console.error("页面初始化失败:", error);
      }
    },

    syncStoredFilters() {
      const filterSettings = uni.getStorageSync("photoFilters");
      if (Array.isArray(filterSettings)) {
        this.photoFilters = [0, 0, 0, 0].map((_, index) =>
          normalizePhotoFilterIndex(filterSettings[index]),
        );
        console.log("加载滤镜设置:", this.photoFilters);
      }
    },

    persistGridPhotos() {
      uni.setStorageSync("gridPhotos", this.photos);
    },

    updatePhotoFilter(index, filterIndex) {
      const nextFilters = [...this.photoFilters];
      nextFilters[index] = normalizePhotoFilterIndex(filterIndex);
      this.photoFilters = nextFilters;
      uni.setStorageSync("photoFilters", nextFilters);
    },

    // 处理用户头像点击
    handleUserTap() {
      if (!this.isReady) return;

      uni.navigateTo({
        url: "/pages/user/index",
      });
    },

    // 处理照片点击
    handlePhotoTap(index) {
      if (!this.isReady) return;

      console.log("点击了第", index + 1, "张照片");
      this.currentIndex = index;

      uni.showActionSheet({
        itemList: ["拍照", "从相册选择", "添加滤镜"],
        success: (res) => {
          if (res.tapIndex === 0) {
            this.handleTakePhoto();
          } else if (res.tapIndex === 1) {
            this.handleChoosePhoto();
          } else if (res.tapIndex === 2) {
            this.handleFilter(index);
          }
        },
      });
    },

    // 处理拍照
    async handleTakePhoto() {
      console.log("开始拍照, 当前索引:", this.currentIndex);
      try {
        const res = await new Promise((resolve, reject) => {
          uni.chooseImage({
            count: 1,
            sourceType: ["camera"],
            success: resolve,
            fail: reject,
          });
        });

        console.log("拍照返回结果:", res);

        if (res.tempFilePaths && res.tempFilePaths.length > 0) {
          const tempPath = res.tempFilePaths[0];
          console.log("获取到照片路径:", tempPath);

          // 强制使用Vue的响应式更新
          const newPhotos = [...this.photos];
          newPhotos[this.currentIndex] = tempPath;
          this.photos = newPhotos;
          this.updatePhotoFilter(this.currentIndex, 0);
          this.persistGridPhotos();

          console.log("更新后的照片数组:", this.photos);

          // 使用nextTick确保视图更新
          this.$nextTick(() => {
            console.log("视图已更新, 照片数组:", this.photos);
          });
        } else {
          console.error("没有获取到照片路径");
        }
      } catch (error) {
        console.error("拍照失败:", error);
        uni.showToast({
          title: "拍照失败",
          icon: "none",
        });
      }
    },

    // 处理选择照片
    async handleChoosePhoto() {
      console.log("开始选择照片, 当前索引:", this.currentIndex);
      try {
        const res = await new Promise((resolve, reject) => {
          uni.chooseImage({
            count: 1,
            sourceType: ["album"],
            success: resolve,
            fail: reject,
          });
        });

        console.log("选择照片返回结果:", res);

        if (res.tempFilePaths && res.tempFilePaths.length > 0) {
          const tempPath = res.tempFilePaths[0];
          console.log("获取到照片路径:", tempPath);

          // 强制使用Vue的响应式更新
          const newPhotos = [...this.photos];
          newPhotos[this.currentIndex] = tempPath;
          this.photos = newPhotos;
          this.updatePhotoFilter(this.currentIndex, 0);
          this.persistGridPhotos();

          console.log("更新后的照片数组:", this.photos);

          // 使用nextTick确保视图更新
          this.$nextTick(() => {
            console.log("视图已更新, 照片数组:", this.photos);
          });
        } else {
          console.error("没有获取到照片路径");
        }
      } catch (error) {
        console.error("选择照片失败:", error);
        uni.showToast({
          title: "选择照片失败",
          icon: "none",
        });
      }
    },

    // 获取照片样式
    getPhotoStyle(index) {
      return getPhotoFilterStyle(this.photoFilters[index]);
    },

    // 获取滤镜样式
    getFilterStyle(index) {
      const style = getPhotoFilterStyle(this.photoFilters[index]);
      const match = style.match(/filter:\s*([^;]+);/);
      return match ? match[1] : "";
    },

    // 处理滤镜
    handleFilter(index) {
      if (!this.photos[index]) {
        uni.showToast({
          title: "请先添加照片",
          icon: "none",
        });
        return;
      }

      this.persistGridPhotos();
      uni.setStorageSync("photoFilters", this.photoFilters);
      uni.navigateTo({
        url: `/pages/filter/index?index=${index}`,
      });
    },

    // 处理生成
    async handleGenerate() {
      if (!this.isComplete) return;

      uni.showLoading({
        title: "生成中...",
      });

      try {
        // 使用新的图片生成工具函数
        const tempFilePath = await generateGridPhoto(
          {
            photos: this.photos,
            patternType: this.currentPattern,
            timestamp: this.currentTime,
            photoFilters: this.photoFilters,
            stickers: [],
            texts: [],
            layout: "vertical",
            backgroundColor: this.currentTheme.bgColor,
          },
          this,
        );

        // 保存生成的图片和相关数据到本地存储
        uni.setStorageSync("gridPhotos", this.photos);
        uni.setStorageSync("generatedImage", tempFilePath);
        uni.setStorageSync("currentPaperTheme", this.currentPaperTheme);
        uni.setStorageSync("patternType", this.currentPattern);

        uni.hideLoading();

        // 跳转到预览页面
        uni.navigateTo({
          url: "/pages/preview/index",
        });
      } catch (error) {
        uni.hideLoading();
        uni.showToast({
          title: "生成失败",
          icon: "none",
        });
        console.error("生成失败:", error);
      }
    },

    // 更新时间的方法
    updateTime() {
      const now = new Date();
      const month = String(now.getMonth() + 1).padStart(2, "0");
      const day = String(now.getDate()).padStart(2, "0");
      const year = String(now.getFullYear()).slice(-2);
      this.currentTime = `'${year} ${month} ${day}`;
    },

    // 更新相纸颜色选择方法
    selectPaperTheme(index) {
      this.currentPaperTheme = index;
      uni.setStorageSync("currentPaperTheme", index);
      uni.showToast({
        title: `已选择${this.paperThemes[index].name}`,
        icon: "none",
      });
    },

    // 更新图案选择方法
    selectPattern(index) {
      this.currentPattern = index;
      uni.setStorageSync("currentPattern", index);
      uni.showToast({
        title: `已选择${this.patterns[index].name}`,
        icon: "none",
      });
    },

    // 导出首页功能
    async exportHomePage() {
      // 如果没有完成四格照片，提示用户
      if (!this.isComplete) {
        uni.showToast({
          title: "请先完成四格照片",
          icon: "none",
        });
        return;
      }

      uni.showLoading({
        title: "正在导出...",
      });

      try {
        // 使用Canvas绘制完整图片
        const canvas = await this.drawImageToCanvas();

        // 导出为图片
        const tempFilePath = await this.canvasToTempFilePath(canvas);

        // 保存到相册
        await new Promise((resolve, reject) => {
          uni.saveImageToPhotosAlbum({
            filePath: tempFilePath,
            success: () => {
              uni.showToast({
                title: "已保存到相册",
                icon: "success",
              });
              resolve();
            },
            fail: (err) => {
              // 如果是权限问题，引导用户授权
              if (err.errMsg && err.errMsg.indexOf("auth") >= 0) {
                uni.showModal({
                  title: "提示",
                  content: "需要您授权保存图片到相册",
                  success: (res) => {
                    if (res.confirm) {
                      uni.openSetting();
                    }
                  },
                });
              } else {
                uni.showToast({
                  title: "保存失败",
                  icon: "none",
                });
              }
              reject(err);
            },
          });
        });
      } catch (error) {
        console.error("导出失败:", error);
        uni.showToast({
          title: "导出失败",
          icon: "none",
        });
      } finally {
        uni.hideLoading();
      }
    },

    // 调试方法 - 测试资源加载
    testResourceLoading() {
      const patternUrl =
        this.currentPattern > 0
          ? `/static/patterns/pattern-${this.currentPattern}.png`
          : "";

      console.log("当前主题配置:");
      console.log("背景颜色:", this.currentTheme.bgColor);
      console.log("相纸颜色:", this.currentTheme.color);
      console.log("图案图片:", patternUrl);

      // 显示正在测试的提示
      uni.showToast({
        title: "主题配置正常",
        icon: "success",
        duration: 1500,
      });

      // 测试图案图片
      if (patternUrl) {
        uni.getImageInfo({
          src: patternUrl,
          success: (res) => {
            console.log("图案图片加载成功:", res);
            console.log(
              "图案图片宽度:",
              res.width,
              "高度:",
              res.height,
              "格式:",
              res.type,
            );
            uni.showToast({
              title: "图案图片加载成功",
              icon: "success",
            });
          },
          fail: (err) => {
            console.error("图案图片加载失败:", err);
            uni.showToast({
              title: "图案图片加载失败",
              icon: "none",
            });
          },
        });
      }

      // 检查文件系统中是否能直接访问这些文件
      try {
        const fs = uni.getFileSystemManager();
        console.log("尝试查看文件系统中的资源:");

        // 列出静态资源目录
        try {
          const staticFiles = fs.readdirSync("/static");
          console.log("静态资源目录列表:", staticFiles);
        } catch (e) {
          console.error("无法访问静态资源目录:", e);
        }
      } catch (error) {
        console.error("文件系统操作失败:", error);
      }
    },

    // 清除静态资源缓存
    clearStaticCache() {
      // 清除小程序缓存
      uni.clearStorageSync();
      // 清除文件系统缓存
      try {
        const fs = uni.getFileSystemManager();
        fs.rmdir({
          dirPath: `${uni.env.USER_DATA_PATH}/temp`,
          recursive: true,
          success: () => {
            console.log("文件缓存已清除");
            uni.showToast({
              title: "缓存已清除",
              icon: "success",
            });
          },
          fail: (err) => {
            console.error("清除文件缓存失败:", err);
          },
        });
      } catch (error) {
        console.error("清除缓存操作失败:", error);
      }

      // 通知用户缓存已清除
      uni.showToast({
        title: "缓存已清除，请刷新页面",
        icon: "none",
        duration: 2000,
      });

      // 3秒后重载页面
      setTimeout(() => {
        this.initPage();
      }, 3000);
    },
  },
};
</script>

<style lang="scss">
.container {
  min-height: 100vh;
  padding: 30rpx;
  background: linear-gradient(to bottom, #ffffff, #edb6f5); // 温柔的渐变背景
  display: flex;
  flex-direction: column;
  align-items: center;
}

.header {
  padding: 20rpx 0;
  text-align: center;
  margin-bottom: 40rpx;
  width: 100%;

  .title {
    font-size: 36rpx;
    font-weight: 600;
    color: #d81b60; // 更温暖的标题颜色
    text-shadow: 2rpx 2rpx 4rpx rgba(216, 27, 96, 0.2);
  }

  .export-btn {
    font-size: 28rpx;
    color: #ff6b9a;
    padding: 10rpx 20rpx;
    border-radius: 30rpx;
    background-color: #fff5f8;
  }
}

.selector-section {
  width: 100%;
  padding: 0 15rpx;
  display: flex;
  flex-direction: column;
  margin-bottom: 20rpx;

  .section-title {
    font-size: 28rpx;
    font-weight: 600;
    color: #666;
    margin-bottom: 15rpx;
    text-align: center;
  }
}

/* 新的滑动选择器样式 */
.paper-selector,
.pattern-selector {
  width: 100%;
  height: 100rpx;
  white-space: nowrap;
  overflow-x: auto;
  padding: 10rpx 0;
  -webkit-overflow-scrolling: touch;
  scroll-behavior: smooth;
  margin-bottom: 10rpx;

  /* 自定义滚动条 */
  &::-webkit-scrollbar {
    width: 0;
    height: 0;
    background: transparent;
  }

  .paper-option,
  .pattern-option {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    vertical-align: middle;
    width: 180rpx;
    height: 80rpx;
    margin: 0 10rpx;
    background: rgba(255, 255, 255, 0.95);
    border-radius: 40rpx;
    font-size: 26rpx;
    color: #666;
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.1);
    transition: all 0.3s ease;
    position: relative;
    overflow: hidden;

    /* 渐变背景效果 */
    &::before {
      content: "";
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: linear-gradient(
        45deg,
        rgba(255, 255, 255, 0.2),
        rgba(255, 255, 255, 0.5)
      );
      opacity: 0;
      transition: opacity 0.3s;
    }

    .color-preview {
      width: 28rpx;
      height: 28rpx;
      border-radius: 50%;
      margin-right: 10rpx;
    }

    .pattern-preview {
      font-size: 28rpx;
      margin-right: 10rpx;
    }

    &.active {
      background: #fff;
      color: #d81b60;
      transform: scale(1.05);
      font-weight: 600;
      box-shadow: 0 4rpx 16rpx rgba(216, 27, 96, 0.24);

      &::before {
        opacity: 1;
      }
    }

    &:active {
      transform: scale(0.98);
    }
  }

  /* 首个和最后一个元素的间距 */
  .paper-option:first-child,
  .pattern-option:first-child {
    margin-left: 30rpx;
  }

  .paper-option:last-child,
  .pattern-option:last-child {
    margin-right: 30rpx;
  }
}

.grid-container-wrapper {
  width: 480rpx;
  height: 1390rpx;
  position: relative;
  margin-bottom: 40rpx;
  background-color: #fff5f7;
  box-sizing: border-box;
  overflow: hidden;

  // 层叠图片样式
  .pattern-image {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
  }

  .pattern-image {
    z-index: 3; // 顶层
    mix-blend-mode: multiply; // 添加混合模式，让白色部分变为透明
    opacity: 0.85; // 稍微降低不透明度，增强混合效果
  }

  .cool-pattern {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    z-index: 7;
    pointer-events: none;
    color: #111111;

    .cool-text,
    .cool-star,
    .cool-brand {
      position: absolute;
      font-weight: 700;
      text-shadow: 0 2rpx 6rpx rgba(255, 255, 255, 0.85);
    }

    .cool-text {
      font-size: 34rpx;
      font-family: cursive;
      transform: rotate(-8deg);
    }

    .cool-text-1 {
      top: 70rpx;
      right: 44rpx;
    }

    .cool-text-2 {
      top: 392rpx;
      left: 42rpx;
    }

    .cool-text-3 {
      bottom: 106rpx;
      left: 34rpx;
      font-size: 42rpx;
    }

    .cool-star {
      font-size: 42rpx;
    }

    .cool-star-1 {
      top: 22rpx;
      left: 42rpx;
    }

    .cool-star-2 {
      top: 720rpx;
      right: 38rpx;
    }

    .cool-star-3 {
      bottom: 72rpx;
      left: 28rpx;
      font-size: 56rpx;
    }

    .cool-brand {
      left: 62rpx;
      bottom: 34rpx;
      font-size: 46rpx;
      font-family: cursive;
      letter-spacing: 1rpx;
    }
  }

  // 内容区域，包含照片和时间戳
  .grid-content {
    position: relative;
    z-index: 5; // 内容层级高于图案
    width: 100%;
    height: 100%;
    padding: 28rpx 28rpx 136rpx 28rpx; // 留出大头贴签名区
    box-sizing: border-box;
  }
}

.grid-item {
  width: 100%;
  height: 286rpx; /* 调整照片高度，与导出匹配 */
  border-radius: 4rpx;
  overflow: hidden;
  position: relative;
  transition: transform 0.3s ease;
  margin-bottom: 26rpx; /* 留出大头贴间隔 */
  background: #ffffff;

  &:nth-of-type(4) {
    margin-bottom: 0;
  }

  &:hover {
    transform: scale(1.02);
  }

  .photo {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border: none;
    box-sizing: border-box;
  }

  .placeholder {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    background: #ffffff;
    border: 2rpx dashed #d9d9d9;

    .plus {
      font-size: 60rpx;
      color: #bdbdbd;
      margin-bottom: 10rpx;
    }

    .tip {
      font-size: 26rpx;
      color: #9e9e9e;
      font-weight: 500;
    }
  }
}

.generate-btn {
  width: 320rpx;
  height: 88rpx;
  line-height: 88rpx;
  color: #fff;
  background: linear-gradient(to right, #ec407a, #d81b60); // 渐变按钮
  font-size: 32rpx;
  font-weight: 500;
  border-radius: 44rpx;
  margin: 0 auto;
  box-shadow: 0 4rpx 12rpx rgba(216, 27, 96, 0.3);

  &.generate-btn-active {
    opacity: 1;
    transform: translateY(-2rpx);
    transition: all 0.2s ease;
  }

  &:not(.generate-btn-active) {
    opacity: 0.8;
    background: linear-gradient(to right, #f48fb1, #ec407a);
  }
}

// 装饰图案样式 - 每种图案对应一个类
.pattern-0 .decor-item {
  display: none; // 无图案
}

.pattern-1 .decor-item {
  color: #ff8da1; // 粉色爱心装饰颜色
}

.pattern-2 .decor-item {
  color: #4169e1; // 蓝色星星装饰颜色
}

.pattern-3 .decor-item {
  color: #00bfff; // 可爱气泡装饰颜色
}

.pattern-4 .decor-item {
  color: #ff8c00; // 温暖阳光装饰颜色
}

.pattern-5 .decor-item {
  color: #da70d6; // 梦幻少女装饰颜色
}

.pattern-6 .decor-item {
  color: #ff4d4d; // 甜甜草莓装饰颜色
}

.pattern-7 .decor-item {
  color: #3cb371; // 清新薄荷装饰颜色
}

.pattern-8 .decor-item {
  color: #1e90ff; // 海洋之心装饰颜色
}

.pattern-9 .decor-item {
  color: #000000; // 几何简约装饰颜色
}

.pattern-10 .decor-item {
  color: #000000; // 墨迹水墨装饰颜色
  font-family: "SimSun", serif;
}

.pattern-11 .decor-item {
  color: #333333; // 线条简约装饰颜色
}

.pattern-12 .decor-item {
  color: #8b4513; // 复古装饰颜色
}

.pattern-13 .decor-item {
  color: #ff69b4; // 花瓣装饰颜色
}

.pattern-14 .decor-item {
  color: #9370db; // 音符装饰颜色
}

.pattern-15 .decor-item {
  color: #87ceeb; // 雪花装饰颜色
}

.pattern-16 .decor-item {
  color: #9932cc; // 蝴蝶装饰颜色
}

.pattern-17 .decor-item {
  color: #ffd700; // 月亮装饰颜色
}

.pattern-18 .decor-item {
  color: #ff6347; // 彩虹装饰颜色
}

.pattern-19 .decor-item {
  color: #ff8c00; // 猫咪装饰颜色
}

/* 选择指示器样式 */
.indicator {
  display: flex;
  justify-content: center;
  align-items: center;
  margin-top: 10rpx;

  .dot {
    width: 12rpx;
    height: 12rpx;
    border-radius: 50%;
    background-color: #ddd;
    margin: 0 6rpx;
    transition: all 0.3s;

    &.active {
      background-color: #d81b60;
      width: 20rpx;
      height: 20rpx;
      box-shadow: 0 0 5rpx rgba(216, 27, 96, 0.5);
    }
  }
}

/* 选中标记样式 */
.selected-dot {
  position: absolute;
  right: 15rpx;
  top: 15rpx;
  width: 16rpx;
  height: 16rpx;
  border-radius: 50%;
  background-color: #d81b60;
  box-shadow: 0 0 5rpx rgba(216, 27, 96, 0.5);
}

// 调试信息样式
.debug-info {
  width: 100%;
  background-color: rgba(0, 0, 0, 0.8);
  color: #fff;
  padding: 15rpx;
  margin-bottom: 20rpx;
  border-radius: 10rpx;
  font-size: 24rpx;

  .debug-title {
    font-weight: bold;
    display: block;
    text-align: center;
    margin-bottom: 10rpx;
    font-size: 28rpx;
  }

  .debug-item {
    margin-bottom: 10rpx;

    text {
      display: block;
      line-height: 1.5;
    }
  }

  .small-btn {
    font-size: 24rpx;
    height: 60rpx;
    line-height: 60rpx;
    margin: 10rpx 0;
    background-color: #333;
    color: #fff;
    border-radius: 30rpx;
  }
}

// 时间戳样式
.timestamp {
  position: absolute;
  bottom: 30rpx;
  right: 34rpx;
  text-align: right;
  font-size: 26rpx;
  color: #ffd84a;
  font-family: "Courier New", monospace;
  letter-spacing: 2rpx;
  white-space: nowrap;
  z-index: 8;
}
</style>
