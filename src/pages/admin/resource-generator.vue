<template>
  <view class="container">
    <view class="header">
      <text class="title">资源生成器</text>
    </view>
    
    <view class="section">
      <view class="section-title">边框和背景图片生成</view>
      <view class="description">生成所有边框和背景图片，保存到静态资源目录。此操作仅需执行一次。</view>
      <button class="btn generate-btn" @tap="generateBordersAndBackgrounds">
        生成边框和背景
      </button>
      <view v-if="borderProgress" class="progress">
        <text class="progress-text">生成进度: {{borderProgress}}%</text>
        <view class="progress-bar" :style="{ width: borderProgress + '%' }"></view>
      </view>
    </view>
    
    <view class="section">
      <view class="section-title">图案图片生成</view>
      <view class="description">生成所有装饰图案图片，保存到静态资源目录。此操作仅需执行一次。</view>
      <button class="btn generate-btn" @tap="generatePatterns">
        生成图案
      </button>
      <view v-if="patternProgress" class="progress">
        <text class="progress-text">生成进度: {{patternProgress}}%</text>
        <view class="progress-bar" :style="{ width: patternProgress + '%' }"></view>
      </view>
    </view>
    
    <view class="section">
      <view class="section-title">导出资源说明</view>
      <view class="description">
        由于小程序权限限制，生成的资源文件无法直接保存到静态目录。请按以下步骤操作：
        <view class="steps">
          1. 点击上方按钮生成所有资源图片
          2. 生成完成后，所有资源将保存到您的相册中
          3. 请将这些图片手动下载到电脑，并放入项目的以下目录：
          <view class="code-path">/fourgrid-front/fourgrid-miniapp/static/backgrounds/</view>
          <view class="code-path">/fourgrid-front/fourgrid-miniapp/static/borders/</view>
          <view class="code-path">/fourgrid-front/fourgrid-miniapp/static/patterns/</view>
          4. 文件名应保持原样：bg-0.png, border-0.png, pattern-1.png 等
        </view>
      </view>
    </view>
    
    <view class="section">
      <view class="section-title">资源查看</view>
      <view class="description">查看已生成的静态资源和状态。</view>
      <button class="btn view-btn" @tap="checkResources">
        查看资源
      </button>
    </view>
    
    <view class="result" v-if="generatedFiles.length > 0">
      <view class="section-title">已生成的文件</view>
      <scroll-view scroll-y class="file-list">
        <view v-for="(file, index) in generatedFiles" :key="index" class="file-item">
          <text class="file-name">{{file.name}}</text>
          <text class="file-status" :class="{'success': file.success}">
            {{file.success ? '成功' : '失败'}}
          </text>
        </view>
      </scroll-view>
    </view>
    
    <!-- 用于生成资源的隐藏Canvas -->
    <canvas 
      canvas-id="borderCanvas"
      style="width:500px;height:1500px;position:fixed;top:-9999px;left:-9999px;"
    ></canvas>
    
    <canvas 
      canvas-id="patternCanvas"
      style="width:500px;height:1500px;position:fixed;top:-9999px;left:-9999px;"
    ></canvas>
    
    <canvas 
      canvas-id="bgCanvas"
      style="width:500px;height:1500px;position:fixed;top:-9999px;left:-9999px;"
    ></canvas>
  </view>
</template>

<script>
import { generateAllBorders, generateAllPatterns, generateBorderImage, generatePatternImage, generateBackgroundImage } from '@/utils/generate-resources';

