<template>
  <view class="container">
    <!-- 顶部操作栏 -->
    <view class="header">
      <text class="back" @tap="handleBack">返回</text>
      <text class="title">预览</text>
      <text class="share" @tap="handleShare">分享</text>
    </view>

    <!-- 预览图 -->
    <view class="preview">
      <image 
        v-if="imageUrl" 
        :src="imageUrl" 
        mode="widthFix" 
        class="artwork"
        @tap="handlePreview"
      />
      <canvas 
        v-else
        canvas-id="previewCanvas" 
        class="preview-canvas"
        :style="{
          width: canvasWidth + 'px',
          height: canvasHeight + 'px'
        }"
      ></canvas>
      <view v-if="!imageUrl && !canvasReady" class="loading">
        <text>正在生成最终图片...</text>
      </view>
    </view>

    <!-- 操作按钮 -->
    <view class="actions">
      <button class="action-btn save" @tap="handleSave" :disabled="!imageUrl">
        <text class="iconfont icon-save"></text>
        <text>保存到相册</text>
      </button>
      <button class="action-btn share" @tap="handleShare" :disabled="!imageUrl">
        <text class="iconfont icon-share"></text>
        <text>分享给好友</text>
      </button>
    </view>

    <!-- 底部信息 -->
    <view class="info">
      <view class="time">{{ currentTime }}</view>
    </view>
  </view>
</template>

<script>
import { saveImageToAlbum, previewImage } from '@/utils/image';

