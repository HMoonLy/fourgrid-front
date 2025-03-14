<template>
  <view class="container">
    <!-- 预览区域 -->
    <view class="preview">
      <image 
        :src="currentImage" 
        mode="aspectFit" 
        class="preview-image"
      />
      <!-- 贴纸层 -->
      <view 
        v-for="(sticker, index) in activeStickers" 
        :key="index"
        class="sticker-layer"
        :style="{
          transform: `translate(${sticker.x}px, ${sticker.y}px) scale(${sticker.scale}) rotate(${sticker.rotate}deg)`
        }"
        @touchstart="handleStickerTouchStart(index, $event)"
        @touchmove="handleStickerTouchMove(index, $event)"
        @touchend="handleStickerTouchEnd(index)"
      >
        <image 
          :src="sticker.imageUrl" 
          mode="aspectFit" 
          class="sticker-image"
        />
        <view class="sticker-delete" @tap.stop="handleStickerDelete(index)">×</view>
      </view>
    </view>

    <!-- 分类选项卡 -->
    <scroll-view 
      scroll-x 
      class="category-tabs"
    >
      <view 
        v-for="category in categories" 
        :key="category"
        class="category-item"
        :class="{ active: currentCategory === category }"
        @tap="handleCategorySelect(category)"
      >
        {{ category }}
      </view>
    </scroll-view>

    <!-- 贴纸列表 -->
    <scroll-view 
      scroll-y 
      class="sticker-list"
    >
      <view class="sticker-grid">
        <view 
          v-for="sticker in filteredStickers" 
          :key="sticker.id"
          class="sticker-item"
          @tap="handleStickerSelect(sticker)"
        >
          <image 
            :src="sticker.imageUrl" 
            mode="aspectFit" 
            class="sticker-preview"
          />
          <text class="sticker-tag" v-if="!sticker.isFree">Pro</text>
        </view>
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
import { ref, computed, onMounted } from 'vue';
import { stickerApi } from '@/utils/api';

export default {
  setup() {
    const stickers = ref([]);
    const categories = ref([]);
    const currentCategory = ref('');
    const currentImage = ref('');
    const activeStickers = ref([]);

    // 根据分类筛选贴纸
    const filteredStickers = computed(() => {
      if (!currentCategory.value) return stickers.value;
      return stickers.value.filter(s => s.category === currentCategory.value);
    });

    // 加载贴纸和分类
    const loadStickersAndCategories = async () => {
      try {
        const [stickerList, categoryList] = await Promise.all([
          stickerApi.getAllStickers(),
          stickerApi.getAllCategories()
        ]);
        stickers.value = stickerList;
        categories.value = categoryList;
        if (categoryList.length > 0) {
          currentCategory.value = categoryList[0];
        }
      } catch (error) {
        console.error('加载贴纸失败:', error);
      }
    };

    // 处理分类选择
    const handleCategorySelect = (category) => {
      currentCategory.value = category;
    };

    // 处理贴纸选择
    const handleStickerSelect = (sticker) => {
      activeStickers.value.push({
        ...sticker,
        x: 150,
        y: 150,
        scale: 1,
        rotate: 0
      });
    };

    // 获取贴纸样式
    const getStickerStyle = (sticker) => {
      return {
        transform: `translate(${sticker.x}px, ${sticker.y}px) scale(${sticker.scale}) rotate(${sticker.rotate}deg)`
      };
    };

    // 处理贴纸触摸开始
    const handleStickerTouchStart = (index, event) => {
      const touch = event.touches[0];
      activeStickers.value[index].startX = touch.clientX;
      activeStickers.value[index].startY = touch.clientY;
    };

    // 处理贴纸移动
    const handleStickerTouchMove = (index, event) => {
      const touch = event.touches[0];
      const sticker = activeStickers.value[index];
      const deltaX = touch.clientX - sticker.startX;
      const deltaY = touch.clientY - sticker.startY;
      
      sticker.x += deltaX;
      sticker.y += deltaY;
      sticker.startX = touch.clientX;
      sticker.startY = touch.clientY;
    };

    // 处理贴纸触摸结束
    const handleStickerTouchEnd = (index) => {
      const sticker = activeStickers.value[index];
      delete sticker.startX;
      delete sticker.startY;
    };

    // 处理贴纸删除
    const handleStickerDelete = (index) => {
      activeStickers.value.splice(index, 1);
    };

    // 确认选择
    const handleConfirm = () => {
      const pages = getCurrentPages();
      const prevPage = pages[pages.length - 2];
      
      // 更新上一页的贴纸
      if (prevPage) {
        prevPage.$vm.updateStickers(activeStickers.value);
      }
      
      uni.navigateBack();
    };

    onMounted(() => {
      // 获取上一页传递的图片和贴纸
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1];
      const { image, stickers: existingStickers } = currentPage.$page.options;
      
      if (image) {
        currentImage.value = image;
      }
      
      if (existingStickers) {
        try {
          activeStickers.value = JSON.parse(existingStickers);
        } catch (error) {
          console.error('解析贴纸数据失败:', error);
        }
      }

      loadStickersAndCategories();
    });

    return {
      categories,
      currentCategory,
      currentImage,
      activeStickers,
      filteredStickers,
      handleCategorySelect,
      handleStickerSelect,
      getStickerStyle,
      handleStickerTouchStart,
      handleStickerTouchMove,
      handleStickerTouchEnd,
      handleStickerDelete,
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
  position: relative;
  overflow: hidden;
  
  .preview-image {
    width: 100%;
    height: 100%;
  }
}

.sticker-layer {
  position: absolute;
  width: 100rpx;
  height: 100rpx;
  transform-origin: center;

  .sticker-image {
    width: 100%;
    height: 100%;
  }

  .sticker-delete {
    position: absolute;
    top: -20rpx;
    right: -20rpx;
    width: 40rpx;
    height: 40rpx;
    background-color: rgba(0, 0, 0, 0.5);
    color: #fff;
    border-radius: 50%;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 24rpx;
  }
}

.category-tabs {
  height: 80rpx;
  white-space: nowrap;
  background-color: rgba(255, 255, 255, 0.1);
  padding: 0 20rpx;

  .category-item {
    display: inline-block;
    padding: 20rpx 30rpx;
    color: #fff;
    font-size: 28rpx;

    &.active {
      color: #07c160;
      position: relative;

      &::after {
        content: '';
        position: absolute;
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 40rpx;
        height: 4rpx;
        background-color: #07c160;
        border-radius: 2rpx;
      }
    }
  }
}

.sticker-list {
  height: 400rpx;
  background-color: rgba(255, 255, 255, 0.1);
  padding: 20rpx;
}

.sticker-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20rpx;
}

.sticker-item {
  aspect-ratio: 1;
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 12rpx;
  position: relative;
  overflow: hidden;

  .sticker-preview {
    width: 100%;
    height: 100%;
    padding: 20rpx;
  }

  .sticker-tag {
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