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
      <!-- 带边框和装饰的图片容器 -->
      <view 
        v-if="artwork" 
        class="grid-container"
        :class="[
          'border-color-' + borderColor,
          'pattern-' + patternType
        ]"
        ref="gridContainer"
      >
        <!-- 装饰元素 -->
        <view class="decoration">
          <view 
            v-for="(item, index) in getDecorations"
            :key="index"
            class="decor-item"
            :style="{
              top: item.top + 'rpx',
              left: item.left + 'rpx',
              transform: 'rotate(' + item.rotate + 'deg)',
              fontSize: (item.size || 28) + 'rpx',
              width: (item.size || 30) + 'rpx',
              height: (item.size || 30) + 'rpx'
            }"
          >
            <text>{{item.icon}}</text>
          </view>
        </view>
        
        <!-- 实际图片 -->
        <image 
          :src="artwork.combinedUrl" 
          mode="widthFix" 
          class="photo-grid"
          @tap="handlePreview"
        />
        
        <!-- 时间戳 -->
        <text class="timestamp">Picapica {{ currentTime }}</text>
      </view>
      <view v-else class="loading">
        <text>加载中...</text>
      </view>
    </view>

    <!-- 用于导出的隐藏Canvas -->
    <canvas 
      canvas-id="exportCanvas" 
      id="exportCanvas"
      class="export-canvas"
      ref="canvasView"
    ></canvas>

    <!-- 操作按钮 -->
    <view class="actions">
      <button class="action-btn save" @tap="handleSave">
        <text class="iconfont icon-save"></text>
        <text>保存到相册</text>
      </button>
      <button class="action-btn share" @tap="handleShare">
        <text class="iconfont icon-share"></text>
        <text>分享给好友</text>
      </button>
    </view>

    <!-- 底部信息 -->
    <view class="info">
      <view class="stats">
        <view class="stat-item">
          <text class="label">浏览</text>
          <text class="value">{{ artwork && artwork.viewCount || 0 }}</text>
        </view>
        <view class="stat-item">
          <text class="label">分享</text>
          <text class="value">{{ artwork && artwork.shareCount || 0 }}</text>
        </view>
      </view>
      <view class="time">{{ formatTime(artwork && artwork.createdAt) }}</view>
    </view>

    <!-- 隐藏的画布用于图片合成 -->
    <canvas 
      canvas-id="photoGridCanvas"
      style="width:500px;height:1500px;position:fixed;top:-9999px;left:-9999px;"
    ></canvas>
  </view>
</template>

<script>
import { artworkApi } from '@/utils/api';
import { saveImageToAlbum, previewImage } from '@/utils/image';

