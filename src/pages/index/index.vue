<template>
	<view class="container">
	  <!-- 顶部操作栏 -->
	  <view class="header">
		<text class="title">人生四格</text>
	  </view>
  
	  <!-- 边框选择器 -->
	  <view class="selector-section">
	    <text class="section-title">选择边框颜色</text>
		<view class="border-selector">
		  <view 
			v-for="(border, index) in borderColors" 
			:key="index"
			class="border-option"
			:class="{ active: currentBorderColor === index }"
			@tap="selectBorderColor(index)"
		  >
			<view class="color-preview" :style="{ backgroundColor: border.color }"></view>
			<text>{{border.name}}</text>
			<view v-if="currentBorderColor === index" class="selected-dot"></view>
		  </view>
		</view>
		<view class="indicator">
		  <view 
		    v-for="(border, index) in borderColors" 
		    :key="index"
		    class="dot"
		    :class="{ active: currentBorderColor === index }"
		  ></view>
		</view>
	  </view>
	  
	  <!-- 图案选择器 -->
	  <view class="selector-section">
	    <text class="section-title">选择装饰图案</text>
		<view class="pattern-selector">
		  <view 
			v-for="(pattern, index) in patterns" 
			:key="index"
			class="pattern-option"
			:class="{ active: currentPattern === index }"
			@tap="selectPattern(index)"
		  >
			<text class="pattern-preview">{{pattern.preview}}</text>
			<text>{{pattern.name}}</text>
			<view v-if="currentPattern === index" class="selected-dot"></view>
		  </view>
		</view>
		<view class="indicator">
		  <view 
		    v-for="(pattern, index) in patterns" 
		    :key="index"
		    class="dot"
		    :class="{ active: currentPattern === index }"
		  ></view>
		</view>
	  </view>
  
	  <!-- 四格照片区域 -->
	  <view 
	    class="grid-container"
	    :class="[
		  'border-color-' + currentBorderColor,
		  'pattern-' + currentPattern
		]"
	  >
		<!-- 装饰元素 -->
		<view class="decoration">
		  <view 
			v-for="(item, index) in getDecorations"
			:key="index"
			class="decor-item"
			:style="{
			  top: item.top + 'rpx',
			  left: item.left + 'rpx',
			  transform: 'rotate(' + item.rotate + 'deg)',
			  fontSize: (item.size || 28) + 'rpx',
			  width: (item.size || 30) + 'rpx',
			  height: (item.size || 30) + 'rpx'
			}"
		  >
			<text>{{item.icon}}</text>
		  </view>
		</view>
  
		<!-- 照片格子 -->
		<view 
		  v-for="(photo, index) in photos" 
		  :key="index" 
		  class="grid-item"
		  @tap="handlePhotoTap(index)"
		>
		  <image 
			v-if="photo" 
			:src="photo" 
			:style="photoStyles[index]"
			mode="aspectFill" 
			class="photo"
		  />
		  <view v-else class="placeholder">
			<text class="plus">+</text>
			<text class="tip">{{index === 0 ? '开始拍照' : '继续拍照'}}</text>
		</view>
	  </view>
  
		<!-- 时间戳 -->
		<text class="timestamp">Picapica {{ currentTime }}</text>
	  </view>
  
	  <!-- 生成按钮 -->
	  <button 
		class="generate-btn" 
		:class="{'generate-btn-active': isComplete}"
		:disabled="!isComplete"
		@tap="handleGenerate"
	  >
		生成四格照片
	  </button>
	  
	  <!-- 隐藏的画布用于图片合成 -->
	  <canvas 
	    canvas-id="photoGridCanvas"
	    style="width:500px;height:1500px;position:fixed;top:-9999px;left:-9999px;"
	  ></canvas>
	</view>
  </template>
  
  <script>
  import { chooseImage, uploadImage } from '@/utils/image';
  import { getCurrentUser } from '@/utils/auth';
  import { artworkApi } from '@/utils/api';
  
  export default {
	data() {
	  return {
	  // 用户信息
		userInfo: null,
	  // 四格照片数组
		photos: [null, null, null, null],
		// 照片滤镜设置 (滤镜索引数组)
		photoFilters: [0, 0, 0, 0],
		// 当前选中的格子索引
		currentIndex: -1,
		// 页面是否已准备就绪
		isReady: false,
		// 当前时间
		currentTime: '',
		currentBorderColor: 0, // 当前选择的边框颜色
		borderColors: [
		  { name: '粉色', color: '#ff9eb5' },
		  { name: '蓝色', color: '#4a7bff' },
		  { name: '浅蓝', color: '#47c1ff' },
		  { name: '橙色', color: '#ffb347' },
		  { name: '紫色', color: '#c490e4' },
		  { name: '红色', color: '#ff7c7c' },
		  { name: '绿色', color: '#7dd181' },
		  { name: '深蓝', color: '#5d9cec' },
		  { name: '黑色', color: '#333333' },
		  { name: '灰色', color: '#9e9e9e' },
		  { name: '咖啡', color: '#a67c52' },
		  { name: '银色', color: '#c0c0c0' },
		  { name: '金色', color: '#e6c200' },
		  { name: '薄荷', color: '#98d8d8' },
		  { name: '珊瑚', color: '#ff7f50' },
		  { name: '玫红', color: '#ff1493' },
		  { name: '青色', color: '#40e0d0' },
		  { name: '酒红', color: '#8b0000' },
		  { name: '墨绿', color: '#006400' },
		  { name: '藏青', color: '#000080' }
		],
		currentPattern: 0, // 当前选择的装饰图案
		patterns: [
		  { name: '无图案', preview: '✖️' },
		  { name: '爱心', preview: '💗' },
		  { name: '星星', preview: '✨' },
		  { name: '气泡', preview: '🫧' },
		  { name: '阳光', preview: '☀️' },
		  { name: '少女', preview: '🦄' },
		  { name: '草莓', preview: '🍒' },
		  { name: '薄荷', preview: '🌿' },
		  { name: '海洋', preview: '🌊' },
		  { name: '几何', preview: '◈◇' },
		  { name: '线条', preview: '〰️' },
		  { name: '复古', preview: '📜' },
		  { name: '点点', preview: '••' },
		  { name: '花瓣', preview: '🌸' },
		  { name: '音符', preview: '♪♫' },
		  { name: '雪花', preview: '❄️' },
		  { name: '蝴蝶', preview: '🦋' },
		  { name: '月亮', preview: '🌙' },
		  { name: '彩虹', preview: '🌈' },
		  { name: '猫咪', preview: '🐱' }
		]
	  };
	},
  
	computed: {
	  // 是否有照片
	  hasPhotos() {
		return this.photos.some(photo => photo !== null);
	  },
	  // 是否完成拍摄
	  isComplete() {
		return this.photos.every(photo => photo !== null);
	  },
	  // 照片样式数组
	  photoStyles() {
		const filters = [
		  '',  // 原图
		  'sepia(0.7) brightness(1.1) saturate(1.3)',  // 暖阳 - 加强
		  'grayscale(1) contrast(1.2)',  // 黑白 - 加强对比度
		  'sepia(0.9) hue-rotate(350deg)',  // 复古 - 更明显
		  'brightness(1.2) contrast(1.2) saturate(1.4)',  // 清新 - 更鲜艳
		  'brightness(1.15) sepia(0.4) saturate(1.4)',  // 淡雅 - 更柔和
		  'brightness(1.1) saturate(1.4) hue-rotate(330deg)',  // 粉嫩 - 更粉
		  'brightness(1.1) contrast(1.1) saturate(0.7) hue-rotate(180deg)',  // 冷色 - 更冷
		  'contrast(1.2) brightness(0.85) sepia(0.3)',  // 胶片 - 更复古
		  'brightness(1.3) contrast(0.95) saturate(1.3)'  // 日系 - 更通透
		];
		
		return this.photoFilters.map((filterIndex, index) => ({
		  filter: filters[filterIndex] || ''
		}));
	  },
	  // 获取当前边框的装饰元素
	  getDecorations() {
		// 装饰类型映射表
		const patternTypes = {
		  0: [], // 无图案
		  1: ['💗', '💖', '💓', '💕',  '💞'], // 爱心系列
		  2: ['⭐', '✨', '🌟',  '💫'], // 星星系列
		  3: ['🫧', '🔵', '🔹', '💧', '🌊', '💦', '🔷', '🫐'], // 气泡系列
		  4: ['☀️', '🔆', '🌞', '🌻', '🔅', '💮', '🌈', '🌟'], // 阳光系列
		  5: ['🦄', '🌈', '💫', '🍭', '🧁', '🎀', '🦋', '✿'], // 少女系列
		  6: ['🍓', '🍒', '🍎', '🎂', '🧁', '🍰', '🍧', '🧋'], // 草莓系列
		  7: ['🌿', '🍃', '🌱', '☘️', '🍀', '🌵', '🌴', '🪴'], // 薄荷系列
		  8: ['🌊', '🔷', '🐬', '🐋', '💙', '🐳', '🐟', '🦈'], // 海洋系列
		  9: ['◈', '◇', '□', '△', '○', '⬡', '⬢', '⬠'], // 几何系列
		  10: ['—', '|', '/', '\\', '〰️', '⚋', '⚊', '‥'], // 线条系列
		  11: ['📜', '⌛', '🗝️', '📯', '📝', '🏺', '📓', '📔'], // 复古系列
		  12: ['•', '⋯', '⁘', '⁙', ':', '··', '∴', '∷'], // 点点系列
		  13: ['🌸', '🌺', '🌹', '🌷', '💐', '🌻', '🌼', '🏵️'], // 花瓣系列
		  14: ['♪', '♫', '♬', '♩', '♭', '♮', '♯', '🎵'], // 音符系列
		  15: ['❄️', '❅', '❆', '⛄', '☃️', '⚡', '💨', '☁️'], // 雪花系列
		  16: ['🦋', '🐝', '🐞', '🐌', '🦗', '🕷️', '🦂', '🦟'], // 蝴蝶系列
		  17: ['🌙', '🌛', '🌜', '🌝', '🌚', '✨', '⭐', '🌟'], // 月亮系列
		  18: ['🌈', '☁️', '⛅', '🌤️', '🌥️', '🌦️', '🌧️', '⛈️'], // 彩虹系列
		  19: ['🐱', '🐈', '😺', '😸', '😻', '😽', '🙀', '😿'] // 猫咪系列
		};

		// 如果选择了"无图案"，返回空数组
		if (this.currentPattern === 0) {
		  return [];
		}

		const currentDecor = patternTypes[this.currentPattern];
		const decorations = [];
		
		const containerWidth = 500; // 容器宽度
		const containerHeight = 1500; // 容器高度
		const borderWidth = 15; // 边框宽度，与CSS中的border-width相同
		const decorSize = 26; // 装饰元素大小
		
		// 计算边框上的位置
		// 顶部边框中心线
		const topBorderY = borderWidth / 2;
		// 底部边框中心线
		const bottomBorderY = containerHeight - borderWidth / 2;
		// 左侧边框中心线
		const leftBorderX = borderWidth / 2;
		// 右侧边框中心线
		const rightBorderX = containerWidth - borderWidth / 2;
		
		// 计算可用分布区域的边界
		const leftX = 0; // 从容器最左侧开始
		const rightX = containerWidth; // 到容器最右侧结束
		const topY = 120; // 从容器最顶部开始
		const bottomY = containerHeight - 60; // 为时间戳预留空间

		// 仅在边框上分布装饰元素
		const topBottomCount = 8; // 顶部和底部每边的装饰元素数量
		const leftRightCount = 22; // 左侧和右侧每边的装饰元素数量
		
		// 计算间距
		const topSpacing = (rightX - leftX) / (topBottomCount - 1);
		const leftSpacing = (bottomY - topY) / (leftRightCount - 1);
		
		// 顶部边框装饰
		for (let i = 0; i < topBottomCount; i++) {
		  decorations.push({
			icon: currentDecor[Math.floor(Math.random() * currentDecor.length)],
			left: leftX + (i * topSpacing) - decorSize / 2,
			top: topBorderY - decorSize / 2,
			rotate: 0,
			size: decorSize
		  });
		}
		
		// 底部边框装饰 - 修正为使用bottomBorderY
		for (let i = 0; i < topBottomCount; i++) {
		  decorations.push({
			icon: currentDecor[Math.floor(Math.random() * currentDecor.length)],
			left: leftX + (i * topSpacing) - decorSize / 2,
			top: bottomBorderY - decorSize / 2,
			rotate: 0,
			size: decorSize
		  });
		}
		
		// 左侧边框装饰
		for (let i = 0; i < leftRightCount - 1; i++) { // 避开顶部和底部的重叠
		  decorations.push({
			icon: currentDecor[Math.floor(Math.random() * currentDecor.length)],
			left: leftBorderX - decorSize / 2,
			top: topY + (i * leftSpacing) - decorSize / 2,
			rotate: 0,
			size: decorSize
		  });
		}
		
		// 右侧边框装饰
		for (let i = 0; i < leftRightCount - 1; i++) { // 避开顶部和底部的重叠
		  decorations.push({
			icon: currentDecor[Math.floor(Math.random() * currentDecor.length)],
			left: rightBorderX - decorSize / 2,
			top: topY + (i * leftSpacing) - decorSize / 2,
			rotate: 0,
			size: decorSize
		  });
		}
		
		// 添加四个角落的装饰元素
		// 左上角
		decorations.push({
			icon: currentDecor[Math.floor(Math.random() * currentDecor.length)],
			left: leftBorderX + decorSize / 2,
			top: topBorderY + decorSize / 2,
			rotate: 0,
			size: decorSize
		});
		
		// 右上角
		decorations.push({
			icon: currentDecor[Math.floor(Math.random() * currentDecor.length)],
			left: rightBorderX - decorSize * 1.5,
			top: topBorderY + decorSize / 2,
			rotate: 0,
			size: decorSize
		});
		
		// 左下角
		decorations.push({
			icon: currentDecor[Math.floor(Math.random() * currentDecor.length)],
			left: leftBorderX + decorSize / 2,
			top: bottomBorderY - decorSize * 1.5,
			rotate: 0,
			size: decorSize
		});
		
		// 右下角
		decorations.push({
			icon: currentDecor[Math.floor(Math.random() * currentDecor.length)],
			left: rightBorderX - decorSize * 1.5,
			top: bottomBorderY - decorSize * 1.5,
			rotate: 0,
			size: decorSize
		});
		
		return decorations;
	  }
	},
  
	beforeCreate() {
	  // 在页面创建前不进行任何API调用
	  console.log('页面创建前');
	},
  
	created() {
	  // 仅在created时进行基本初始化
	  console.log('页面已创建');
	},
  
	onLoad() {
	  console.log('页面加载');
	},
  
	mounted() {
	  // 在页面挂载后延迟初始化
	  console.log('页面挂载');
	  setTimeout(() => {
		this.initPage();
	  }, 300);
	  
	  // 更新当前时间
	  this.updateTime();
	  // 每分钟更新一次时间
	  setInterval(this.updateTime, 60000);
	},
  
	methods: {
	  // 页面初始化
	  async initPage() {
		try {
		  console.log('开始初始化页面');
		  
		  // 获取用户信息
		  const currentUser = getCurrentUser();
		  if (currentUser) {
			this.userInfo = currentUser;
			console.log('获取用户信息成功:', this.userInfo);
		  }
  
		  // 获取滤镜设置
		  const filterSettings = uni.getStorageSync('photoFilters');
		  if (filterSettings) {
			this.photoFilters = filterSettings;
			console.log('加载滤镜设置:', this.photoFilters);
		  }
		  
		  // 获取边框颜色设置
		  const borderColorSetting = uni.getStorageSync('currentBorderColor');
		  if (borderColorSetting !== '' && borderColorSetting !== undefined) {
			this.currentBorderColor = borderColorSetting;
			console.log('加载边框颜色设置:', this.currentBorderColor);
		  }
		  
		  // 获取图案设置
		  const patternSetting = uni.getStorageSync('currentPattern');
		  if (patternSetting !== '' && patternSetting !== undefined) {
			this.currentPattern = patternSetting;
			console.log('加载图案设置:', this.currentPattern);
		  }
  
		  // 标记页面准备就绪
		  this.isReady = true;
		  console.log('页面初始化完成');
		} catch (error) {
		  console.error('页面初始化失败:', error);
		}
	  },
  
	  // 处理用户头像点击
	  handleUserTap() {
		if (!this.isReady) return;
		
		uni.navigateTo({
		  url: '/pages/user/index'
		});
	  },
  
	  // 处理照片点击
	  handlePhotoTap(index) {
		if (!this.isReady) return;
		
		console.log('点击了第', index + 1, '张照片');
		this.currentIndex = index;
		
		uni.showActionSheet({
		  itemList: ['拍照', '从相册选择', '添加滤镜'],
		  success: (res) => {
			if (res.tapIndex === 0) {
			  this.handleTakePhoto();
			} else if (res.tapIndex === 1) {
			  this.handleChoosePhoto();
			} else if (res.tapIndex === 2) {
			  this.handleFilter(index);
			}
		  }
		});
	  },
  
	  // 处理拍照
	  async handleTakePhoto() {
		console.log('开始拍照, 当前索引:', this.currentIndex);
		try {
		  const res = await new Promise((resolve, reject) => {
			uni.chooseImage({
			  count: 1,
			  sourceType: ['camera'],
			  success: resolve,
			  fail: reject
			});
		  });
		  
		  console.log('拍照返回结果:', res);
		  
		  if (res.tempFilePaths && res.tempFilePaths.length > 0) {
			const tempPath = res.tempFilePaths[0];
			console.log('获取到照片路径:', tempPath);
			
			// 强制使用Vue的响应式更新
			const newPhotos = [...this.photos];
			newPhotos[this.currentIndex] = tempPath;
			this.photos = newPhotos;
			
			console.log('更新后的照片数组:', this.photos);
			
			// 使用nextTick确保视图更新
			this.$nextTick(() => {
			  console.log('视图已更新, 照片数组:', this.photos);
			});
		  } else {
			console.error('没有获取到照片路径');
		  }
		} catch (error) {
		  console.error('拍照失败:', error);
		  uni.showToast({
			title: '拍照失败',
			icon: 'none'
		  });
		}
	  },
  
	  // 处理选择照片
	  async handleChoosePhoto() {
		console.log('开始选择照片, 当前索引:', this.currentIndex);
		try {
		  const res = await new Promise((resolve, reject) => {
			uni.chooseImage({
			  count: 1,
			  sourceType: ['album'],
			  success: resolve,
			  fail: reject
			});
		  });
		  
		  console.log('选择照片返回结果:', res);
		  
		  if (res.tempFilePaths && res.tempFilePaths.length > 0) {
			const tempPath = res.tempFilePaths[0];
			console.log('获取到照片路径:', tempPath);
			
			// 强制使用Vue的响应式更新
			const newPhotos = [...this.photos];
			newPhotos[this.currentIndex] = tempPath;
			this.photos = newPhotos;
			
			console.log('更新后的照片数组:', this.photos);
			
			// 使用nextTick确保视图更新
			this.$nextTick(() => {
			  console.log('视图已更新, 照片数组:', this.photos);
			});
		  } else {
			console.error('没有获取到照片路径');
		  }
		} catch (error) {
		  console.error('选择照片失败:', error);
		  uni.showToast({
			title: '选择照片失败',
			icon: 'none'
		  });
		}
	  },
  
	  // 获取照片样式
	  getPhotoStyle(index) {
		if (!this.photoFilters[index]) return '';
		const filter = this.getFilterStyle(index);
		return `filter: ${filter};`;
	  },
  
	  // 获取滤镜样式
	  getFilterStyle(index) {
		const filters = [
		  'none',
		  'sepia(0.5)',
		  'grayscale(1)',
		  'brightness(1.1) contrast(1.1) saturate(1.1)',
		  'brightness(1.1) sepia(0.3) saturate(1.3)',
		  'brightness(1.1) saturate(1.1) hue-rotate(330deg)',
		  'brightness(1.2) contrast(0.85) saturate(0.75)',
		  'brightness(1.05) contrast(0.9) saturate(0.8)',
		  'sepia(0.4) hue-rotate(20deg)',
		  'sepia(0.8) hue-rotate(350deg)',
		  'contrast(1.1) brightness(0.85) hue-rotate(30deg)',
		  'brightness(1.1) contrast(0.9) saturate(0.8) hue-rotate(20deg)'
		];
		
		const filterIndex = this.photoFilters[index] || 0;
		return filters[filterIndex];
	  },
  
	  // 处理滤镜
	  handleFilter(index) {
		if (!this.photos[index]) {
		  uni.showToast({
			title: '请先添加照片',
			icon: 'none'
		  });
		  return;
		}
		
		uni.navigateTo({
		  url: `/pages/filter/index?index=${index}`
		});
	  },
  
	  // 处理贴纸
	  handleSticker() {
		uni.navigateTo({
		  url: '/pages/sticker/index'
		});
	  },
  
	  // 处理文字
	  handleText() {
		uni.navigateTo({
		  url: '/pages/text/index'
		});
	  },
  
	  // 处理布局
	  handleLayout() {
		uni.navigateTo({
		  url: '/pages/layout/index'
		});
	  },
  
	  // 处理生成
	  async handleGenerate() {
		if (!this.isComplete) return;
  
		uni.showLoading({
		  title: '生成中...'
		});
  
		try {
		  // 创建绘制任务
		  const canvas = await this.drawImageToCanvas();
		  
		  // 导出为图片
		  const tempFilePath = await this.canvasToTempFilePath(canvas);
		  
		  // 保存生成的图片和相关数据到本地存储
		  uni.setStorageSync('gridPhotos', this.photos);
		  uni.setStorageSync('generatedImage', tempFilePath);
		  uni.setStorageSync('borderColor', this.currentBorderColor);
		  uni.setStorageSync('patternType', this.currentPattern);
		  
		  uni.hideLoading();
		  
		  // 跳转到预览页面
		  uni.navigateTo({
			url: '/pages/preview/index'
		  });
		} catch (error) {
		  uni.hideLoading();
		  uni.showToast({
			title: '生成失败',
			icon: 'none'
		  });
		  console.error('生成失败:', error);
		}
	  },
  
	  // 绘制图片到Canvas
	  async drawImageToCanvas() {
		return new Promise(async (resolve, reject) => {
		  try {
			// 1. 创建canvas上下文
			const canvasId = 'photoGridCanvas';
			
			// 确保DOM已渲染
			await this.$nextTick();
			
			// 获取canvas上下文
			const ctx = uni.createCanvasContext(canvasId, this);
			
			// 设置画布背景色
			const containerWidth = 500;
			const containerHeight = 1500;
			const borderRadius = 20;
			const borderWidth = this.currentBorderColor === 8 ? 20 : 15; // 黑色边框特殊处理
			
			// 获取边框颜色和背景颜色
			const borderColor = this.borderColors[this.currentBorderColor].color;
			
			// 确定背景颜色 - 使用与CSS相同的背景色定义
			let backgroundColor;
			const bgColors = {
			  0: '#fff5f7', // 粉色
			  1: '#e6f2ff', // 蓝色
			  2: '#e6faff', // 浅蓝
			  3: '#fff8ee', // 橙色
			  4: '#f9f0ff', // 紫色
			  5: '#fff0f0', // 红色
			  6: '#f0fff4', // 绿色
			  7: '#f0f8ff', // 深蓝
			  8: '#f8f8f8', // 黑色 - 边框是黑色，但背景应为浅灰色
			  9: '#f5f5f5', // 灰色
			  10: '#fff8f4', // 咖啡
			  11: '#fafafa', // 银色
			  12: '#fffcf0', // 金色
			  13: '#e0f5f5', // 薄荷
			  14: '#fff0eb', // 珊瑚
			  15: '#ffe0f0', // 玫红
			  16: '#e0ffff', // 青色
			  17: '#ffe0e0', // 酒红
			  18: '#e0f5e0', // 墨绿
			  19: '#e0e0f5'  // 藏青
			};
			backgroundColor = bgColors[this.currentBorderColor];
			
			// 2. 绘制边框和背景
			// 首先清空画布
			ctx.clearRect(0, 0, containerWidth, containerHeight);
			
			// 绘制整个容器带边框
			ctx.setStrokeStyle(borderColor);
			ctx.setLineWidth(borderWidth);
			ctx.setFillStyle(backgroundColor);
			ctx.beginPath();
			this.drawRoundRect(ctx, borderWidth/2, borderWidth/2, containerWidth-borderWidth, containerHeight-borderWidth, borderRadius);
			ctx.fill();
			ctx.stroke();
			
			// 3. 绘制四张照片 - 确保位置和间距与CSS一致
			const padding = 40; // 内边距，与CSS中的padding一致
			const photoWidth = containerWidth - (padding * 2);
			const photoHeight = 230; // 照片高度
			const photoSpacing = 20; // 照片间距
			
			// 计算照片位置
			const photoPositions = [
			  { x: padding, y: padding },
			  { x: padding, y: padding + photoHeight + photoSpacing },
			  { x: padding, y: padding + (photoHeight + photoSpacing) * 2 },
			  { x: padding, y: padding + (photoHeight + photoSpacing) * 3 }
			];
			
			// 绘制每张照片
			for (let i = 0; i < 4; i++) {
			  if (this.photos[i]) {
				// 绘制照片
				ctx.drawImage(this.photos[i], photoPositions[i].x, photoPositions[i].y, photoWidth, photoHeight);
				
				// 获取滤镜索引并应用滤镜效果
				const filterIndex = this.photoFilters[i] || 0;
				if (filterIndex > 0) {
				  this.drawFilterOverlay(ctx, photoPositions[i].x, photoPositions[i].y, photoWidth, photoHeight, filterIndex);
				}
			  } else {
				// 如果没有照片，绘制占位符
				ctx.setFillStyle('#fafafa');
				ctx.fillRect(photoPositions[i].x, photoPositions[i].y, photoWidth, photoHeight);
				
				// 绘制边框
				ctx.setStrokeStyle('#ddd');
				ctx.setLineWidth(2);
				ctx.setLineDash([5, 5]);
				ctx.strokeRect(photoPositions[i].x, photoPositions[i].y, photoWidth, photoHeight);
				
				// 绘制"+"号
				ctx.setFillStyle('#bdbdbd');
				ctx.setFontSize(60);
				ctx.setTextAlign('center');
				ctx.setTextBaseline('middle');
				ctx.fillText('+', photoPositions[i].x + photoWidth / 2, photoPositions[i].y + photoHeight / 2 - 20);
				
				// 绘制提示文字
				ctx.setFillStyle('#9e9e9e');
				ctx.setFontSize(26);
				ctx.fillText(i === 0 ? '开始拍照' : '继续拍照', photoPositions[i].x + photoWidth / 2, photoPositions[i].y + photoHeight / 2 + 20);
			  }
			}
			
			// 4. 绘制装饰元素 - 确保与首页的装饰元素一致
			if (this.currentPattern !== 0) {
			  const decorItems = this.getDecorations;
			  
			  // 根据图案索引获取颜色 - 与CSS中的颜色定义完全一致
			  const patternColors = {
				1: '#ff8da1', // 爱心
				2: '#4169e1', // 星星
				3: '#00bfff', // 气泡
				4: '#ff8c00', // 阳光
				5: '#da70d6', // 少女
				6: '#ff4d4d', // 草莓
				7: '#3cb371', // 薄荷
				8: '#1e90ff', // 海洋
				9: '#000000', // 几何
				10: '#000000', // 墨迹
				11: '#333333', // 线条
				12: '#8b4513', // 复古
				13: '#ff69b4', // 花瓣
				14: '#9370db', // 音符
				15: '#87ceeb', // 雪花
				16: '#9932cc', // 蝴蝶
				17: '#ffd700', // 月亮
				18: '#ff6347', // 彩虹
				19: '#ff8c00'  // 猫咪
			  };
			  
			  const decorColor = patternColors[this.currentPattern] || '#000000';
			  
			  ctx.setFillStyle(decorColor);
			  ctx.setTextAlign('center');
			  ctx.setTextBaseline('middle');
			  
			  // 遍历所有装饰元素并绘制
			  for (const item of decorItems) {
				ctx.save();
				ctx.translate(item.left + item.size / 2, item.top + item.size / 2);
				ctx.rotate(item.rotate * Math.PI / 180);
				
				// 根据图案尺寸设置字体大小
				ctx.setFontSize(item.size);
				
				// 绘制图案
				ctx.fillText(item.icon, 0, 0);
				ctx.restore();
			  }
			}
			
			// 5. 绘制时间戳 - 匹配首页时间戳样式
			const timestampY = containerHeight - 40; // 调整位置与首页一致
			
			ctx.setFillStyle('#666');
			ctx.setFontSize(22);
			ctx.setTextAlign('center');
			ctx.setTextBaseline('middle');
			ctx.fillText(`Picapica ${this.currentTime}`, containerWidth / 2, timestampY);
			
			// 执行绘制
			ctx.draw(false, () => {
			  // 延迟一点时间确保canvas已经绘制完成
			  setTimeout(() => {
				// 返回canvas节点供后续处理
				resolve({
				  canvasId,
				  width: containerWidth,
				  height: containerHeight
				});
			  }, 500); // 增加延迟时间，确保复杂绘制能够完成
			});
		  } catch (error) {
			console.error('绘制Canvas失败:', error);
			reject(error);
		  }
		});
	  },
  
	  // 绘制圆角矩形 - 优化版本更准确地匹配CSS边框效果
	  drawRoundRect(ctx, x, y, width, height, radius) {
		ctx.beginPath();
		// 左上角
		ctx.arc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5);
		// 上边
		ctx.lineTo(x + width - radius, y);
		// 右上角
		ctx.arc(x + width - radius, y + radius, radius, Math.PI * 1.5, Math.PI * 2);
		// 右边
		ctx.lineTo(x + width, y + height - radius);
		// 右下角
		ctx.arc(x + width - radius, y + height - radius, radius, 0, Math.PI * 0.5);
		// 下边
		ctx.lineTo(x + radius, y + height);
		// 左下角
		ctx.arc(x + radius, y + height - radius, radius, Math.PI * 0.5, Math.PI);
		// 左边
		ctx.lineTo(x, y + radius);
		// 回到起点
		ctx.arc(x + radius, y + radius, radius, Math.PI, Math.PI * 1.5);
		ctx.closePath();
	  },
  
	  // 为照片应用滤镜效果 - 小程序专用
	  drawFilterOverlay(ctx, x, y, width, height, filterIndex) {
		ctx.save();
		
		// 根据滤镜索引应用不同的效果
		switch (filterIndex) {
		  case 1: // 暖阳
			ctx.setGlobalAlpha(0.5);
			ctx.setFillStyle('rgba(255, 200, 100, 0.3)');
			ctx.fillRect(x, y, width, height);
			// 增加额外的暖色调
			ctx.setGlobalAlpha(0.2);
			ctx.setFillStyle('rgba(255, 160, 60, 0.25)');
			ctx.fillRect(x, y, width, height);
			break;
		  case 2: // 黑白
			// 使用灰度滤镜模拟黑白效果
			ctx.setGlobalAlpha(1.0);
			// 绘制黑白效果（两层叠加）
			ctx.setFillStyle('rgba(0, 0, 0, 0.6)');
			ctx.fillRect(x, y, width, height);
			ctx.setGlobalCompositeOperation('luminosity');
			ctx.setFillStyle('rgba(255, 255, 255, 0.5)');
			ctx.fillRect(x, y, width, height);
			break;
		  case 3: // 复古
			ctx.setGlobalAlpha(0.6);
			ctx.setFillStyle('rgba(255, 230, 170, 0.4)');
			ctx.fillRect(x, y, width, height);
			// 添加复古暗角效果
			ctx.setGlobalAlpha(0.3);
			ctx.setFillStyle('rgba(120, 100, 80, 0.3)');
			ctx.fillRect(x, y, width, height);
			break;
		  case 4: // 清新
			ctx.setGlobalAlpha(0.3);
			ctx.setFillStyle('rgba(100, 255, 200, 0.25)');
			ctx.fillRect(x, y, width, height);
			// 增加亮度
			ctx.setGlobalAlpha(0.1);
			ctx.setFillStyle('rgba(255, 255, 255, 0.3)');
			ctx.fillRect(x, y, width, height);
			break;
		  case 5: // 淡雅
			ctx.setGlobalAlpha(0.3);
			ctx.setFillStyle('rgba(240, 240, 255, 0.4)');
			ctx.fillRect(x, y, width, height);
			break;
		  case 6: // 粉嫩
			ctx.setGlobalAlpha(0.4);
			ctx.setFillStyle('rgba(255, 150, 200, 0.3)');
			ctx.fillRect(x, y, width, height);
			// 增加额外的粉色调
			ctx.setGlobalAlpha(0.2);
			ctx.setFillStyle('rgba(255, 200, 220, 0.25)');
			ctx.fillRect(x, y, width, height);
			break;
		  case 7: // 冷色
			ctx.setGlobalAlpha(0.4);
			ctx.setFillStyle('rgba(100, 180, 255, 0.3)');
			ctx.fillRect(x, y, width, height);
			// 增加额外的蓝色调
			ctx.setGlobalAlpha(0.2);
			ctx.setFillStyle('rgba(140, 190, 230, 0.25)');
			ctx.fillRect(x, y, width, height);
			break;
		  case 8: // 胶片
			ctx.setGlobalAlpha(0.5);
			ctx.setFillStyle('rgba(100, 80, 60, 0.3)');
			ctx.fillRect(x, y, width, height);
			// 增加胶片特有的颗粒感
			ctx.setGlobalAlpha(0.2);
			for (let i = 0; i < 100; i++) {
			  const randomX = x + Math.random() * width;
			  const randomY = y + Math.random() * height;
			  const randomSize = Math.random() * 3 + 1;
			  ctx.setFillStyle('rgba(0, 0, 0, 0.1)');
			  ctx.fillRect(randomX, randomY, randomSize, randomSize);
			}
			break;
		  case 9: // 日系
			ctx.setGlobalAlpha(0.4);
			ctx.setFillStyle('rgba(255, 240, 230, 0.3)');
			ctx.fillRect(x, y, width, height);
			// 增加日系特有的柔和高光
			ctx.setGlobalAlpha(0.1);
			ctx.setFillStyle('rgba(255, 255, 255, 0.3)');
			ctx.fillRect(x, y, width, height);
			break;
		  default:
			// 不应用滤镜
			break;
		}
		
		ctx.restore();
	  },
  
	  // 将Canvas导出为临时文件路径
	  async canvasToTempFilePath(canvas) {
		return new Promise((resolve, reject) => {
		  uni.canvasToTempFilePath({
			canvasId: canvas.canvasId,
			width: canvas.width,
			height: canvas.height,
			destWidth: canvas.width * 2, // 使用2倍分辨率提高清晰度
			destHeight: canvas.height * 2,
			quality: 1,
			success: (res) => {
			  resolve(res.tempFilePath);
			},
			fail: (err) => {
			  console.error('导出图片失败:', err);
			  reject(err);
			}
		  }, this);
		});
	  },
  
	  // 更新时间的方法
	  updateTime() {
		const now = new Date();
		const month = String(now.getMonth() + 1).padStart(2, '0');
		const day = String(now.getDate()).padStart(2, '0');
		const year = now.getFullYear();
		const hours = String(now.getHours()).padStart(2, '0');
		const minutes = String(now.getMinutes()).padStart(2, '0');
		this.currentTime = `${month}/${day}/${year} ${hours}:${minutes}`;
	  },
  
	  // 更新边框颜色选择方法
	  selectBorderColor(index) {
	    this.currentBorderColor = index;
	    uni.setStorageSync('currentBorderColor', index);
	    uni.showToast({
	      title: `已选择${this.borderColors[index].name}`,
	      icon: 'none'
	    });
	  },
  
	  // 更新图案选择方法
	  selectPattern(index) {
	    this.currentPattern = index;
	    uni.setStorageSync('currentPattern', index);
	    uni.showToast({
	      title: `已选择${this.patterns[index].name}`,
	      icon: 'none'
	    });
	  }
	}
  };
  </script>
  
  <style lang="scss">
  .container {
	min-height: 100vh;
	padding: 30rpx;
	background: linear-gradient(to bottom, #ffffff, #edb6f5);  // 温柔的渐变背景
	display: flex;
	flex-direction: column;
	align-items: center;
  }
  
  .header {
	padding: 20rpx 0;
	text-align: center;
	margin-bottom: 40rpx;
	width: 100%;
  
	.title {
	  font-size: 36rpx;
	  font-weight: 600;
	  color: #d81b60;  // 更温暖的标题颜色
	  text-shadow: 2rpx 2rpx 4rpx rgba(216,27,96,0.2);
	}
  }
  
  .selector-section {
	width: 100%;
	padding: 0 15rpx;
	display: flex;
	flex-direction: column;
	margin-bottom: 20rpx;
  
	.section-title {
	  font-size: 28rpx;
	  font-weight: 600;
	  color: #666;
	  margin-bottom: 15rpx;
	  text-align: center;
	}
  }
  
  /* 新的滑动选择器样式 */
  .border-selector, .pattern-selector {
	width: 100%;
	height: 100rpx;
	white-space: nowrap;
	overflow-x: auto;
	padding: 10rpx 0;
	-webkit-overflow-scrolling: touch;
	scroll-behavior: smooth;
	margin-bottom: 10rpx;
	
	/* 自定义滚动条 */
	&::-webkit-scrollbar {
	  width: 0;
	  height: 0;
	  background: transparent;
	}
  
	.border-option, .pattern-option {
	  display: inline-flex;
	  align-items: center;
	  justify-content: center;
	  vertical-align: middle;
	  width: 180rpx;
	  height: 80rpx;
	  margin: 0 10rpx;
	  background: rgba(255, 255, 255, 0.95);
	  border-radius: 40rpx;
	  font-size: 26rpx;
	  color: #666;
	  box-shadow: 0 2rpx 8rpx rgba(0,0,0,0.1);
	  transition: all 0.3s ease;
	  position: relative;
	  overflow: hidden;
	  
	  /* 渐变背景效果 */
	  &::before {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		height: 100%;
		background: linear-gradient(45deg, rgba(255,255,255,0.2), rgba(255,255,255,0.5));
		opacity: 0;
		transition: opacity 0.3s;
	  }
  
	  .color-preview {
		width: 28rpx;
		height: 28rpx;
	  border-radius: 50%;
		border: 1px solid #eee;
		margin-right: 10rpx;
	  }
  
	  .pattern-preview {
		font-size: 28rpx;
		margin-right: 10rpx;
	  }
  
	  &.active {
		background: #fff;
		color: #d81b60;
		transform: scale(1.05);
		font-weight: 600;
		box-shadow: 0 4rpx 12rpx rgba(216,27,96,0.2);
		border: 2rpx solid #d81b60;
		
		&::before {
		  opacity: 1;
		}
	  }
  
	  &:active {
		transform: scale(0.98);
	  }
	}
	
	/* 首个和最后一个元素的间距 */
	.border-option:first-child, .pattern-option:first-child {
	  margin-left: 30rpx;
	}
	
	.border-option:last-child, .pattern-option:last-child {
	  margin-right: 30rpx;
	}
  }
  
  .grid-container {
	width:500rpx;
	height: 1500rpx;
	border-radius: 20rpx;
	padding: 40rpx 40rpx 100rpx 40rpx; /* 底部留出更多空间给时间戳 */
	position: relative;


	display: flex;
	flex-direction: column;
	justify-content: space-between; /* 让照片均匀分布 */
	gap: 0; /* 使用margin-bottom代替gap */
	margin-bottom: 40rpx;
  
	// 基础边框样式
	&::before {
	  content: '';
	  position: absolute;
	  border-radius: 20rpx;
	  z-index: -1;
	  border-width: 15rpx; // 模拟3mm出血
	  border-style: solid;
	}
  
	// 装饰元素基础样式
	.decoration {
	  position: absolute;
	  pointer-events: none;
	  z-index: 2;
	  overflow: visible; // 允许装饰元素溢出容器
	  border-radius: 20rpx;
  
	  // 装饰元素容器
	  .decor-item {
		position: absolute;
		font-size: 26rpx;
		display: flex;
		justify-content: center;
		align-items: center;
		width: 26rpx;
		height: 26rpx;
		opacity: 0.95;
		transition: all 0.3s ease;
		transform-origin: center center;
	  }
	}
  
	// 时间戳样式
	.timestamp {
	  position: absolute;
	  bottom: 25rpx;
	  left: 0;
	  right: 0;
	  text-align: center;
	  font-size: 22rpx;
	  color: #666;
	  font-family: 'Courier New', monospace;
	  letter-spacing: 1rpx;
	  white-space: nowrap;
	  padding: 8rpx 0;
	  z-index: 3;
	  margin: 0 auto;
	  width: 80%;
	  border-radius: 15rpx;
	}
  }
  
  .grid-item {
	width: 100%;
	height: 500rpx; /* 适应新容器尺寸，保持适当比例 */

	border-radius: 8rpx;
	overflow: hidden;
	position: relative;
	transition: transform 0.3s ease;
	margin-bottom:20rpx; /* 增加照片间的间距 */



  
	&:hover {
	  transform: scale(1.02);
	}
  
	.photo {
	  width: 100%;
	  height: 100%;
	  object-fit: cover;
	  border: none;
	  box-sizing: border-box;
	 
	}
  
	.placeholder {
	  width: 100%;
	  height: 100%;
	  display: flex;
	  flex-direction: column;
	  justify-content: center;
	  align-items: center;
	  background: #fafafa;
	  border: 2rpx dashed #ddd;


  
	  .plus {
		font-size: 60rpx;
		color: #bdbdbd;
		margin-bottom: 10rpx;
	  }
  
	  .tip {
		font-size: 26rpx;
		color: #9e9e9e;
		font-weight: 500;
	  }
	}
  }
  
  .generate-btn {
	width: 320rpx;
	height: 88rpx;
	line-height: 88rpx;
	color: #fff;
	background: linear-gradient(to right, #ec407a, #d81b60);  // 渐变按钮
	font-size: 32rpx;
	font-weight: 500;
	border-radius: 44rpx;
	margin: 0 auto;
	box-shadow: 0 4rpx 12rpx rgba(216,27,96,0.3);
  
	&.generate-btn-active {
	  opacity: 1;
	  transform: translateY(-2rpx);
	  transition: all 0.2s ease;
	}
  
	&:not(.generate-btn-active) {
	  opacity: 0.8;
	  background: linear-gradient(to right, #f48fb1, #ec407a);
	}
  }
  
  // 边框颜色样式 - 每种颜色对应一个类
  .border-color-0 {
	background: #fff5f7; // 柔和粉色背景
	&::before {
	  border-color: #ff9eb5; // 温柔粉色边框
	  background: linear-gradient(45deg, #fff5f7, #ffecf0);
	}
  }
  
  .border-color-1 {
	background: #B2FFFF; // 优雅蓝色背景
	&::before {
	  border-color: #4a7bff; // 优雅蓝色边框
	  background: linear-gradient(45deg, #e6f2ff, #d9e9ff);
	}
  }
  
  .border-color-2 {
	background: #e6faff; // 清新浅蓝背景
	&::before {
	  border-color: #47c1ff; // 清新浅蓝边框
	  background: linear-gradient(45deg, #e6faff, #d9f5ff);
	}
  }
  
  .border-color-3 {
	background: #fff8ee; // 温暖橙色背景
	&::before {
	  border-color: #ffb347; // 温暖橙色边框
	  background: linear-gradient(45deg, #fff8ee, #fff2dd);
	}
  }
  
  .border-color-4 {
	background: #f9f0ff; // 梦幻紫色背景
	&::before {
	  border-color: #c490e4; // 梦幻紫色边框
	  background: linear-gradient(45deg, #f9f0ff, #f2e6ff);
	}
  }
  
  .border-color-5 {
	background: #fff0f0; // 温柔红色背景
	&::before {
	  border-color: #ff7c7c; // 温柔红色边框
	  background: linear-gradient(45deg, #fff0f0, #ffe6e6);
	}
  }
  
  .border-color-6 {
	background: #f0fff4; // 自然绿色背景
	&::before {
	  border-color: #7dd181; // 自然绿色边框
	  background: linear-gradient(45deg, #f0fff4, #e6ffe9);
	}
  }
  
  .border-color-7 {
	background: #00a2ff; // 深邃蓝色背景
	&::before {
	  border-color: #5d9cec; // 深邃蓝色边框
	  background: linear-gradient(45deg, #f0f8ff, #e6f3ff);
	}
  }
  
  .border-color-8 {
	background: #000000; // 经典黑色背景
	&::before {
	  border-color: #333333; // 经典黑色边框
	  background: linear-gradient(45deg, #f8f8f8, #f0f0f0);
	  border-width: 20rpx; // 加粗黑色边框
	}
  }
  
  .border-color-9 {
	background: #f5f5f5; // 高级灰色背景
	&::before {
	  border-color: #9e9e9e; // 高级灰色边框
	  background: linear-gradient(45deg, #f5f5f5, #ebebeb);
	}
  }
  
  .border-color-10 {
	background:rgb(51, 42, 36); // 温润咖啡背景
	&::before {
	  border-color: #a67c52; // 温润咖啡边框
	  background: linear-gradient(45deg, #fff8f4, #fff0e8);
	}
  }
  
  .border-color-11 {
	background: #fafafa; // 闪耀银色背景
	&::before {
	  border-color: #c0c0c0; // 闪耀银色边框
	  background: linear-gradient(45deg, #fafafa, #f0f0f0);
	}
  }
  
  .border-color-12 {
	background: rgba(255, 251, 0, 0.818); // 高贵金色背景
	&::before {
	  border-color: #e6c200; // 高贵金色边框
	  background: linear-gradient(45deg, #fffcf0, #fff8e0);
	}
  }
  
  .border-color-13 {
	background: #e0f5f5; // 薄荷色背景
	&::before {
	  border-color: #98d8d8; // 薄荷色边框
	  background: linear-gradient(45deg, #e0f5f5, #d0f0f0);
	}
  }
  
  .border-color-14 {
	background: #fff0eb; // 珊瑚色背景
	&::before {
	  border-color: #ff7f50; // 珊瑚色边框
	  background: linear-gradient(45deg, #fff0eb, #ffe5dc);
	}
  }
  
  .border-color-15 {
	background: #ffe0f0; // 玫红色背景
	&::before {
	  border-color: #ff1493; // 玫红色边框
	  background: linear-gradient(45deg, #ffe0f0, #ffd0e6);
	}
  }
  
  .border-color-16 {
	background: #e0ffff; // 青色背景
	&::before {
	  border-color: #40e0d0; // 青色边框
	  background: linear-gradient(45deg, #e0ffff, #d0f5f5);
	}
  }
  
  .border-color-17 {
	background: #ffe0e0; // 酒红色背景
	&::before {
	  border-color: #8b0000; // 酒红色边框
	  background: linear-gradient(45deg, #ffe0e0, #ffd0d0);
	}
  }
  
  .border-color-18 {
	background: #e0f5e0; // 墨绿色背景
	&::before {
	  border-color: #006400; // 墨绿色边框
	  background: linear-gradient(45deg, #e0f5e0, #d0f0d0);
	}
  }
  
  .border-color-19 {
	background: #e0e0f5; // 藏青色背景
	&::before {
	  border-color: #000080; // 藏青色边框
	  background: linear-gradient(45deg, #e0e0f5, #d0d0f0);
	}
  }
  
  // 装饰图案样式 - 每种图案对应一个类
  .pattern-0 .decor-item {
	display: none; // 无图案
  }
  
  .pattern-1 .decor-item {
	color: #ff8da1; // 粉色爱心装饰颜色
  }
  
  .pattern-2 .decor-item {
	color: #4169e1; // 蓝色星星装饰颜色
  }
  
  .pattern-3 .decor-item {
	color: #00bfff; // 可爱气泡装饰颜色
  }
  
  .pattern-4 .decor-item {
	color: #ff8c00; // 温暖阳光装饰颜色
  }
  
  .pattern-5 .decor-item {
	color: #da70d6; // 梦幻少女装饰颜色
  }
  
  .pattern-6 .decor-item {
	color: #ff4d4d; // 甜甜草莓装饰颜色
  }
  
  .pattern-7 .decor-item {
	color: #3cb371; // 清新薄荷装饰颜色
  }
  
  .pattern-8 .decor-item {
	color: #1e90ff; // 海洋之心装饰颜色
  }
  
  .pattern-9 .decor-item {
	color: #000000; // 几何简约装饰颜色
  }
  
  .pattern-10 .decor-item {
	color: #000000; // 墨迹水墨装饰颜色
	font-family: 'SimSun', serif;
  }
  
  .pattern-11 .decor-item {
	color: #333333; // 线条简约装饰颜色
  }
  
  .pattern-12 .decor-item {
	color: #8b4513; // 复古装饰颜色
  }
  
  .pattern-13 .decor-item {
	color: #ff69b4; // 花瓣装饰颜色
  }
  
  .pattern-14 .decor-item {
	color: #9370db; // 音符装饰颜色
  }
  
  .pattern-15 .decor-item {
	color: #87ceeb; // 雪花装饰颜色
  }
  
  .pattern-16 .decor-item {
	color: #9932cc; // 蝴蝶装饰颜色
  }
  
  .pattern-17 .decor-item {
	color: #ffd700; // 月亮装饰颜色
  }
  
  .pattern-18 .decor-item {
	color: #ff6347; // 彩虹装饰颜色
  }
  
  .pattern-19 .decor-item {
	color: #ff8c00; // 猫咪装饰颜色
  }
  
  /* 选择指示器样式 */
  .indicator {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-top: 10rpx;
    
    .dot {
      width: 12rpx;
      height: 12rpx;
      border-radius: 50%;
      background-color: #ddd;
      margin: 0 6rpx;
      transition: all 0.3s;
      
      &.active {
        background-color: #d81b60;
        width: 20rpx;
        height: 20rpx;
        box-shadow: 0 0 5rpx rgba(216,27,96,0.5);
      }
    }
  }
  
  /* 选中标记样式 */
  .selected-dot {
    position: absolute;
    right: 15rpx;
    top: 15rpx;
    width: 16rpx;
    height: 16rpx;
    border-radius: 50%;
    background-color: #d81b60;
    box-shadow: 0 0 5rpx rgba(216,27,96,0.5);
  }
  </style>
  