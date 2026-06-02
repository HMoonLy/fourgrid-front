<template>
  <view class="container">
    <view class="settings-list">
      <!-- 头像 -->
      <view class="settings-item">
        <text class="label">头像</text>
        <view class="value-box">
          <button 
            class="avatar-btn" 
            open-type="chooseAvatar" 
            @chooseavatar="handleUpdateAvatar"
          >
            <image class="avatar" :src="userInfo.avatarUrl" mode="aspectFill" />
          </button>
          <text class="arrow">></text>
        </view>
      </view>

      <!-- 用户名 -->
      <view class="settings-item">
        <text class="label">用户名</text>
        <view class="value-box">
          <input 
            type="nickname" 
            class="nickname-input" 
            :value="userInfo.nickName"
            @change="handleUpdateNickname" 
            placeholder="请输入昵称"
          />
          <text class="arrow">></text>
        </view>
      </view>

      <!-- 手机号 -->
      <view class="settings-item">
        <text class="label">手机号</text>
        <view class="value-box">
          <text class="value">{{userInfo.phone || '未绑定'}}</text>
        </view>
      </view>

      <!-- 性别 -->
      <view class="settings-item" @tap="handleUpdateGender">
        <text class="label">性别</text>
        <view class="value-box">
          <text class="value">{{genderText}}</text>
          <text class="arrow">></text>
        </view>
      </view>

      <!-- 生日 -->
      <view class="settings-item">
        <text class="label">生日</text>
        <view class="value-box">
          <picker mode="date" :value="userInfo.birthday" @change="handleUpdateBirthday">
            <text class="value">{{userInfo.birthday || '请选择'}}</text>
          </picker>
          <text class="arrow">></text>
        </view>
      </view>

      <!-- 地区 -->
      <view class="settings-item">
        <text class="label">地区</text>
        <view class="value-box">
          <picker mode="region" :value="regionArray" @change="handleUpdateRegion">
            <text class="value">{{userInfo.region || '请选择'}}</text>
          </picker>
          <text class="arrow">></text>
        </view>
      </view>

      <!-- 收货地址 -->
      <view class="settings-item" @tap="handleManageAddress">
        <text class="label">收货地址</text>
        <view class="value-box">
          <text class="value">点击查看</text>
          <text class="arrow">></text>
        </view>
      </view>
    </view>

    <!-- 保存按钮 -->
    <button class="save-btn" @tap="handleSave">保存</button>

    <!-- 退出登录按钮 -->
    <button class="logout-btn" @tap="handleLogout">退出登录</button>

    <!-- 注销账号 -->
    <view class="delete-account" @tap="handleDeleteAccount">
      <text>注销账号</text>
    </view>

    <!-- 版本号 -->
    <view class="version">
      <text>v {{version}}</text>
    </view>
  </view>
</template>

<script>
import { userApi } from '@/utils/api';

