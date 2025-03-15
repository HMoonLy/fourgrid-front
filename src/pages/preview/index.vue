<template>
  <view class="container">
    <!-- 顶部导航栏 -->
    <view class="header">
      <view class="back-btn" @tap="handleBack">
        <text class="icon">←</text>
      </view>
      <text class="title">预览成片</text>
    </view>

    <!-- 图片预览区域 -->
    <view class="preview-container">
      <image 
        v-if="generatedImage" 
        :src="generatedImage" 
        mode="widthFix" 
        class="preview-image"
        @error="handleImageError"
        @load="handleImageLoad"
      />
      <view v-else class="loading">
        <text>图片生成中...</text>
      </view>
    </view>

    <!-- 操作按钮 -->
    <view class="actions">
      <button class="action-btn save-btn" @tap="saveToAlbum">
        <text class="action-icon">💾</text>
        <text>保存到相册</text>
      </button>
      <button class="action-btn share-btn" @tap="handleShare">
        <text class="action-icon">🔗</text>
        <text>分享</text>
      </button>
    </view>
  </view>
</template>

<script>
import { saveImageToAlbum } from '@/utils/image-exporter';

export default {
  data() {
    return {
      generatedImage: '',
      isSaving: false
    };
  },

  onLoad() {
    this.loadGeneratedImage();
  },

  methods: {
    // 加载生成的图片
    loadGeneratedImage() {
      try {
        const imagePath = uni.getStorageSync('generatedImage');
        if (!imagePath) {
          uni.showToast({
            title: '图片未生成',
            icon: 'none'
          });
          setTimeout(() => {
            uni.navigateBack();
          }, 1500);
          return;
        }
        
        this.generatedImage = imagePath;
      } catch (error) {
        console.error('获取图片失败:', error);
        uni.showToast({
          title: '获取图片失败',
          icon: 'none'
        });
      }
    },

    // 处理返回
    handleBack() {
      uni.navigateBack();
    },

    // 保存到相册
    async saveToAlbum() {
      if (this.isSaving) return;
      
      if (!this.generatedImage) {
        uni.showToast({
          title: '图片未加载完成',
          icon: 'none'
        });
        return;
      }
      
      this.isSaving = true;
      uni.showLoading({
        title: '保存中...'
      });
      
      try {
        await saveImageToAlbum(this.generatedImage);
        uni.hideLoading();
      } catch (err) {
        uni.hideLoading();
        console.error('保存失败:', err);
        
        // 已在工具函数中处理了授权问题
        if (err.type !== 'auth') {
          uni.showToast({
            title: '保存失败',
            icon: 'none'
          });
        }
      } finally {
        this.isSaving = false;
      }
    },

    // 显示授权提示 - 保留为备用
    showAuthModal() {
      uni.showModal({
        title: '提示',
        content: '需要您授权保存图片到相册',
        confirmText: '去设置',
        cancelText: '取消',
        success: (res) => {
          if (res.confirm) {
            uni.openSetting();
          }
        }
      });
    },

    // 处理分享
    handleShare() {
      uni.showShareMenu({
        withShareTicket: true,
        menus: ['shareAppMessage', 'shareTimeline']
      });
    },

    // 处理图片加载错误
    handleImageError() {
      uni.showToast({
        title: '图片加载失败',
        icon: 'none'
      });
    },

    // 处理图片加载成功
    handleImageLoad() {
      console.log('图片加载成功');
    }
  }
};
</script>

<style lang="scss" scoped>
.container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  background-color: #f5f5f5;
  padding-bottom: 60rpx;
}

.header {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 88rpx;
  background-color: #ffffff;
  border-bottom: 1rpx solid #f0f0f0;
  
  .title {
    font-size: 34rpx;
    font-weight: bold;
    color: #333;
  }
  
  .back-btn {
    position: absolute;
    left: 30rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    
    .icon {
      font-size: 40rpx;
      color: #333;
    }
  }
}

.preview-container {
  flex: 1;
  padding: 30rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  
  .preview-image {
    width: 380rpx;
    max-height: 1050rpx;
    border-radius: 12rpx;
    box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
  }
  
  .loading {
    padding: 60rpx;
    text-align: center;
    color: #999;
  }
}

.actions {
  display: flex;
  justify-content: space-around;
  padding: 30rpx;
  
  .action-btn {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 20rpx 40rpx;
    border-radius: 40rpx;
    font-size: 28rpx;
    
    .action-icon {
      font-size: 40rpx;
      margin-bottom: 10rpx;
    }
    
    &.save-btn {
      background-color: #07c160;
      color: #fff;
    }
    
    &.share-btn {
      background-color: #576b95;
      color: #fff;
    }
  }
}
</style> 