<template>
  <view class="container">
    <!-- 预览区域 -->
    <view class="preview">
      <image 
        :src="currentImage" 
        mode="aspectFit" 
        class="preview-image"
      />
    </view>

    <!-- 滤镜列表 -->
    <scroll-view 
      scroll-x 
      class="filter-list"
      :scroll-into-view="'filter-' + selectedFilter.id"
    >
      <view 
        v-for="filter in filters" 
        :key="filter.id"
        :id="'filter-' + filter.id"
        class="filter-item"
        :class="{ active: selectedFilter.id === filter.id }"
        @tap="handleFilterSelect(filter)"
      >
        <image 
          :src="filter.previewUrl" 
          mode="aspectFill" 
          class="filter-preview"
        />
        <text class="filter-name">{{ filter.name }}</text>
        <text class="filter-tag" v-if="!filter.isFree">Pro</text>
      </view>
    </scroll-view>

    <!-- 确认按钮 -->
    <button 
      class="confirm-btn" 
      @tap="handleConfirm"
    >
      确认
    </button>
  </view>
</template>

<script>
import { ref, onMounted } from 'vue';
import { filterApi } from '@/utils/api';

export default {
  setup() {
    const filters = ref([]);
    const selectedFilter = ref({});
    const currentImage = ref('');

    // 加载滤镜列表
    const loadFilters = async () => {
      try {
        const list = await filterApi.getAllFilters();
        filters.value = list;
        // 默认选中第一个滤镜
        if (list.length > 0) {
          selectedFilter.value = list[0];
        }
      } catch (error) {
        console.error('加载滤镜失败:', error);
      }
    };

    // 处理滤镜选择
    const handleFilterSelect = (filter) => {
      selectedFilter.value = filter;
      // TODO: 应用滤镜效果到预览图
      // currentImage.value = ...
    };

    // 确认选择
    const handleConfirm = () => {
      const pages = getCurrentPages();
      const prevPage = pages[pages.length - 2];
      
      // 更新上一页的滤镜
      if (prevPage) {
        prevPage.$vm.updateFilter(selectedFilter.value);
      }
      
      uni.navigateBack();
    };

    onMounted(() => {
      // 获取上一页传递的图片
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1];
      const { image } = currentPage.$page.options;
      if (image) {
        currentImage.value = image;
      }

      loadFilters();
    });

    return {
      filters,
      selectedFilter,
      currentImage,
      handleFilterSelect,
      handleConfirm
    };
  }
};
</script>

<style lang="scss">
.container {
  min-height: 100vh;
  background-color: #000;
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
    height: 100%;
  }
}

.filter-list {
  height: 240rpx;
  white-space: nowrap;
  padding: 20rpx;
  background-color: rgba(255, 255, 255, 0.1);

  .filter-item {
    display: inline-block;
    width: 160rpx;
    margin-right: 20rpx;
    text-align: center;
    position: relative;

    &.active {
      .filter-preview {
        border: 4rpx solid #07c160;
      }

      .filter-name {
        color: #07c160;
      }
    }

    .filter-preview {
      width: 160rpx;
      height: 160rpx;
      border-radius: 12rpx;
      margin-bottom: 10rpx;
    }

    .filter-name {
      font-size: 24rpx;
      color: #fff;
    }

    .filter-tag {
      position: absolute;
      top: 10rpx;
      right: 10rpx;
      background-color: #07c160;
      color: #fff;
      font-size: 20rpx;
      padding: 4rpx 8rpx;
      border-radius: 8rpx;
    }
  }
}

.confirm-btn {
  width: 90%;
  height: 88rpx;
  line-height: 88rpx;
  background-color: #07c160;
  color: #fff;
  font-size: 32rpx;
  border-radius: 44rpx;
  margin: 40rpx auto;
}
</style> 