export default {
  data() {
    return {
      userInfo: {
        avatarUrl: '',
        nickName: '',
        phone: '',
        gender: 0,
        birthday: '',
        region: '',
      },
      regionArray: [],
      version: 'v.21.20241016.2'
    };
  },

  computed: {
    genderText() {
      const genderMap = {
        0: '未设置',
        1: '男',
        2: '女'
      };
      return genderMap[this.userInfo.gender] || '未设置';
    }
  },

  onLoad() {
    this.loadUserInfo();
  },

  methods: {
    // 加载用户信息
    loadUserInfo() {
      const userInfo = uni.getStorageSync('userInfo');
      if (userInfo) {
        this.userInfo = { ...this.userInfo, ...userInfo };
      }
    },

    // 更新头像
    async handleUpdateAvatar(e) {
      try {
        const { avatarUrl } = e.detail;
        this.userInfo.avatarUrl = avatarUrl;
        
        // 调用后端接口更新头像
        await userApi.updateUserInfo({
          avatarUrl: avatarUrl
        });

        // 更新本地存储
        const userInfo = uni.getStorageSync('userInfo');
        uni.setStorageSync('userInfo', {
          ...userInfo,
          avatarUrl: avatarUrl
        });

        uni.showToast({
          title: '更新成功',
          icon: 'success'
        });
      } catch (error) {
        console.error('更新头像失败:', error);
        uni.showToast({
          title: '更新失败',
          icon: 'none'
        });
      }
    },

    // 更新昵称
    async handleUpdateNickname(e) {
      try {
        const nickName = e.detail.value;
        this.userInfo.nickName = nickName;
        
        // 调用后端接口更新昵称
        await userApi.updateUserInfo({
          nickName: nickName
        });

        // 更新本地存储
        const userInfo = uni.getStorageSync('userInfo');
        uni.setStorageSync('userInfo', {
          ...userInfo,
          nickName: nickName
        });

        uni.showToast({
          title: '更新成功',
          icon: 'success'
        });
      } catch (error) {
        console.error('更新昵称失败:', error);
        uni.showToast({
          title: '更新失败',
          icon: 'none'
        });
      }
    },

    // 更新性别
    handleUpdateGender() {
      uni.showActionSheet({
        itemList: ['男', '女'],
        success: async (res) => {
          const gender = res.tapIndex + 1;
          this.userInfo.gender = gender;
          
          try {
            await userApi.updateUserInfo({
              gender
            });

            uni.showToast({
              title: '更新成功',
              icon: 'success'
            });
          } catch (error) {
            console.error('更新性别失败:', error);
          }
        }
      });
    },

    // 更新生日
    handleUpdateBirthday(e) {
      const birthday = e.detail.value;
      this.userInfo.birthday = birthday;
      
      try {
        userApi.updateUserInfo({
          birthday
        }).then(() => {
          uni.showToast({
            title: '更新成功',
            icon: 'success'
          });
        });
      } catch (error) {
        console.error('更新生日失败:', error);
      }
    },

    // 更新地区
    handleUpdateRegion(e) {
      const region = e.detail.value;
      this.regionArray = region;
      this.userInfo.region = region.join(' ');
      
      try {
        userApi.updateUserInfo({
          region: this.userInfo.region
        }).then(() => {
          uni.showToast({
            title: '更新成功',
            icon: 'success'
          });
        });
      } catch (error) {
        console.error('更新地区失败:', error);
      }
    },

    // 管理收货地址
    handleManageAddress() {
      // 暂时隐藏收货地址功能
      uni.showToast({
        title: '功能开发中',
        icon: 'none'
      });
    },

    // 保存所有更改
    async handleSave() {
      try {
        await userApi.updateUserInfo(this.userInfo);
        // 更新本地存储
        uni.setStorageSync('userInfo', this.userInfo);
        
        uni.showToast({
          title: '保存成功',
          icon: 'success'
        });
      } catch (error) {
        console.error('保存失败:', error);
        uni.showToast({
          title: '保存失败',
          icon: 'none'
        });
      }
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
    },

    // 注销账号
    handleDeleteAccount() {
      uni.showModal({
        title: '警告',
        content: '注销账号后，所有数据将被清除且无法恢复，确定要继续吗？',
        success: (res) => {
          if (res.confirm) {
            // TODO: 调用注销账号接口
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
  background-color: #f5f5f5;
  padding-bottom: 40rpx;
}

.settings-list {
  background-color: #ffffff;
  margin-top: 20rpx;
}

.settings-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1rpx solid #eee;

  .label {
    font-size: 28rpx;
    color: #333;
  }

  .value-box {
    display: flex;
    align-items: center;

    .avatar-btn {
      padding: 0;
      background: none;
      border: none;
      line-height: 1;
      
      &::after {
        border: none;
      }
      
      .avatar {
        width: 80rpx;
        height: 80rpx;
        border-radius: 50%;
        margin-right: 20rpx;
      }
    }

    .nickname-input {
      font-size: 28rpx;
      color: #666;
      text-align: right;
      margin-right: 10rpx;
    }

    .value {
      font-size: 28rpx;
      color: #666;
      margin-right: 10rpx;
    }

    .arrow {
      color: #999;
      font-size: 24rpx;
    }
  }
}

.save-btn {
  width: 90%;
  height: 88rpx;
  line-height: 88rpx;
  background-color: #07c160;
  color: #ffffff;
  font-size: 32rpx;
  border-radius: 44rpx;
  margin: 40rpx auto;
}

.logout-btn {
  width: 90%;
  height: 88rpx;
  line-height: 88rpx;
  background-color: #ffffff;
  color: #ff4d4f;
  font-size: 32rpx;
  border-radius: 44rpx;
  margin: 20rpx auto;
}

.delete-account {
  text-align: center;
  margin-top: 40rpx;
  
  text {
    font-size: 28rpx;
    color: #999;
    text-decoration: underline;
  }
}

.version {
  text-align: center;
  margin-top: 40rpx;
  
  text {
    font-size: 24rpx;
    color: #999;
  }
}
</style> 