export default {
  data() {
    return {
      artwork: null,
      photos: [],
      borderColor: 0, // 边框颜色索引
      patternType: 0, // 装饰图案索引
      currentTime: '', // 当前时间
    };
  },

  computed: {
    // 获取当前边框的装饰元素 - 从首页复制过来
    getDecorations() {
      // 装饰类型映射表
      const patternTypes = {
        0: [], // 无图案
        1: ['💗', '💖', '💓', '💕',  '💞'], // 爱心系列
        2: ['⭐', '✨', '🌟',  '💫'], // 星星系列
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

      // 如果选择了"无图案"，返回空数组
      if (this.patternType === 0) {
        return [];
      }

      const currentDecor = patternTypes[this.patternType];
      const decorations = [];
      
      const containerWidth = 500; // 容器宽度
      const containerHeight = 1500; // 容器高度
      const borderWidth = 15; // 边框宽度，与CSS中的border-width相同
      const decorSize = 26; // 装饰元素大小
      
      // 计算边框上的位置
      // 顶部边框中心线
      const topBorderY = borderWidth / 2;
      // 底部边框中心线
      const bottomBorderY = containerHeight - borderWidth / 2;
      // 左侧边框中心线
      const leftBorderX = borderWidth / 2;
      // 右侧边框中心线
      const rightBorderX = containerWidth - borderWidth / 2;
      
      // 计算可用分布区域的边界
      const leftX = 0; // 从容器最左侧开始
      const rightX = containerWidth; // 到容器最右侧结束
      const topY = 120; // 从容器最顶部开始
      const bottomY = containerHeight - 60; // 为时间戳预留空间

      // 仅在边框上分布装饰元素
      const topBottomCount = 8; // 顶部和底部每边的装饰元素数量
      const leftRightCount = 22; // 左侧和右侧每边的装饰元素数量
      
      // 计算间距
      const topSpacing = (rightX - leftX) / (topBottomCount - 1);
      const leftSpacing = (bottomY - topY) / (leftRightCount - 1);
      
      // 顶部边框装饰
      for (let i = 0; i < topBottomCount; i++) {
        decorations.push({
          icon: currentDecor[Math.floor(Math.random() * currentDecor.length)],
          left: leftX + (i * topSpacing) - decorSize / 2,
          top: topBorderY - decorSize / 2,
          rotate: 0,
          size: decorSize
        });
      }
      
      // 底部边框装饰
      for (let i = 0; i < topBottomCount; i++) {
        decorations.push({
          icon: currentDecor[Math.floor(Math.random() * currentDecor.length)],
          left: leftX + (i * topSpacing) - decorSize / 2,
          top: bottomBorderY - decorSize / 2,
          rotate: 0,
          size: decorSize
        });
      }
      
      // 左侧边框装饰
      for (let i = 0; i < leftRightCount - 1; i++) { // 避开顶部和底部的重叠
        decorations.push({
          icon: currentDecor[Math.floor(Math.random() * currentDecor.length)],
          left: leftBorderX - decorSize / 2,
          top: topY + (i * leftSpacing) - decorSize / 2,
          rotate: 0,
          size: decorSize
        });
      }
      
      // 右侧边框装饰
      for (let i = 0; i < leftRightCount - 1; i++) { // 避开顶部和底部的重叠
        decorations.push({
          icon: currentDecor[Math.floor(Math.random() * currentDecor.length)],
          left: rightBorderX - decorSize / 2,
          top: topY + (i * leftSpacing) - decorSize / 2,
          rotate: 0,
          size: decorSize
        });
      }
      
      // 添加四个角落的装饰元素
      // 左上角
      decorations.push({
          icon: currentDecor[Math.floor(Math.random() * currentDecor.length)],
          left: leftBorderX + decorSize / 2,
          top: topBorderY + decorSize / 2,
          rotate: 0,
          size: decorSize
      });
      
      // 右上角
      decorations.push({
          icon: currentDecor[Math.floor(Math.random() * currentDecor.length)],
          left: rightBorderX - decorSize * 1.5,
          top: topBorderY + decorSize / 2,
          rotate: 0,
          size: decorSize
      });
      
      // 左下角
      decorations.push({
          icon: currentDecor[Math.floor(Math.random() * currentDecor.length)],
          left: leftBorderX + decorSize / 2,
          top: bottomBorderY - decorSize * 1.5,
          rotate: 0,
          size: decorSize
      });
      
      // 右下角
      decorations.push({
          icon: currentDecor[Math.floor(Math.random() * currentDecor.length)],
          left: rightBorderX - decorSize * 1.5,
          top: bottomBorderY - decorSize * 1.5,
          rotate: 0,
          size: decorSize
      });
      
      return decorations;
    }
  },

  methods: {
    // 格式化时间
    formatTime(timestamp) {
      if (!timestamp) return '';
      const date = new Date(timestamp);
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    },

    // 更新时间的方法 - 与首页一致
    updateTime() {
      const now = new Date();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      const day = String(now.getDate()).padStart(2, '0');
      const year = now.getFullYear();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      this.currentTime = `${month}/${day}/${year} ${hours}:${minutes}`;
    },

    // 获取作品详情
    async loadArtwork(id) {
      try {
        this.artwork = await artworkApi.getArtworkDetail(id);
        // 增加浏览次数
        await artworkApi.increaseViewCount(id);
      } catch (error) {
        console.error('加载作品失败:', error);
        uni.showToast({
          title: '加载失败',
          icon: 'none'
        });
      }
    },

    // 返回上一页
    handleBack() {
      uni.navigateBack();
    },

    // 预览图片
    handlePreview() {
      if (this.artwork?.combinedUrl) {
        previewImage(this.artwork.combinedUrl, [this.artwork.combinedUrl]);
      }
    },

    // 保存到相册 - 使用与首页相同的canvas绘制逻辑
    async handleSave() {
      if (!this.artwork?.combinedUrl) return;
      
      try {
        uni.showLoading({
          title: '保存中...'
        });
        
        // 绘制图像到Canvas
        const canvas = await this.drawImageToCanvas();
        
        // 导出为图片
        const tempFilePath = await this.canvasToTempFilePath(canvas);
        
        // 保存到相册
        await new Promise((resolve, reject) => {
          uni.saveImageToPhotosAlbum({
            filePath: tempFilePath,
            success: resolve,
            fail: reject
          });
        });
        
        uni.hideLoading();
        uni.showToast({
          title: '保存成功',
          icon: 'success'
        });
      } catch (error) {
        uni.hideLoading();
        console.error('保存失败:', error);
        // 如果是权限问题，提示用户授权
        if (error.errMsg && error.errMsg.includes('auth')) {
          uni.showModal({
            title: '提示',
            content: '需要相册权限才能保存图片，是否前往设置？',
            success: (res) => {
              if (res.confirm) {
                // 打开设置页
                uni.openSetting();
              }
            }
          });
        } else {
          uni.showToast({
            title: '保存失败',
            icon: 'none'
          });
        }
      }
    },
    
    // 绘制图片到Canvas - 与首页保持一致
    async drawImageToCanvas() {
      return new Promise(async (resolve, reject) => {
        try {
          // 1. 创建canvas上下文
          const canvasId = 'photoGridCanvas';
          
          // 确保DOM已渲染
          await this.$nextTick();
          
          // 获取canvas上下文
          const ctx = uni.createCanvasContext(canvasId, this);
          
          // 设置画布参数
          const containerWidth = 500;
          const containerHeight = 1500;
          const borderRadius = 20;
          const borderWidth = this.borderColor === 8 ? 20 : 15; // 黑色边框特殊处理
          
          // 获取边框颜色
          const borderColors = {
            0: '#ff9eb5', // 粉色
            1: '#4a7bff', // 蓝色
            2: '#47c1ff', // 浅蓝
            3: '#ffb347', // 橙色
            4: '#c490e4', // 紫色
            5: '#ff7c7c', // 红色
            6: '#7dd181', // 绿色
            7: '#5d9cec', // 深蓝
            8: '#333333', // 黑色
            9: '#9e9e9e', // 灰色
            10: '#a67c52', // 咖啡
            11: '#c0c0c0', // 银色
            12: '#e6c200', // 金色
            13: '#98d8d8', // 薄荷
            14: '#ff7f50', // 珊瑚
            15: '#ff1493', // 玫红
            16: '#40e0d0', // 青色
            17: '#8b0000', // 酒红
            18: '#006400', // 墨绿
            19: '#000080'  // 藏青
          };
          const borderColor = borderColors[this.borderColor] || '#ff9eb5';
          
          // 确定背景颜色
          const bgColors = {
            0: '#fff5f7', // 粉色
            1: '#e6f2ff', // 蓝色
            2: '#e6faff', // 浅蓝
            3: '#fff8ee', // 橙色
            4: '#f9f0ff', // 紫色
            5: '#fff0f0', // 红色
            6: '#f0fff4', // 绿色
            7: '#f0f8ff', // 深蓝
            8: '#f8f8f8', // 黑色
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
            19: '#e0e0f5'  // 藏青
          };
          const backgroundColor = bgColors[this.borderColor] || '#fff5f7';
          
          // 2. 绘制边框和背景
          // 首先清空画布
          ctx.clearRect(0, 0, containerWidth, containerHeight);
          
          // 绘制整个容器带边框
          ctx.setStrokeStyle(borderColor);
          ctx.setLineWidth(borderWidth);
          ctx.setFillStyle(backgroundColor);
          ctx.beginPath();
          this.drawRoundRect(ctx, borderWidth/2, borderWidth/2, containerWidth-borderWidth, containerHeight-borderWidth, borderRadius);
          ctx.fill();
          ctx.stroke();
          
          // 3. 绘制图片
          const padding = 40; // 内边距，与CSS中的padding一致
          const photoWidth = containerWidth - (padding * 2);
          
          // 添加已合成的图片
          if (this.artwork?.combinedUrl) {
            // 获取四格照片的原始路径数组
            const photos = uni.getStorageSync('gridPhotos') || [];
            
            if (photos.length === 4) {
              // 如果有原始照片数组，绘制四张照片
              const photoHeight = 230; // 照片高度
              const photoSpacing = 20; // 照片间距
              
              // 计算照片位置
              const photoPositions = [
                { x: padding, y: padding },
                { x: padding, y: padding + photoHeight + photoSpacing },
                { x: padding, y: padding + (photoHeight + photoSpacing) * 2 },
                { x: padding, y: padding + (photoHeight + photoSpacing) * 3 }
              ];
              
              // 绘制每张照片
              for (let i = 0; i < 4; i++) {
                if (photos[i]) {
                  ctx.drawImage(photos[i], photoPositions[i].x, photoPositions[i].y, photoWidth, photoHeight);
                }
              }
            } else {
              // 如果没有原始照片数组，直接绘制合成后的图片
              ctx.drawImage(this.artwork.combinedUrl, padding, padding, photoWidth, photoHeight * 4 + 60);
            }
          }
          
          // 4. 绘制装饰元素
          if (this.patternType !== 0) {
            const decorItems = this.getDecorations;
            
            // 根据图案索引获取颜色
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
              19: '#ff8c00'  // 猫咪
            };
            
            const decorColor = patternColors[this.patternType] || '#000000';
            
            ctx.setFillStyle(decorColor);
            ctx.setTextAlign('center');
            ctx.setTextBaseline('middle');
            
            // 遍历所有装饰元素并绘制
            for (const item of decorItems) {
              ctx.save();
              ctx.translate(item.left + item.size / 2, item.top + item.size / 2);
              ctx.rotate(item.rotate * Math.PI / 180);
              
              // 根据图案尺寸设置字体大小
              ctx.setFontSize(item.size);
              
              // 绘制图案
              ctx.fillText(item.icon, 0, 0);
              ctx.restore();
            }
          }
          
          // 5. 绘制时间戳
          const timestampY = containerHeight - 40; // 调整位置与首页一致
          
          ctx.setFillStyle('#666');
          ctx.setFontSize(22);
          ctx.setTextAlign('center');
          ctx.setTextBaseline('middle');
          ctx.fillText(`Picapica ${this.currentTime}`, containerWidth / 2, timestampY);
          
          // 执行绘制
          ctx.draw(false, () => {
            // 延迟一点时间确保canvas已经绘制完成
            setTimeout(() => {
              // 返回canvas节点供后续处理
              resolve({
                canvasId,
                width: containerWidth,
                height: containerHeight
              });
            }, 500); // 增加延迟时间，确保复杂绘制能够完成
          });
        } catch (error) {
          console.error('绘制Canvas失败:', error);
          reject(error);
        }
      });
    },
    
    // 绘制圆角矩形 - 与首页保持一致
    drawRoundRect(ctx, x, y, width, height, radius) {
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
      // 回到起点
      ctx.arc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5);
      ctx.closePath();
    },
    
    // 将Canvas导出为临时文件路径 - 与首页保持一致
    async canvasToTempFilePath(canvas) {
      return new Promise((resolve, reject) => {
        uni.canvasToTempFilePath({
          canvasId: canvas.canvasId,
          width: canvas.width,
          height: canvas.height,
          destWidth: canvas.width * 2, // 使用2倍分辨率提高清晰度
          destHeight: canvas.height * 2,
          quality: 1,
          success: (res) => {
            resolve(res.tempFilePath);
          },
          fail: (err) => {
            console.error('导出图片失败:', err);
            reject(err);
          }
        }, this);
      });
    },

    // 分享
    async handleShare() {
      if (!this.artwork?.id) return;
      try {
        await artworkApi.increaseShareCount(this.artwork.id);
      } catch (error) {
        console.error('分享失败:', error);
      }
    }
  },

  onLoad() {
    // 从本地存储获取生成的图片和样式设置
    const generatedImage = uni.getStorageSync('generatedImage');
    const photos = uni.getStorageSync('gridPhotos');
    
    // 获取边框颜色和图案设置
    this.borderColor = uni.getStorageSync('borderColor') || 0;
    this.patternType = uni.getStorageSync('patternType') || 0;
    
    // 更新时间 - 与首页一致
    this.updateTime();
    
    if (generatedImage) {
      // 创建作品对象
      this.artwork = {
        combinedUrl: generatedImage, // 使用生成的完整图片
        viewCount: 0,
        shareCount: 0,
        createdAt: new Date().getTime()
      };
    } else if (photos) {
      this.photos = photos;
      // 创建临时的作品对象
      this.artwork = {
        combinedUrl: photos[0], // 暂时使用第一张照片作为预览
        viewCount: 0,
        shareCount: 0,
        createdAt: new Date().getTime()
      };
    }
  },

  // 分享配置
  onShareAppMessage() {
    if (this.artwork) {
      return {
        title: '快来看看我的四格照片！',
        path: `/pages/preview/index?id=${this.artwork.id}`,
        imageUrl: this.artwork.combinedUrl
      };
    }
    return {
      title: '人生四格 - 记录精彩瞬间',
      path: '/pages/index/index'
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
  background-color: transparent; // 改为透明背景
  border-radius: 20rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0; // 移除内边距，确保边框正确显示
}

.actions {
  display: flex;
  justify-content: space-between;
  padding: 0 40rpx;
  margin: 30rpx 0 40rpx 0; // 增加与预览图的间距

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
      background-color: #07c160;
      color: #fff;
    }

    &.share {
      background-color: #fff;
      color: #07c160;
      border: 2rpx solid #07c160;
    }
  }
}

