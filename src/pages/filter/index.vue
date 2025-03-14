<template>
  <view class="container">
    <!-- 顶部操作栏 -->
    <view class="header">
      <text class="back" @tap="handleBack">返回</text>
      <text class="title">选择滤镜</text>
      <text class="save" @tap="handleSave">确定</text>
    </view>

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
    <scroll-view class="filter-list" scroll-x>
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
    </scroll-view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      currentPhoto: '',
      currentFilterIndex: 0,
      photoIndex: 0,
      filters: [
        { name: '原图', style: '' },
        { name: '暖阳', style: 'sepia(0.5) brightness(1.1) saturate(1.2)' },
        { name: '黑白', style: 'grayscale(1)' },
        { name: '复古', style: 'sepia(0.8)' },
        { name: '清新', style: 'brightness(1.1) contrast(1.1) saturate(1.1)' },
        { name: '淡雅', style: 'brightness(1.1) sepia(0.3) saturate(1.3)' },
        { name: '粉嫩', style: 'brightness(1.1) saturate(1.1) hue-rotate(330deg)' },
        { name: '冷色', style: 'brightness(1.2) contrast(0.85) saturate(0.75)' },
        { name: '胶片', style: 'contrast(1.1) brightness(0.85) sepia(0.2)' },
        { name: '日系', style: 'brightness(1.2) contrast(0.9) saturate(1.2)' }
      ]
    };
  },

  computed: {
    // 预览图的滤镜样式
    previewStyle() {
      return {
        filter: this.filters[this.currentFilterIndex].style
      };
    },
    // 所有滤镜的样式数组
    filterStyles() {
      return this.filters.map(filter => ({
        filter: filter.style
      }));
    }
  },

  methods: {
    handleBack() {
      uni.navigateBack();
    },

    handleSelectFilter(index) {
      this.currentFilterIndex = index;
    },

    handleSave() {
      try {
        // 获取当前的滤镜设置数组
        let filterSettings = uni.getStorageSync('photoFilters') || [0, 0, 0, 0];
        // 更新当前照片的滤镜设置
        filterSettings[this.photoIndex] = this.currentFilterIndex;
        // 保存更新后的设置
        uni.setStorageSync('photoFilters', filterSettings);
        
        uni.showToast({
          title: '已保存',
          icon: 'success',
          duration: 1500
        });

        setTimeout(() => {
          uni.navigateBack();
        }, 1500);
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
    this.photoIndex = Number(options.index || 0);
    
    // 获取照片数组
    const photos = uni.getStorageSync('gridPhotos');
    if (photos && photos[this.photoIndex]) {
      this.currentPhoto = photos[this.photoIndex];
    }

    // 获取当前的滤镜设置
    const filterSettings = uni.getStorageSync('photoFilters');
    if (filterSettings && filterSettings[this.photoIndex] !== undefined) {
      this.currentFilterIndex = filterSettings[this.photoIndex];
    }
  }
};
</script>

<style lang="scss">
.container {
  min-height: 100vh;
  background: #000;
  display: flex;
  flex-direction: column;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20rpx 40rpx;
  background: rgba(0,0,0,0.8);

  .back, .save {
    font-size: 28rpx;
    color: #fff;
    padding: 10rpx;
  }

  .title {
    font-size: 32rpx;
    color: #fff;
    font-weight: 500;
  }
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
    border-radius: 20rpx;
  }
}

.filter-list {
  height: 240rpx;
  white-space: nowrap;
  padding: 20rpx;
  background: rgba(0,0,0,0.8);

  .filter-item {
    display: inline-block;
    width: 160rpx;
    margin-right: 20rpx;
    text-align: center;

    &.active {
      .filter-preview {
        border: 4rpx solid #fff;
      }
      .filter-name {
        color: #fff;
      }
    }

    .filter-preview {
      width: 160rpx;
      height: 160rpx;
      border-radius: 12rpx;
      margin-bottom: 10rpx;
      border: 4rpx solid transparent;
    }

    .filter-name {
      font-size: 24rpx;
      color: rgba(255,255,255,0.8);
    }
  }
}
</style> 