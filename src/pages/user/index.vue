<template>
  <view class="container">
    <!-- 用户信息 -->
    <view class="user-info">
      <view class="avatar-wrapper">
        <image 
          :src="userInfo.avatarUrl || '/static/default-avatar.png'" 
          mode="aspectFill" 
          class="avatar"
        />
        <view class="edit-btn" @tap="handleLogin" v-if="!userInfo.id">
          <text>登录</text>
        </view>
      </view>
      <text class="nickname">{{ userInfo.nickname || '未登录' }}</text>
    </view>

    <!-- 作品列表 -->
    <view class="artwork-list">
      <view class="title">我的作品</view>
      <view class="list" v-if="artworks.length > 0">
        <view 
          class="artwork-item" 
          v-for="item in artworks" 
          :key="item.id"
          @tap="handleArtworkTap(item.id)"
        >
          <image 
            :src="item.combinedUrl" 
            mode="aspectFill" 
            class="artwork-image"
          />
          <view class="artwork-info">
            <text class="time">{{ formatTime(item.createdAt) }}</text>
            <view class="stats">
              <text class="stat">{{ item.viewCount }} 浏览</text>
              <text class="stat">{{ item.shareCount }} 分享</text>
            </view>
          </view>
        </view>
      </view>
      <view class="empty" v-else>
        <text class="empty-text">还没有作品，快去创作吧~</text>
        <button class="create-btn" @tap="handleCreate">立即创作</button>
      </view>
    </view>
  </view>
</template>

<script>
import { ref, onMounted } from 'vue';
import { getCurrentUser, getUserProfile } from '@/utils/auth';
import { artworkApi } from '@/utils/api';

export default {
  setup() {
    const userInfo = ref(getCurrentUser() || {});
    const artworks = ref([]);

    // 格式化时间
    const formatTime = (timestamp) => {
      if (!timestamp) return '';
      const date = new Date(timestamp);
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    };

    // 加载作品列表
    const loadArtworks = async () => {
      if (!userInfo.value.id) return;

      try {
        const list = await artworkApi.getUserArtworks(userInfo.value.id);
        artworks.value = list;
      } catch (error) {
        console.error('加载作品失败:', error);
      }
    };

    // 处理登录
    const handleLogin = async () => {
      try {
        const user = await getUserProfile();
        userInfo.value = user;
        await loadArtworks();
      } catch (error) {
        console.error('登录失败:', error);
      }
    };

    // 处理作品点击
    const handleArtworkTap = (id) => {
      uni.navigateTo({
        url: `/pages/preview/index?id=${id}`
      });
    };

    // 处理创作按钮点击
    const handleCreate = () => {
      uni.switchTab({
        url: '/pages/index/index'
      });
    };

    onMounted(() => {
      loadArtworks();
    });

    return {
      userInfo,
      artworks,
      formatTime,
      handleLogin,
      handleArtworkTap,
      handleCreate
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

.user-info {
  padding: 60rpx 40rpx;
  background-color: #fff;
  display: flex;
  flex-direction: column;
  align-items: center;

  .avatar-wrapper {
    position: relative;
    margin-bottom: 20rpx;

    .avatar {
      width: 160rpx;
      height: 160rpx;
      border-radius: 50%;
    }

    .edit-btn {
      position: absolute;
      bottom: 0;
      right: 0;
      background-color: #07c160;
      color: #fff;
      font-size: 24rpx;
      padding: 8rpx 16rpx;
      border-radius: 24rpx;
    }
  }

  .nickname {
    font-size: 32rpx;
    color: #333;
    font-weight: bold;
  }
}

.artwork-list {
  margin-top: 20rpx;
  padding: 30rpx;
  background-color: #fff;

  .title {
    font-size: 32rpx;
    font-weight: bold;
    color: #333;
    margin-bottom: 30rpx;
  }

  .list {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20rpx;
  }

  .artwork-item {
    background-color: #fff;
    border-radius: 12rpx;
    overflow: hidden;
    box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);

    .artwork-image {
      width: 100%;
      height: 320rpx;
    }

    .artwork-info {
      padding: 16rpx;

      .time {
        font-size: 24rpx;
        color: #999;
      }

      .stats {
        margin-top: 8rpx;
        display: flex;
        font-size: 24rpx;
        color: #666;

        .stat {
          margin-right: 20rpx;
        }
      }
    }
  }

  .empty {
    padding: 100rpx 0;
    text-align: center;

    .empty-text {
      font-size: 28rpx;
      color: #999;
      margin-bottom: 40rpx;
      display: block;
    }

    .create-btn {
      display: inline-block;
      background-color: #07c160;
      color: #fff;
      font-size: 28rpx;
      padding: 20rpx 60rpx;
      border-radius: 40rpx;
    }
  }
}
</style> 