.info {
  padding: 0 40rpx;

  .stats {
    display: flex;
    margin-bottom: 20rpx;

    .stat-item {
      margin-right: 40rpx;
      
      .label {
        font-size: 24rpx;
        color: #999;
        margin-right: 10rpx;
      }

      .value {
        font-size: 24rpx;
        color: #333;
      }
    }
  }

  .time {
    font-size: 24rpx;
    color: #999;
  }
}

/* 从首页复制的样式，以确保边框和装饰效果一致 */
.grid-container {
  width: 500rpx;
  height: 1500rpx; // 固定高度与首页一致
  border-radius: 20rpx;
  position: relative;
  overflow: hidden;
  margin: 0 auto;
  padding: 40rpx 40rpx 100rpx 40rpx; // 保持与首页的padding一致
  display: flex;
  flex-direction: column;
  justify-content: space-between; // 让照片均匀分布
  box-sizing: border-box;

  // 基础边框样式
  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    border-radius: 20rpx;
    z-index: -1;
    border-width: 15rpx;
    border-style: solid;
  }

  // 装饰元素基础样式
  .decoration {
    position: absolute;
    pointer-events: none;
    z-index: 2;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    overflow: visible;
    border-radius: 20rpx;

    // 装饰元素容器
    .decor-item {
      position: absolute;
      font-size: 26rpx;
      display: flex;
      justify-content: center;
      align-items: center;
      width: 26rpx;
      height: 26rpx;
      opacity: 0.95;
      transition: all 0.3s ease;
      transform-origin: center center;
    }
  }
  
  // 照片样式
  .photo-grid {
    width: 100%;
    z-index: 1;
    border-radius: 8rpx;
    position: relative;
  }
  
  // 时间戳样式
  .timestamp {
    position: absolute;
    bottom: 25rpx;
    left: 0;
    right: 0;
    text-align: center;
    font-size: 22rpx;
    color: #666;
    font-family: 'Courier New', monospace;
    letter-spacing: 1rpx;
    white-space: nowrap;
    padding: 8rpx 0;
    z-index: 3;
    margin: 0 auto;
    width: 80%;
    border-radius: 15rpx;
  }
}