export default {
  data() {
    return {
      photos: [],
      imageUrl: '',
      canvasWidth: 500, // 默认宽度
      canvasHeight: 1500, // 默认高度
      canvasReady: false,
      currentBorderColor: 0,
      currentPattern: 0,
      photoFilters: [0, 0, 0, 0],
      currentTime: '',
      borderColors: [], // 将从首页获取
      ctx: null,
      canvasContext: null
    };
  },

  methods: {
    // 返回上一页
    handleBack() {
      uni.navigateBack();
    },

    // 预览图片
    handlePreview() {
      if (this.imageUrl) {
        previewImage(this.imageUrl, [this.imageUrl]);
      }
    },

    // 保存到相册
    async handleSave() {
      if (!this.imageUrl) return;
      try {
        await saveImageToAlbum(this.imageUrl);
        uni.showToast({
          title: '保存成功',
          icon: 'success'
        });
      } catch (error) {
        console.error('保存失败:', error);
        uni.showToast({
          title: '保存失败',
          icon: 'none'
        });
      }
    },

    // 分享
    async handleShare() {
      uni.showShareMenu({
        withShareTicket: true,
        menus: ['shareAppMessage', 'shareTimeline']
      });
    },
    
    // 初始化Canvas
    initCanvas() {
      try {
        const systemInfo = uni.getSystemInfoSync();
        // 获取窗口宽度
        const windowWidth = systemInfo.windowWidth;
        // 计算Canvas大小，保持宽高比
        this.canvasWidth = windowWidth * 0.8; // 使用屏幕宽度的80%
        this.canvasHeight = this.canvasWidth * 3; // 保持1:3的宽高比
        
        // 创建canvas上下文
        this.ctx = uni.createCanvasContext('previewCanvas', this);
        
        // 开始绘制
        this.drawCanvas();
      } catch (error) {
        console.error('初始化Canvas失败:', error);
        uni.showToast({
          title: '生成预览图失败',
          icon: 'none'
        });
      }
    },
    
    // 绘制Canvas
    async drawCanvas() {
      if (!this.ctx) return;
      
      const ctx = this.ctx;
      const width = this.canvasWidth;
      const height = this.canvasHeight;
      
      // 绘制背景和边框
      const borderColor = this.borderColors[this.currentBorderColor]?.color || '#ff9eb5'; // 默认粉色
      const borderWidth = this.currentBorderColor === 8 ? width * 0.04 : width * 0.03; // 黑色边框更粗
      
      // 设置背景颜色
      let bgColor = '#fff5f7'; // 默认粉色背景
      if (this.currentBorderColor === 8) {
        bgColor = '#f8f8f8'; // 黑色边框背景
      } else if (this.currentBorderColor === 10) {
        bgColor = '#fff8f4'; // 咖啡色背景
      } else if (this.currentBorderColor === 12) {
        bgColor = '#fffcf0'; // 金色背景
      }
      
      // 绘制背景
      ctx.fillStyle = bgColor;
      ctx.fillRect(0, 0, width, height);
      
      // 绘制边框
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = borderWidth;
      ctx.strokeRect(borderWidth / 2, borderWidth / 2, width - borderWidth, height - borderWidth);
      
      // 计算内容区域
      const contentPaddingX = width * 0.08; // 水平内边距，相当于40rpx
      const contentPaddingTop = width * 0.08; // 顶部内边距，相当于40rpx
      const contentPaddingBottom = width * 0.2; // 底部内边距，相当于100rpx
      
      const contentLeft = borderWidth + contentPaddingX;
      const contentTop = borderWidth + contentPaddingTop;
      const contentWidth = width - 2 * (borderWidth + contentPaddingX);
      const contentHeight = height - borderWidth * 2 - contentPaddingTop - contentPaddingBottom;
      
      // 绘制装饰元素 (如果不是'无图案')
      if (this.currentPattern !== 0) {
        // 根据当前图案选择装饰颜色
        let decorColor;
        switch(this.currentPattern) {
          case 1: decorColor = '#ff8da1'; break; // 爱心
          case 2: decorColor = '#4169e1'; break; // 星星
          case 3: decorColor = '#00bfff'; break; // 气泡
          case 4: decorColor = '#ff8c00'; break; // 阳光
          case 5: decorColor = '#da70d6'; break; // 少女
          case 6: decorColor = '#ff4d4d'; break; // 草莓
          case 7: decorColor = '#3cb371'; break; // 薄荷
          case 8: decorColor = '#1e90ff'; break; // 海洋
          case 9: decorColor = '#000000'; break; // 几何
          case 10: decorColor = '#000000'; break; // 线条
          case 11: decorColor = '#8b4513'; break; // 复古
          case 12: decorColor = '#333333'; break; // 点点
          case 13: decorColor = '#ff69b4'; break; // 花瓣
          case 14: decorColor = '#9370db'; break; // 音符
          case 15: decorColor = '#87ceeb'; break; // 雪花
          case 16: decorColor = '#9932cc'; break; // 蝴蝶
          case 17: decorColor = '#ffd700'; break; // 月亮
          case 18: decorColor = '#ff6347'; break; // 彩虹
          case 19: decorColor = '#ff8c00'; break; // 猫咪
          default: decorColor = '#ff8da1';
        }
        
        ctx.fillStyle = decorColor;
        
        // 装饰图案字符映射
        const patternChars = {
          1: ['💗', '💖', '��', '💕', '💞'], // 爱心系列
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
          17: ['🌙', '🌛', '🌜', '🌝', '��', '✨', '⭐', '🌟'], // 月亮系列
          18: ['🌈', '☁️', '⛅', '��️', '🌥️', '🌦️', '🌧️', '⛈️'], // 彩虹系列
          19: ['🐱', '🐈', '😺', '😸', '😻', '😽', '🙀', '😿'] // 猫咪系列
        };
        
        // 简化的装饰字符（使用简单字符代替表情符号，因为Canvas不支持直接渲染表情）
        const simplifiedChars = {
          1: ['♥', '♡', '❤', '❥', '❣'], // 爱心
          2: ['★', '☆', '✧', '✦'], // 星星
          3: ['○', '●', '◌', '◯', '⚪', '⚫', '◎'], // 气泡
          4: ['☀', '☼', '✺', '✸', '✹', '✵'], // 阳光
          5: ['♛', '♕', '✿', '❀', '❁', '✾'], // 少女
          6: ['❧', '❦', '❥', '✿', '❀', '✾'], // 草莓
          7: ['✽', '✾', '✿', '❀', '❁', '❃'], // 薄荷
          8: ['~', '≈', '≋', '♒', '∽', '∿'], // 海洋
          9: ['◈', '◇', '□', '△', '○', '⬡', '⬢', '⬠'], // 几何
          10: ['—', '|', '/', '\\', '〰', '⚋', '⚊', '‥'], // 线条
          11: ['✧', '✦', '✩', '✫', '✬', '✭', '✮', '✯'], // 复古
          12: ['•', '⋯', '⁘', '⁙', ':', '··', '∴', '∷'], // 点点
          13: ['✿', '❀', '❁', '✾', '✽', '✼', '✻', '✺'], // 花瓣
          14: ['♪', '♫', '♬', '♩', '♭', '♮', '♯', '𝅘𝅥𝅮'], // 音符
          15: ['❄', '❅', '❆', '❇', '❈', '❉', '❊', '✺'], // 雪花
          16: ['Ƹ̵̡Ӝ̵̨̄Ʒ', '✾', '✿', '❀', '❁', '✽', '✼', '✻'], // 蝴蝶
          17: ['☽', '☾', '🌙', '⌛', '✧', '✦', '★', '☆'], // 月亮
          18: ['☁', '✿', '❀', '❁', '✾', '✽', '✼', '✻'], // 彩虹
          19: ['=＾• ⋏ •＾=', '=＾-ω-＾=', '=^..^=', '≽^•⩊•^≼', '=＾• ⋏ •＾='] // 猫咪
        };
        
        // 获取当前图案的简化字符
        const currentChars = simplifiedChars[this.currentPattern] || simplifiedChars[1];
        
        // 边框参数计算
        const topBorderY = borderWidth / 2;
        const bottomBorderY = height - borderWidth / 2;
        const leftBorderX = borderWidth / 2;
        const rightBorderX = width - borderWidth / 2;
        
        // 计算装饰分布
        const decorSize = width * 0.05; // 装饰元素大小
        const topBottomCount = 8; // 顶部和底部每边的装饰元素数量
        const leftRightCount = 20; // 左侧和右侧每边的装饰元素数量
        
        // 计算间距
        const topSpacing = (width - 2 * borderWidth) / (topBottomCount - 1);
        const leftSpacing = (height - 2 * borderWidth) / (leftRightCount - 1);
        
        // 设置字体和样式
        ctx.font = `${decorSize}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // 绘制顶部装饰
        for (let i = 0; i < topBottomCount; i++) {
          const x = borderWidth + i * topSpacing;
          const y = topBorderY;
          const char = currentChars[Math.floor(Math.random() * currentChars.length)];
          ctx.fillText(char, x, y);
        }
        
        // 绘制底部装饰
        for (let i = 0; i < topBottomCount; i++) {
          const x = borderWidth + i * topSpacing;
          const y = bottomBorderY;
          const char = currentChars[Math.floor(Math.random() * currentChars.length)];
          ctx.fillText(char, x, y);
        }
        
        // 绘制左侧装饰
        for (let i = 1; i < leftRightCount - 1; i++) { // 避开顶部和底部的交叉点
          const x = leftBorderX;
          const y = borderWidth + i * leftSpacing;
          const char = currentChars[Math.floor(Math.random() * currentChars.length)];
          ctx.fillText(char, x, y);
        }
        
        // 绘制右侧装饰
        for (let i = 1; i < leftRightCount - 1; i++) { // 避开顶部和底部的交叉点
          const x = rightBorderX;
          const y = borderWidth + i * leftSpacing;
          const char = currentChars[Math.floor(Math.random() * currentChars.length)];
          ctx.fillText(char, x, y);
        }
        
        // 绘制四个角的装饰
        // 左上角
        ctx.fillText(
          currentChars[Math.floor(Math.random() * currentChars.length)],
          leftBorderX + decorSize,
          topBorderY + decorSize
        );
        
        // 右上角
        ctx.fillText(
          currentChars[Math.floor(Math.random() * currentChars.length)],
          rightBorderX - decorSize,
          topBorderY + decorSize
        );
        
        // 左下角
        ctx.fillText(
          currentChars[Math.floor(Math.random() * currentChars.length)],
          leftBorderX + decorSize,
          bottomBorderY - decorSize
        );
        
        // 右下角
        ctx.fillText(
          currentChars[Math.floor(Math.random() * currentChars.length)],
          rightBorderX - decorSize,
          bottomBorderY - decorSize
        );
      }
      
      // 计算单个图片高度和间隔
      const photoHeight = contentHeight / 4 - width * 0.016; // 减去间隔
      const photoGap = width * 0.016; // 相当于8rpx
      
      // 绘制四张照片
      for (let i = 0; i < 4; i++) {
        const photoLeft = contentLeft;
        const photoTop = contentTop + i * (photoHeight + photoGap);
        
        if (this.photos[i]) {
          try {
            // 加载图片
            const imgInfo = await this.getImageInfo(this.photos[i]);
            
            // 计算图片绘制参数
            const imgRatio = imgInfo.width / imgInfo.height;
            let drawWidth = contentWidth;
            let drawHeight = drawWidth / imgRatio;
            let drawX = photoLeft;
            let drawY = photoTop;
            
            // 裁剪以适应区域
            if (drawHeight > photoHeight) {
              drawHeight = photoHeight;
              drawWidth = drawHeight * imgRatio;
              drawX = photoLeft + (contentWidth - drawWidth) / 2;
            } else {
              drawY = photoTop + (photoHeight - drawHeight) / 2;
            }
            
            // 绘制图片
            ctx.drawImage(imgInfo.path, drawX, drawY, drawWidth, drawHeight);
            
            // 应用滤镜效果 (uniapp不支持在canvas中直接应用CSS滤镜)
            // 这部分需要在实际支持的环境中实现
          } catch (error) {
            console.error(`加载第${i+1}张图片失败:`, error);
            
            // 绘制占位符
            ctx.fillStyle = '#f5f5f5';
            ctx.fillRect(photoLeft, photoTop, contentWidth, photoHeight);
            
            // 绘制错误提示
            ctx.fillStyle = '#999';
            ctx.font = `${width * 0.04}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('图片加载失败', photoLeft + contentWidth / 2, photoTop + photoHeight / 2);
          }
        } else {
          // 绘制占位符
          ctx.fillStyle = '#f5f5f5';
          ctx.fillRect(photoLeft, photoTop, contentWidth, photoHeight);
          
          // 绘制+号
          ctx.fillStyle = '#ccc';
          ctx.font = `${width * 0.08}px Arial`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('+', photoLeft + contentWidth / 2, photoTop + photoHeight / 2 - width * 0.02);
          
          // 绘制文字
          ctx.font = `${width * 0.04}px Arial`;
          ctx.fillText(i === 0 ? '开始拍照' : '继续拍照', photoLeft + contentWidth / 2, photoTop + photoHeight / 2 + width * 0.04);
        }
      }
      
      // 绘制时间戳
      ctx.fillStyle = '#666';
      ctx.font = `${width * 0.035}px Courier New`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`Picapica ${this.currentTime}`, width / 2, height - borderWidth - contentPaddingBottom / 2);
      
      // 完成绘制
      ctx.draw(true, () => {
        // 导出图片
        setTimeout(() => {
          this.exportCanvasImage();
        }, 300);
      });
    },
    
    // 获取图片信息
    getImageInfo(src) {
      return new Promise((resolve, reject) => {
        uni.getImageInfo({
          src: src,
          success: resolve,
          fail: reject
        });
      });
    },
    
    // 导出Canvas为图片
    exportCanvasImage() {
      uni.canvasToTempFilePath({
        canvasId: 'previewCanvas',
        success: (res) => {
          this.imageUrl = res.tempFilePath;
          this.canvasReady = true;
          console.log('导出图片成功:', res.tempFilePath);
        },
        fail: (err) => {
          console.error('导出图片失败:', err);
          this.canvasReady = true;
          uni.showToast({
            title: '生成图片失败',
            icon: 'none'
          });
        }
      }, this);
    }
  },

  onLoad() {
    // 从本地存储获取数据
    this.photos = uni.getStorageSync('gridPhotos') || [];
    this.currentBorderColor = uni.getStorageSync('currentBorderColor') || 0;
    this.currentPattern = uni.getStorageSync('currentPattern') || 0;
    this.photoFilters = uni.getStorageSync('photoFilters') || [0, 0, 0, 0];
    this.currentTime = uni.getStorageSync('currentTime') || '';
    
    // 获取边框颜色数据
    this.borderColors = [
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
    
    // 延迟初始化Canvas
    setTimeout(() => {
      this.initCanvas();
    }, 300);
  },

  // 分享配置
  onShareAppMessage() {
    return {
      title: '快来看看我的四格照片！',
      path: '/pages/index/index',
      imageUrl: this.imageUrl
    };
  }
};
</script>

