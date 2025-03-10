<template>
  <view class="container">
    <!-- 预览区域 -->
    <view class="preview">
      <view 
        class="layout-preview"
        :class="currentLayout"
      >
        <view 
          v-for="(photo, index) in photos" 
          :key="index"
          class="photo-item"
        >
          <image 
            v-if="photo"
            :src="photo" 
            mode="aspectFill"
          />
          <view v-else class="placeholder">
            {{ index + 1 }}
          </view>
        </view>
      </view>
    </view>

    <!-- 布局选项 -->
    <scroll-view 
      scroll-x 
      class="layout-list"
    >
      <view 
        v-for="layout in layouts" 
        :key="layout.type"
        class="layout-item"
        :class="{ active: currentLayout === layout.type }"
        @tap="handleLayoutSelect(layout.type)"
      >
        <view class="layout-demo" :class="layout.type">
          <view v-for="i in 4" :key="i" class="demo-item">{{ i }}</view>
        </view>
        <text class="layout-name">{{ layout.name }}</text>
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

export default {
  setup() {
    const photos = ref([null, null, null, null]);
    const currentLayout = ref('grid');
    
    // 布局选项
    const layouts = [
      { type: 'grid', name: '网格' },
      { type: 'vertical', name: '竖排' },
      { type: 'horizontal', name: '横排' },
      { type: 'twoByTwo', name: '二二' },
      { type: 'threeAndOne', name: '三一' }
    ];

    // 处理布局选择
    const handleLayoutSelect = (type) => {
      currentLayout.value = type;
    };

    // 确认选择
    const handleConfirm = () => {
      const pages = getCurrentPages();
      const prevPage = pages[pages.length - 2];
      
      // 更新上一页的布局
      if (prevPage) {
        prevPage.$vm.updateLayout(currentLayout.value);
      }
      
      uni.navigateBack();
    };

    onMounted(() => {
      // 获取上一页传递的图片和布局
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1];
      const { photos: existingPhotos, layout } = currentPage.$page.options;
      
      if (existingPhotos) {
        try {
          photos.value = JSON.parse(existingPhotos);
        } catch (error) {
          console.error('解析照片数据失败:', error);
        }
      }
      
      if (layout) {
        currentLayout.value = layout;
      }
    });

    return {
      photos,
      layouts,
      currentLayout,
      handleLayoutSelect,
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
  padding: 40rpx;
}

.preview {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 40rpx;
}

.layout-preview {
  width: 600rpx;
  height: 600rpx;
  background-color: #fff;
  border-radius: 20rpx;
  overflow: hidden;
  
  &.grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 4rpx;
    background-color: #333;
  }
  
  &.vertical {
    display: flex;
    flex-direction: column;
    gap: 4rpx;
    background-color: #333;
  }
  
  &.horizontal {
    display: flex;
    gap: 4rpx;
    background-color: #333;
  }
  
  &.twoByTwo {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 4rpx;
    background-color: #333;
  }
  
  &.threeAndOne {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    grid-template-rows: repeat(2, 1fr);
    gap: 4rpx;
    background-color: #333;
    
    .photo-item:first-child {
      grid-row: span 2;
    }
  }

  .photo-item {
    aspect-ratio: 1;
    background-color: #fff;
    overflow: hidden;

    image {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .placeholder {
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      font-size: 40rpx;
      color: #999;
    }
  }
}

.layout-list {
  height: 200rpx;
  white-space: nowrap;
  margin: 0 -40rpx;
  padding: 0 40rpx;

  .layout-item {
    display: inline-block;
    width: 160rpx;
    margin-right: 20rpx;
    text-align: center;

    &.active {
      .layout-demo {
        border: 4rpx solid #07c160;
      }

      .layout-name {
        color: #07c160;
      }
    }
  }

  .layout-demo {
    width: 160rpx;
    height: 160rpx;
    background-color: rgba(255, 255, 255, 0.1);
    border-radius: 12rpx;
    margin-bottom: 10rpx;
    padding: 10rpx;
    box-sizing: border-box;

    &.grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 4rpx;
    }

    &.vertical {
      display: flex;
      flex-direction: column;
      gap: 4rpx;
    }

    &.horizontal {
      display: flex;
      gap: 4rpx;
    }

    &.twoByTwo {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 4rpx;
    }

    &.threeAndOne {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      grid-template-rows: repeat(2, 1fr);
      gap: 4rpx;

      .demo-item:first-child {
        grid-row: span 2;
      }
    }

    .demo-item {
      background-color: rgba(255, 255, 255, 0.2);
      display: flex;
      justify-content: center;
      align-items: center;
      font-size: 24rpx;
      color: rgba(255, 255, 255, 0.5);
    }
  }

  .layout-name {
    font-size: 24rpx;
    color: #fff;
  }
}

.confirm-btn {
  width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  background-color: #07c160;
  color: #fff;
  font-size: 32rpx;
  border-radius: 44rpx;
}
</style> 