.loading {
  height: 400rpx;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #999;
}

// 边框颜色样式 - 每种颜色对应一个类
.border-color-0 {
  background: #fff5f7; // 柔和粉色背景
  &::before {
    border-color: #ff9eb5; // 温柔粉色边框
    background: linear-gradient(45deg, #fff5f7, #ffecf0);
  }
}

.border-color-1 {
  background: #e6f2ff; // 优雅蓝色背景
  &::before {
    border-color: #4a7bff; // 优雅蓝色边框
    background: linear-gradient(45deg, #e6f2ff, #d9e9ff);
  }
}

.border-color-2 {
  background: #e6faff; // 清新浅蓝背景
  &::before {
    border-color: #47c1ff; // 清新浅蓝边框
    background: linear-gradient(45deg, #e6faff, #d9f5ff);
  }
}

.border-color-3 {
  background: #fff8ee; // 温暖橙色背景
  &::before {
    border-color: #ffb347; // 温暖橙色边框
    background: linear-gradient(45deg, #fff8ee, #fff2dd);
  }
}

.border-color-4 {
  background: #f9f0ff; // 梦幻紫色背景
  &::before {
    border-color: #c490e4; // 梦幻紫色边框
    background: linear-gradient(45deg, #f9f0ff, #f2e6ff);
  }
}

.border-color-5 {
  background: #fff0f0; // 温柔红色背景
  &::before {
    border-color: #ff7c7c; // 温柔红色边框
    background: linear-gradient(45deg, #fff0f0, #ffe6e6);
  }
}

.border-color-6 {
  background: #f0fff4; // 自然绿色背景
  &::before {
    border-color: #7dd181; // 自然绿色边框
    background: linear-gradient(45deg, #f0fff4, #e6ffe9);
  }
}

.border-color-7 {
  background: #f0f8ff; // 深邃蓝色背景
  &::before {
    border-color: #5d9cec; // 深邃蓝色边框
    background: linear-gradient(45deg, #f0f8ff, #e6f3ff);
  }
}

.border-color-8 {
  background: #f8f8f8; // 经典黑色背景
  &::before {
    border-color: #333333; // 经典黑色边框
    background: linear-gradient(45deg, #f8f8f8, #f0f0f0);
    border-width: 20rpx; // 加粗黑色边框
  }
}

.border-color-9 {
  background: #f5f5f5; // 高级灰色背景
  &::before {
    border-color: #9e9e9e; // 高级灰色边框
    background: linear-gradient(45deg, #f5f5f5, #ebebeb);
  }
}

.border-color-10 {
  background: #fff8f4; // 温润咖啡背景
  &::before {
    border-color: #a67c52; // 温润咖啡边框
    background: linear-gradient(45deg, #fff8f4, #fff0e8);
  }
}

.border-color-11 {
  background: #fafafa; // 闪耀银色背景
  &::before {
    border-color: #c0c0c0; // 闪耀银色边框
    background: linear-gradient(45deg, #fafafa, #f0f0f0);
  }
}

.border-color-12 {
  background: #fffcf0; // 高贵金色背景
  &::before {
    border-color: #e6c200; // 高贵金色边框
    background: linear-gradient(45deg, #fffcf0, #fff8e0);
  }
}

.border-color-13 {
  background: #e0f5f5; // 薄荷色背景
  &::before {
    border-color: #98d8d8; // 薄荷色边框
    background: linear-gradient(45deg, #e0f5f5, #d0f0f0);
  }
}

.border-color-14 {
  background: #fff0eb; // 珊瑚色背景
  &::before {
    border-color: #ff7f50; // 珊瑚色边框
    background: linear-gradient(45deg, #fff0eb, #ffe5dc);
  }
}

.border-color-15 {
  background: #ffe0f0; // 玫红色背景
  &::before {
    border-color: #ff1493; // 玫红色边框
    background: linear-gradient(45deg, #ffe0f0, #ffd0e6);
  }
}

.border-color-16 {
  background: #e0ffff; // 青色背景
  &::before {
    border-color: #40e0d0; // 青色边框
    background: linear-gradient(45deg, #e0ffff, #d0f5f5);
  }
}

.border-color-17 {
  background: #ffe0e0; // 酒红色背景
  &::before {
    border-color: #8b0000; // 酒红色边框
    background: linear-gradient(45deg, #ffe0e0, #ffd0d0);
  }
}

.border-color-18 {
  background: #e0f5e0; // 墨绿色背景
  &::before {
    border-color: #006400; // 墨绿色边框
    background: linear-gradient(45deg, #e0f5e0, #d0f0d0);
  }
}

.border-color-19 {
  background: #e0e0f5; // 藏青色背景
  &::before {
    border-color: #000080; // 藏青色边框
    background: linear-gradient(45deg, #e0e0f5, #d0d0f0);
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
  font-family: 'SimSun', serif;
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

.export-canvas {
  position: fixed;
  left: -2000px;
  top: -2000px;
  width: 500rpx;
  height: 1500rpx;
  z-index: -9999;
  opacity: 0;
  pointer-events: none;
}
</style> 