<style lang="scss">
.container {
  min-height: 100vh;
  background-color: #f8f8f8;
  padding-bottom: 40rpx;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 40rpx;
  background-color: #fff;

  .back, .share {
    font-size: 28rpx;
    color: #333;
  }

  .title {
    font-size: 32rpx;
    font-weight: bold;
  }
}

.preview {
  margin: 40rpx;
  background-color: #fff;
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;

  .artwork {
    width: 100%;
    display: block;
  }
  
  .preview-canvas {
    margin: 0 auto;
  }

  .loading {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    background-color: rgba(255, 255, 255, 0.8);
    color: #999;
    z-index: 10;
  }
}

.actions {
  display: flex;
  justify-content: space-between;
  padding: 0 40rpx;
  margin-bottom: 40rpx;

  .action-btn {
    flex: 1;
    margin: 0 20rpx;
    height: 88rpx;
    display: flex;
    justify-content: center;
    align-items: center;
    border-radius: 44rpx;
    font-size: 28rpx;

    .iconfont {
      margin-right: 10rpx;
      font-size: 36rpx;
    }

    &.save {
      background-color: #ec407a;
      color: #fff;
      
      &[disabled] {
        background-color: #f48fb1;
        opacity: 0.8;
      }
    }

    &.share {
      background-color: #fff;
      color: #ec407a;
      border: 2rpx solid #ec407a;
      
      &[disabled] {
        color: #f48fb1;
        border-color: #f48fb1;
        opacity: 0.8;
      }
    }
  }
}

.info {
  padding: 0 40rpx;
  text-align: center;
  
  .time {
    color: #999;
    font-size: 26rpx;
    margin-top: 20rpx;
  }
}
</style> 