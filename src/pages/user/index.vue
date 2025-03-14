<template>
  <view class="container">
    <!-- 用户信息 -->
    <view class="user-header">
      <view class="user-info" @click="handleGoToProfile">
        <image class="avatar" :src="state.userInfo.avatarUrl" mode="aspectFill" />
        <view class="info">
          <text class="nickname">{{ state.userInfo.nickName }}</text>
          <text class="edit-hint">点击编辑个人资料</text>
        </view>
      </view>
    </view>

    <!-- 作品统计 -->
    <view class="stats">
      <view class="stat-item">
        <text class="number">{{ state.stats.artworkCount || 0 }}</text>
        <text class="label">作品</text>
      </view>
      <view class="stat-item">
        <text class="number">{{ state.stats.viewCount || 0 }}</text>
        <text class="label">浏览</text>
      </view>
      <view class="stat-item">
        <text class="number">{{ state.stats.shareCount || 0 }}</text>
        <text class="label">分享</text>
      </view>
    </view>

    <!-- 操作菜单 -->
    <view class="menu">
      <view class="menu-item" @tap="handleClearCache">
        <text class="label">清除缓存</text>
        <text class="value">{{ state.cacheSize }}</text>
      </view>
      <view class="menu-item" @tap="handleAbout">
        <text class="label">关于我们</text>
        <text class="arrow">></text>
      </view>
    </view>
  </view>
</template>

<script>
import { userApi } from '@/utils/api';
import Vue from 'vue';

export default {
  data() {
    return {
      state: Vue.observable({
        userInfo: {
          nickName: '',
          avatarUrl: '',
          userId: ''
        },
        stats: {
          artworkCount: 0,
          viewCount: 0,
          shareCount: 0
        },
        cacheSize: '0MB'
      })
    };
  },

  onLoad() {
    this.loadUserInfo();
    this.loadStats();
    this.calculateCacheSize();
  },

  onShow() {
    this.loadUserInfo();
    this.loadStats();
    this.calculateCacheSize();
  },

  methods: {
    // 加载用户信息
    loadUserInfo() {
      const storedUserInfo = uni.getStorageSync('userInfo');
      console.log('存储的用户信息：', storedUserInfo);
      
      if (storedUserInfo) {
        this.state.userInfo = {
          nickName: storedUserInfo.nickName || '',
          avatarUrl: storedUserInfo.avatarUrl || '',
          userId: storedUserInfo.userId || ''
        };
      }
    },

    // 加载统计数据
    async loadStats() {
      try {
        const res = await userApi.getUserStats();
        this.state.stats = res;
      } catch (error) {
        console.error('获取统计数据失败:', error);
      }
    },

    // 计算缓存大小
    calculateCacheSize() {
      uni.getStorageInfo({
        success: (res) => {
          const size = (res.currentSize / 1024).toFixed(1);
          this.state.cacheSize = size + 'MB';
        }
      });
    },

    // 清理缓存
    handleClearCache() {
      uni.showLoading({ title: '清理中...' });
      setTimeout(() => {
        uni.clearStorageSync();
        uni.hideLoading();
        this.state.cacheSize = '0MB';
        uni.showToast({
          title: '清理完成',
          icon: 'success'
        });
      }, 1000);
    },

    // 关于我们
    handleAbout() {
      uni.showToast({
        title: '开发中',
        icon: 'none'
      });
    },

    // 跳转到个人资料页面
    handleGoToProfile() {
      uni.navigateTo({
        url: '/pages/profile/settings'
      });
    },

    // 退出登录
    handleLogout() {
      uni.showModal({
        title: '提示',
        content: '确定要退出登录吗？',
        success: (res) => {
          if (res.confirm) {
            uni.clearStorageSync();
            uni.reLaunch({
              url: '/pages/login/login'
            });
          }
        }
      });
    }
  }
};
</script>

<style lang="scss">
.container {
  min-height: 100vh;
  background-color: #f8f8f8;
  padding-bottom: 40rpx;
}

.user-header {
  padding: 40rpx;
  background-color: #ffffff;
  display: flex;
  align-items: center;

  .user-info {
    display: flex;
    align-items: center;
    padding: 30rpx;
    
    .avatar {
      width: 120rpx;
      height: 120rpx;
      border-radius: 60rpx;
      margin-right: 20rpx;
    }
    
    .info {
      display: flex;
      flex-direction: column;
      
      .nickname {
        font-size: 32rpx;
        color: #333;
        font-weight: bold;
        margin-bottom: 10rpx;
      }
      
      .edit-hint {
        font-size: 24rpx;
        color: #999;
      }
    }
  }
}

.stats {
  margin: 20rpx;
  padding: 30rpx;
  background-color: #ffffff;
  border-radius: 12rpx;
  display: flex;
  justify-content: space-around;

  .stat-item {
    text-align: center;

    .number {
      font-size: 36rpx;
      font-weight: bold;
      color: #333333;
      display: block;
      margin-bottom: 10rpx;
    }

    .label {
      font-size: 24rpx;
      color: #999999;
    }
  }
}

.menu {
  margin: 20rpx;
  background-color: #ffffff;
  border-radius: 12rpx;

  .menu-item {
    height: 100rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 30rpx;
    border-bottom: 1rpx solid #f5f5f5;

    .label {
      font-size: 28rpx;
      color: #333333;
    }

    .value, .arrow {
      font-size: 28rpx;
      color: #999999;
    }
  }
}

.logout-btn {
  width: 90%;
  height: 88rpx;
  line-height: 88rpx;
  margin: 40rpx auto;
  background-color: #ffffff;
  color: #ff4d4f;
  font-size: 32rpx;
  border-radius: 44rpx;
}
</style> 