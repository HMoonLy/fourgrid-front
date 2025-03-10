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
          <text class="value">{{ artwork?.viewCount || 0 }}</text>
        </view>
        <view class="stat-item">
          <text class="label">分享</text>
          <text class="value">{{ artwork?.shareCount || 0 }}</text>
        </view>
      </view>
      <view class="time">{{ formatTime(artwork?.createdAt) }}</view>
    </view>
  </view>
</template>

<script>
import { ref, onMounted } from 'vue';
import { artworkApi } from '@/utils/api';
import { saveImageToAlbum, previewImage } from '@/utils/image';

export default {
  setup() {
    const artwork = ref(null);

    // 格式化时间
    const formatTime = (timestamp) => {
      if (!timestamp) return '';
      const date = new Date(timestamp);
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    };

    // 获取作品详情
    const loadArtwork = async (id) => {
      try {
        artwork.value = await artworkApi.getArtworkDetail(id);
        // 增加浏览次数
        await artworkApi.increaseViewCount(id);
      } catch (error) {
        console.error('加载作品失败:', error);
        uni.showToast({
          title: '加载失败',
          icon: 'none'
        });
      }
    };

    onMounted(() => {
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1];
      const { id } = currentPage.$page.options;
      if (id) {
        loadArtwork(id);
      }
    });

    // 返回上一页
    const handleBack = () => {
      uni.navigateBack();
    };

    // 预览图片
    const handlePreview = () => {
      if (artwork.value?.combinedUrl) {
        previewImage(artwork.value.combinedUrl, [artwork.value.combinedUrl]);
      }
    };

    // 保存到相册
    const handleSave = async () => {
      if (!artwork.value?.combinedUrl) return;

      try {
        await saveImageToAlbum(artwork.value.combinedUrl);
      } catch (error) {
        console.error('保存失败:', error);
      }
    };

    // 分享
    const handleShare = async () => {
      if (!artwork.value?.id) return;

      try {
        await artworkApi.increaseShareCount(artwork.value.id);
      } catch (error) {
        console.error('分享失败:', error);
      }
    };

    return {
      artwork,
      formatTime,
      handleBack,
      handlePreview,
      handleSave,
      handleShare
    };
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

  .artwork {
    width: 100%;
    display: block;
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