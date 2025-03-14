<template>
  <view class="container">
    <!-- 预览区域 -->
    <view class="preview">
      <image 
        :src="currentImage" 
        mode="aspectFit" 
        class="preview-image"
      />
      <!-- 文字层 -->
      <view 
        v-for="(text, index) in activeTexts" 
        :key="index"
        class="text-layer"
        :style="{
          transform: `translate(${text.x}px, ${text.y}px) scale(${text.scale}) rotate(${text.rotate}deg)`,
          fontSize: text.size + 'px'
        }"
        @touchstart="handleTextTouchStart(index, $event)"
        @touchmove="handleTextTouchMove(index, $event)"
        @touchend="handleTextTouchEnd(index)"
        @tap="handleTextTap(index)"
      >
        <text :style="{ color: text.color }">{{ text.content }}</text>
        <view class="text-delete" @tap.stop="handleTextDelete(index)">×</view>
      </view>
    </view>

    <!-- 文字编辑区域 -->
    <view class="editor" v-if="showEditor">
      <input 
        v-model="editingText.content"
        class="text-input"
        placeholder="请输入文字"
        @confirm="handleTextConfirm"
      />
      <view class="color-picker">
        <view 
          v-for="color in colors" 
          :key="color"
          class="color-item"
          :style="{ backgroundColor: color }"
          :class="{ active: editingText.color === color }"
          @tap="handleColorSelect(color)"
        />
      </view>
      <view class="size-picker">
        <slider 
          :value="editingText.size" 
          :min="12" 
          :max="48" 
          :step="2"
          @change="handleSizeChange"
          show-value
        />
      </view>
    </view>

    <!-- 工具栏 -->
    <view class="toolbar" v-else>
      <button 
        class="add-btn"
        @tap="handleAddText"
      >
        添加文字
      </button>
      <button 
        class="confirm-btn"
        @tap="handleConfirm"
      >
        确认
      </button>
    </view>
  </view>
</template>

<script>
import { ref, computed, onMounted } from 'vue';

export default {
  setup() {
    const currentImage = ref('');
    const activeTexts = ref([]);
    const showEditor = ref(false);
    const editingText = ref({
      content: '',
      color: '#ffffff',
      size: 24,
      x: 150,
      y: 150
    });
    const editingIndex = ref(-1);

    // 颜色选项
    const colors = [
      '#ffffff',
      '#000000',
      '#ff0000',
      '#00ff00',
      '#0000ff',
      '#ffff00',
      '#ff00ff',
      '#00ffff'
    ];

    // 获取文字样式
    const getTextStyle = (text) => {
      return {
        transform: `translate(${text.x}px, ${text.y}px)`,
        fontSize: `${text.size}rpx`
      };
    };

    // 处理添加文字
    const handleAddText = () => {
      editingIndex.value = -1;
      editingText.value = {
        content: '',
        color: '#ffffff',
        size: 24,
        x: 150,
        y: 150
      };
      showEditor.value = true;
    };

    // 处理文字点击
    const handleTextTap = (index) => {
      editingIndex.value = index;
      editingText.value = { ...activeTexts.value[index] };
      showEditor.value = true;
    };

    // 处理文字确认
    const handleTextConfirm = () => {
      if (!editingText.value.content) return;

      if (editingIndex.value === -1) {
        activeTexts.value.push({ ...editingText.value });
      } else {
        activeTexts.value[editingIndex.value] = { ...editingText.value };
      }

      showEditor.value = false;
    };

    // 处理颜色选择
    const handleColorSelect = (color) => {
      editingText.value.color = color;
    };

    // 处理字号变化
    const handleSizeChange = (e) => {
      editingText.value.size = e.detail.value;
    };

    // 处理文字触摸开始
    const handleTextTouchStart = (index, event) => {
      const touch = event.touches[0];
      activeTexts.value[index].startX = touch.clientX;
      activeTexts.value[index].startY = touch.clientY;
    };

    // 处理文字移动
    const handleTextTouchMove = (index, event) => {
      const touch = event.touches[0];
      const text = activeTexts.value[index];
      const deltaX = touch.clientX - text.startX;
      const deltaY = touch.clientY - text.startY;
      
      text.x += deltaX;
      text.y += deltaY;
      text.startX = touch.clientX;
      text.startY = touch.clientY;
    };

    // 处理文字触摸结束
    const handleTextTouchEnd = (index) => {
      const text = activeTexts.value[index];
      delete text.startX;
      delete text.startY;
    };

    // 处理文字删除
    const handleTextDelete = (index) => {
      activeTexts.value.splice(index, 1);
    };

    // 确认选择
    const handleConfirm = () => {
      const pages = getCurrentPages();
      const prevPage = pages[pages.length - 2];
      
      // 更新上一页的文字
      if (prevPage) {
        prevPage.$vm.updateTexts(activeTexts.value);
      }
      
      uni.navigateBack();
    };

    onMounted(() => {
      // 获取上一页传递的图片和文字
      const pages = getCurrentPages();
      const currentPage = pages[pages.length - 1];
      const { image, texts } = currentPage.$page.options;
      
      if (image) {
        currentImage.value = image;
      }
      
      if (texts) {
        try {
          activeTexts.value = JSON.parse(texts);
        } catch (error) {
          console.error('解析文字数据失败:', error);
        }
      }
    });

    return {
      currentImage,
      activeTexts,
      showEditor,
      editingText,
      colors,
      getTextStyle,
      handleAddText,
      handleTextTap,
      handleTextConfirm,
      handleColorSelect,
      handleSizeChange,
      handleTextTouchStart,
      handleTextTouchMove,
      handleTextTouchEnd,
      handleTextDelete,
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

.text-layer {
  position: absolute;
  transform-origin: center;
  padding: 10rpx;

  text {
    text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.5);
  }

  .text-delete {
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

.editor {
  background-color: rgba(255, 255, 255, 0.1);
  padding: 40rpx;

  .text-input {
    width: 100%;
    height: 80rpx;
    background-color: rgba(255, 255, 255, 0.2);
    border-radius: 40rpx;
    padding: 0 30rpx;
    color: #fff;
    margin-bottom: 30rpx;
  }

  .color-picker {
    display: flex;
    justify-content: space-between;
    margin-bottom: 30rpx;

    .color-item {
      width: 60rpx;
      height: 60rpx;
      border-radius: 50%;
      border: 4rpx solid transparent;

      &.active {
        border-color: #07c160;
      }
    }
  }

  .size-picker {
    padding: 0 20rpx;
  }
}

.toolbar {
  display: flex;
  justify-content: space-between;
  padding: 40rpx;
  background-color: rgba(255, 255, 255, 0.1);

  button {
    flex: 1;
    margin: 0 10rpx;
    height: 88rpx;
    line-height: 88rpx;
    border-radius: 44rpx;
    font-size: 32rpx;

    &.add-btn {
      background-color: transparent;
      border: 2rpx solid #07c160;
      color: #07c160;
    }

    &.confirm-btn {
      background-color: #07c160;
      color: #fff;
    }
  }
}
</style> 