export default {
  data() {
    return {
      borderProgress: 0,
      patternProgress: 0,
      generatedFiles: [],
      isGenerating: false
    };
  },
  
  methods: {
    // 生成边框和背景图片
    async generateBordersAndBackgrounds() {
      if (this.isGenerating) {
        uni.showToast({
          title: '正在生成中，请稍候',
          icon: 'none'
        });
        return;
      }
      
      this.isGenerating = true;
      this.borderProgress = 0;
      this.generatedFiles = [];
      
      uni.showLoading({
        title: '正在生成边框...'
      });
      
      try {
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
          19: '#e0e0f5'  // 藏青
        };
        
        // 生成每个边框和背景图片
        for (let i = 0; i < borderColors.length; i++) {
          // 更新进度
          this.borderProgress = Math.floor((i / borderColors.length) * 100);
          
          try {
            // 生成边框图片
            const borderPath = await generateBorderImage(i, borderColors[i].color, bgColors[i]);
            this.generatedFiles.push({
              name: `border-${i}.png`,
              path: borderPath,
              success: true
            });
            
            // 生成背景图片
            const bgPath = await generateBackgroundImage(i, bgColors[i]);
            this.generatedFiles.push({
              name: `bg-${i}.png`,
              path: bgPath,
              success: true
            });
          } catch (error) {
            console.error(`生成边框和背景${i}失败:`, error);
            this.generatedFiles.push({
              name: `border-${i}.png`,
              error: error.message,
              success: false
            });
          }
          
          // 适当延迟，避免Canvas重叠操作
          await new Promise(resolve => setTimeout(resolve, 200));
        }
        
        this.borderProgress = 100;
        uni.hideLoading();
        uni.showToast({
          title: '边框和背景生成完成',
          icon: 'success'
        });
      } catch (error) {
        console.error('生成边框和背景失败:', error);
        uni.hideLoading();
        uni.showToast({
          title: '生成失败',
          icon: 'none'
        });
      } finally {
        this.isGenerating = false;
      }
    },
    
    // 生成图案图片
    async generatePatterns() {
      if (this.isGenerating) {
        uni.showToast({
          title: '正在生成中，请稍候',
          icon: 'none'
        });
        return;
      }
      
      this.isGenerating = true;
      this.patternProgress = 0;
      this.generatedFiles = [];
      
      uni.showLoading({
        title: '正在生成图案...'
      });
      
      try {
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
          19: '#ff8c00'  // 猫咪
        };
        
        // 生成每种图案图片
        for (let i = 0; i < 20; i++) {
          // 更新进度
          this.patternProgress = Math.floor((i / 20) * 100);
          
          try {
            const icons = patternTypes[i];
            const color = patternColors[i] || '#000000';
            
            // 无图案特殊处理
            if (i === 0) {
              this.generatedFiles.push({
                name: `pattern-${i}.png`,
                path: '',
                success: true,
                note: '无图案 - 使用透明图'
              });
              continue;
            }
            
            // 生成图案图片
            const patternPath = await generatePatternImage(i, icons, color);
            this.generatedFiles.push({
              name: `pattern-${i}.png`,
              path: patternPath,
              success: true
            });
          } catch (error) {
            console.error(`生成图案${i}失败:`, error);
            this.generatedFiles.push({
              name: `pattern-${i}.png`,
              error: error.message,
              success: false
            });
          }
          
          // 适当延迟，避免Canvas重叠操作
          await new Promise(resolve => setTimeout(resolve, 200));
        }
        
        this.patternProgress = 100;
        uni.hideLoading();
        uni.showToast({
          title: '图案生成完成',
          icon: 'success'
        });
      } catch (error) {
        console.error('生成图案失败:', error);
        uni.hideLoading();
        uni.showToast({
          title: '生成失败',
          icon: 'none'
        });
      } finally {
        this.isGenerating = false;
      }
    },
    
    // 检查资源
    async checkResources() {
      uni.showLoading({
        title: '检查资源中...'
      });
      
      try {
        // 检查边框图片
        const borderFiles = [];
        for (let i = 0; i < 20; i++) {
          try {
            const path = `/static/borders/border-${i}.png`;
            // 检查图片是否存在
            await new Promise((resolve, reject) => {
              uni.getImageInfo({
                src: path,
                success: () => {
                  borderFiles.push({
                    name: `border-${i}.png`,
                    path,
                    success: true
                  });
                  resolve();
                },
                fail: () => {
                  borderFiles.push({
                    name: `border-${i}.png`,
                    path,
                    success: false,
                    error: '文件不存在'
                  });
                  resolve();
                }
              });
            });
          } catch (error) {
            borderFiles.push({
              name: `border-${i}.png`,
              success: false,
              error: error.message
            });
          }
        }
        
        // 检查图案图片
        const patternFiles = [];
        for (let i = 0; i < 20; i++) {
          if (i === 0) {
            patternFiles.push({
              name: `pattern-${i}.png`,
              success: true,
              note: '无图案 - 使用透明图'
            });
            continue;
          }
          
          try {
            const path = `/static/patterns/pattern-${i}.png`;
            // 检查图片是否存在
            await new Promise((resolve, reject) => {
              uni.getImageInfo({
                src: path,
                success: () => {
                  patternFiles.push({
                    name: `pattern-${i}.png`,
                    path,
                    success: true
                  });
                  resolve();
                },
                fail: () => {
                  patternFiles.push({
                    name: `pattern-${i}.png`,
                    path,
                    success: false,
                    error: '文件不存在'
                  });
                  resolve();
                }
              });
            });
          } catch (error) {
            patternFiles.push({
              name: `pattern-${i}.png`,
              success: false,
              error: error.message
            });
          }
        }
        
        this.generatedFiles = [...borderFiles, ...patternFiles];
        uni.hideLoading();
      } catch (error) {
        console.error('检查资源失败:', error);
        uni.hideLoading();
        uni.showToast({
          title: '检查失败',
          icon: 'none'
        });
      }
    }
  }
};
</script>

