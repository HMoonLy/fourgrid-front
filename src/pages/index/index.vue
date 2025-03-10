<template>
	<view class="container">
	  <!-- 顶部操作栏 -->
	  <view class="header">
		<text class="title">人生四格</text>
		<view class="user" @tap="handleUserTap">
		  <image :src="userInfo.avatarUrl || '/static/default-avatar.png'" mode="aspectFill" class="avatar" />
		</view>
	  </view>
  
	  <!-- 四格照片区域 -->
	  <view class="grid-container">
		<view 
		  v-for="(photo, index) in photos" 
		  :key="index" 
		  class="grid-item"
		  @tap="handlePhotoTap(index)"
		>
		  <image 
			v-if="photo" 
			:src="photo" 
			mode="aspectFill" 
			class="photo"
		  />
		  <view v-else class="placeholder">
			<text class="plus">+</text>
			<text class="tip">点击拍照</text>
		  </view>
		</view>
	  </view>
  
	  <!-- 底部工具栏 -->
	  <view class="toolbar">
		<view class="tool-item" @tap="handleFilter">
		  <text class="iconfont icon-filter"></text>
		  <text>滤镜</text>
		</view>
		<view class="tool-item" @tap="handleSticker">
		  <text class="iconfont icon-sticker"></text>
		  <text>贴纸</text>
		</view>
		<view class="tool-item" @tap="handleText">
		  <text class="iconfont icon-text"></text>
		  <text>文字</text>
		</view>
		<view class="tool-item" @tap="handleLayout">
		  <text class="iconfont icon-layout"></text>
		  <text>布局</text>
		</view>
	  </view>
  
	  <!-- 生成按钮 -->
	  <button 
		class="generate-btn" 
		:disabled="!isComplete"
		@tap="handleGenerate"
	  >
		生成四格照片
	  </button>
	</view>
  </template>
  
  <script>
  import { ref, computed } from 'vue';
  import { chooseImage, uploadImage } from '@/utils/image';
  import { getCurrentUser } from '@/utils/auth';
  import { artworkApi } from '@/utils/api';
  
  export default {
	setup() {
	  // 用户信息
	  const userInfo = ref(getCurrentUser() || {});
  
	  // 四格照片数组
	  const photos = ref([null, null, null, null]);
  
	  // 是否完成拍摄
	  const isComplete = computed(() => {
		return photos.value.every(photo => photo !== null);
	  });
  
	  // 处理用户头像点击
	  const handleUserTap = () => {
		uni.navigateTo({
		  url: '/pages/user/index'
		});
	  };
  
	  // 处理照片点击
	  const handlePhotoTap = async (index) => {
		try {
		  const [tempFilePath] = await chooseImage(1);
		  photos.value[index] = tempFilePath;
		} catch (error) {
		  console.error('选择图片失败:', error);
		}
	  };
  
	  // 处理滤镜
	  const handleFilter = () => {
		uni.navigateTo({
		  url: '/pages/filter/index'
		});
	  };
  
	  // 处理贴纸
	  const handleSticker = () => {
		uni.navigateTo({
		  url: '/pages/sticker/index'
		});
	  };
  
	  // 处理文字
	  const handleText = () => {
		uni.navigateTo({
		  url: '/pages/text/index'
		});
	  };
  
	  // 处理布局
	  const handleLayout = () => {
		uni.navigateTo({
		  url: '/pages/layout/index'
		});
	  };
  
	  // 处理生成
	  const handleGenerate = async () => {
		if (!isComplete.value) return;
  
		uni.showLoading({
		  title: '生成中...'
		});
  
		try {
		  // 上传所有照片
		  const uploadPromises = photos.value.map(photo => uploadImage(photo));
		  const uploadedUrls = await Promise.all(uploadPromises);
  
		  // 创建作品
		  const artwork = await artworkApi.createArtwork({
			userId: userInfo.value.id,
			photos: uploadedUrls,
			layoutType: 'grid', // 默认网格布局
		  });
  
		  uni.hideLoading();
  
		  // 跳转到预览页
		  uni.navigateTo({
			url: `/pages/preview/index?id=${artwork.id}`
		  });
		} catch (error) {
		  uni.hideLoading();
		  uni.showToast({
			title: '生成失败',
			icon: 'none'
		  });
		  console.error('生成失败:', error);
		}
	  };
  
	  return {
		userInfo,
		photos,
		isComplete,
		handleUserTap,
		handlePhotoTap,
		handleFilter,
		handleSticker,
		handleText,
		handleLayout,
		handleGenerate
	  };
	}
  };
  </script>
  
  <style lang="scss">
  .container {
	min-height: 100vh;
	padding: 20rpx;
	background-color: #f8f8f8;
  }
  
  .header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 20rpx 0;
  
	.title {
	  font-size: 36rpx;
	  font-weight: bold;
	}
  
	.avatar {
	  width: 80rpx;
	  height: 80rpx;
	  border-radius: 50%;
	}
  }
  
  .grid-container {
	display: grid;
	grid-template-columns: repeat(2, 1fr);
	gap: 20rpx;
	margin: 40rpx 0;
  }
  
  .grid-item {
	aspect-ratio: 1;
	background-color: #fff;
	border-radius: 20rpx;
	overflow: hidden;
	box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
  
	.photo {
	  width: 100%;
	  height: 100%;
	}
  
	.placeholder {
	  width: 100%;
	  height: 100%;
	  display: flex;
	  flex-direction: column;
	  justify-content: center;
	  align-items: center;
	  background-color: #f0f0f0;
  
	  .plus {
		font-size: 60rpx;
		color: #999;
	  }
  
	  .tip {
		font-size: 24rpx;
		color: #999;
		margin-top: 10rpx;
	  }
	}
  }
  
  .toolbar {
	display: flex;
	justify-content: space-around;
	padding: 30rpx 0;
	background-color: #fff;
	border-radius: 20rpx;
	margin-bottom: 40rpx;
  
	.tool-item {
	  display: flex;
	  flex-direction: column;
	  align-items: center;
	  color: #333;
  
	  .iconfont {
		font-size: 48rpx;
		margin-bottom: 10rpx;
	  }
  
	  text {
		font-size: 24rpx;
	  }
	}
  }
  
  .generate-btn {
	width: 90%;
	height: 88rpx;
	line-height: 88rpx;
	background-color: #07c160;
	color: #fff;
	font-size: 32rpx;
	border-radius: 44rpx;
	margin: 0 auto;
  
	&:disabled {
	  background-color: #ccc;
	}
  }
  </style>
  