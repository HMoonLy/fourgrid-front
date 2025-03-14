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
        v-if="artwork" 
        :src="artwork.combinedUrl" 
        mode="widthFix" 
        class="artwork"
        @tap="handlePreview"
      />
      <view v-else class="loading">
        <text>加载中...</text>
      </view>
    </view>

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


    
  </view>
</template>

<script>
import { artworkApi } from '@/utils/api';
import { saveImageToAlbum, previewImage } from '@/utils/image';

export default {
  data() {
    return {
      artwork: null,
      photos: []
    };
  },

  methods: {
    // 格式化时间
    formatTime(timestamp) {
      if (!timestamp) return '';
      const date = new Date(timestamp);
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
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

    // 保存到相册
    async handleSave() {
      if (!this.artwork?.combinedUrl) return;
      try {
        // 使用uni.saveImageToPhotosAlbum保存图片
        await new Promise((resolve, reject) => {
          uni.saveImageToPhotosAlbum({
            filePath: this.artwork.combinedUrl,
            success: resolve,
            fail: reject
          });
        });
        
        uni.showToast({
          title: '保存成功',
          icon: 'success'
        });
      } catch (error) {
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
    // 从本地存储获取生成的图片
    const generatedImage = uni.getStorageSync('generatedImage');
    const photos = uni.getStorageSync('gridPhotos');
    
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
  background-color: #fff;
  border-radius: 20rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20rpx;

  .artwork {
    width: 100%;
    display: block;
    max-width: 500rpx; // 与首页宽度一致
    border-radius: 20rpx; // 保持与首页相同的圆角
  }

  .loading {
    height: 400rpx;
    display: flex;
    justify-content: center;
    align-items: center;
    color: #999;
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
</style> 