<style lang="scss">
.container {
  padding: 30rpx;
  min-height: 100vh;
}

.header {
  text-align: center;
  margin-bottom: 40rpx;
  
  .title {
    font-size: 36rpx;
    font-weight: bold;
    color: #333;
  }
}

.section {
  background-color: #fff;
  border-radius: 12rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
  
  .section-title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 20rpx;
  }
  
  .description {
    font-size: 28rpx;
    color: #666;
    margin-bottom: 30rpx;
    line-height: 1.5;
  }
  
  .steps {
    margin-top: 20rpx;
    line-height: 1.6;
  }
  
  .code-path {
    background-color: #f5f5f5;
    padding: 12rpx 20rpx;
    border-radius: 8rpx;
    margin: 10rpx 0;
    font-family: Consolas, Monaco, 'Courier New', monospace;
    font-size: 26rpx;
    color: #d81b60;
    word-break: break-all;
  }
}

.btn {
  width: 100%;
  height: 80rpx;
  line-height: 80rpx;
  border-radius: 40rpx;
  font-size: 30rpx;
  margin-bottom: 20rpx;
  
  &.generate-btn {
    background-color: #07c160;
    color: #fff;
  }
  
  &.view-btn {
    background-color: #576b95;
    color: #fff;
  }
}

.progress {
  margin-top: 20rpx;
  
  .progress-text {
    font-size: 26rpx;
    color: #666;
    margin-bottom: 10rpx;
  }
  
  .progress-bar {
    height: 16rpx;
    background-color: #07c160;
    border-radius: 8rpx;
    transition: width 0.3s;
  }
}

.result {
  background-color: #fff;
  border-radius: 12rpx;
  padding: 30rpx;
  margin-bottom: 30rpx;
  box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.05);
  
  .file-list {
    max-height: 600rpx;
  }
  
  .file-item {
    display: flex;
    justify-content: space-between;
    padding: 20rpx 0;
    border-bottom: 1rpx solid #eee;
    
    .file-name {
      font-size: 28rpx;
      color: #333;
    }
    
    .file-status {
      font-size: 28rpx;
      color: #ed4040;
      
      &.success {
        color: #07c160;
      }
    }
  }
}
</style> 