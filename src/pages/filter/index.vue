<template>
  <view class="container">
    <!-- 预览区域 -->
    <view class="preview">
      <image 
        :src="currentPhoto" 
        :style="previewStyle"
        mode="aspectFit" 
        class="preview-image"
      />
    </view>

    <!-- 滤镜列表 -->
    <scroll-view class="filter-list" scroll-x show-scrollbar="false">
      <view class="filter-row">
        <view
          v-for="(filter, index) in filters"
          :key="index"
          class="filter-item"
          :class="{ active: currentFilterIndex === index }"
          @tap="handleSelectFilter(index)"
        >
          <image
            :src="currentPhoto"
            :style="filterStyles[index]"
            mode="aspectFill"
            class="filter-preview"
          />
          <text class="filter-name">{{ filter.name }}</text>
        </view>
      </view>
    </scroll-view>

    <view class="action-bar">
      <button class="confirm-btn" @tap="handleSave">确定</button>
    </view>
  </view>
</template>

<script>
import { PHOTO_FILTERS, getPhotoFilterStyle, normalizePhotoFilterIndex } from '@/utils/photo-filters';

export default {
  data() {
    return {
      currentPhoto: '',
      currentFilterIndex: 0,
      photoIndex: 0,
      filters: PHOTO_FILTERS
    };
  },

  computed: {
    // 预览图的滤镜样式
    previewStyle() {
      return this.formatFilterStyle(this.currentFilterIndex);
    },
    // 所有滤镜的样式数组
    filterStyles() {
      return this.filters.map((_, index) => this.formatFilterStyle(index));
    }
  },

  methods: {
    formatFilterStyle(index) {
      return getPhotoFilterStyle(index);
    },

    handleBack() {
      uni.navigateBack();
    },

    handleSelectFilter(index) {
      this.currentFilterIndex = normalizePhotoFilterIndex(index);
    },

    handleSave() {
      try {
        const storedFilters = uni.getStorageSync('photoFilters');
        const filterSettings = [0, 0, 0, 0].map((_, index) => {
          return normalizePhotoFilterIndex(Array.isArray(storedFilters) ? storedFilters[index] : 0);
        });

        filterSettings[this.photoIndex] = this.currentFilterIndex;
        uni.setStorageSync('photoFilters', filterSettings);

        const pages = getCurrentPages();
        const prevPage = pages[pages.length - 2];
        if (prevPage && prevPage.$vm && typeof prevPage.$vm.updatePhotoFilter === 'function') {
          prevPage.$vm.updatePhotoFilter(this.photoIndex, this.currentFilterIndex);
        }

        uni.showToast({
          title: '已保存',
          icon: 'success',
          duration: 600
        });

        setTimeout(() => {
          uni.navigateBack();
        }, 600);
      } catch (error) {
        console.error('保存滤镜设置失败:', error);
        uni.showToast({
          title: '保存失败',
          icon: 'none'
        });
      }
    }
  },

  onLoad(options) {
    // 获取传入的照片索引
    const nextIndex = Number(options.index || 0);
    this.photoIndex = Number.isInteger(nextIndex) && nextIndex >= 0 && nextIndex < 4 ? nextIndex : 0;

    // 获取照片数组
    const photos = uni.getStorageSync('gridPhotos');
    if (photos && photos[this.photoIndex]) {
      this.currentPhoto = photos[this.photoIndex];
    } else {
      uni.showToast({
        title: '照片不存在',
        icon: 'none'
      });
    }

    // 获取当前的滤镜设置
    const filterSettings = uni.getStorageSync('photoFilters');
    if (filterSettings && filterSettings[this.photoIndex] !== undefined) {
      this.currentFilterIndex = normalizePhotoFilterIndex(filterSettings[this.photoIndex]);
    }
  }
};
</script>

<style lang="scss">
.container {
  height: 100vh;
  min-height: 100vh;
  background: #000;
  display: flex;
  flex-direction: column;
}

.preview {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40rpx;

  .preview-image {
    width: 100%;
    height: 750rpx;
  }
}

.filter-list {
  flex-shrink: 0;
  height: 214rpx;
  white-space: nowrap;
  background: rgba(0,0,0,0.8);
  box-sizing: border-box;

  .filter-row {
    height: 100%;
    display: flex;
    align-items: flex-start;
    padding: 20rpx 24rpx 26rpx;
    box-sizing: border-box;
  }

  .filter-item {
    flex: 0 0 152rpx;
    height: 186rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-right: 18rpx;
    box-sizing: border-box;

    &.active {
      .filter-preview {
        border: 4rpx solid #fff;
      }
      .filter-name {
        color: #fff;
      }
    }

    .filter-preview {
      width: 144rpx;
      height: 144rpx;
      border-radius: 8rpx;
      border: 4rpx solid transparent;
      box-sizing: border-box;
    }

    .filter-name {
      width: 100%;
      height: 34rpx;
      line-height: 34rpx;
      margin-top: 8rpx;
      display: block;
      text-align: center;
      font-size: 22rpx;
      color: rgba(255,255,255,0.8);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}

.action-bar {
  flex-shrink: 0;
  padding: 18rpx 32rpx calc(18rpx + env(safe-area-inset-bottom));
  background: rgba(0,0,0,0.92);
  box-sizing: border-box;

  .confirm-btn {
    width: 100%;
    height: 84rpx;
    line-height: 84rpx;
    border-radius: 42rpx;
    background: #ffffff;
    color: #111111;
    font-size: 30rpx;
    font-weight: 600;
  }
}
</style>
