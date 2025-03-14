<template>
  <view class="container">
    <view class="header">
      <view class="logo-text">四格</view>
      <text class="title">人生四格</text>
      <text class="subtitle">记录生活的精彩瞬间</text>
    </view>
    
    <view class="login-box">
      <button 
        class="login-btn"
        @tap="handleWechatLogin"
      >
        微信一键登录
      </button>
      <text class="privacy-text">登录即表示同意《用户协议》和《隐私政策》</text>
    </view>
  </view>
</template>

<script>
import { userApi } from '@/utils/api';

export default {
  data() {
    return {};
  },

  methods: {
    // 登录处理
    async handleWechatLogin() {
      try {
        // 1. 获取登录code
        const loginRes = await new Promise((resolve, reject) => {
          uni.login({
            provider: 'weixin',
            success: resolve,
            fail: reject
          });
        });

        if (!loginRes.code) {
          throw new Error('获取登录凭证失败');
        }

        uni.showLoading({ title: '登录中...' });

        // 2. 调用后端登录接口
        const res = await userApi.login({
          code: loginRes.code
        });
        
        console.log('登录返回数据：', res);

        // 3. 保存登录信息
        if (res && res.userInfo) {
          // 保存token
          uni.setStorageSync('token', res.userInfo.token);
          uni.setStorageSync('sessionId', res.userInfo.token);
          // 保存用户信息
          uni.setStorageSync('userInfo', {
            nickName: res.userInfo.nick_name,
            avatarUrl: res.userInfo.avatar_url,
            userId: res.userInfo.user_id
          });
          
          uni.hideLoading();
          
          // 4. 跳转到首页
          uni.reLaunch({
            url: '/pages/index/index'
          });
        } else {
          throw new Error('登录返回数据格式错误');
        }
      } catch (error) {
        uni.hideLoading();
        console.error('登录失败:', error);
        
        uni.showToast({
          title: '登录失败',
          icon: 'none'
        });
      }
    }
  }
};
</script>

<style lang="scss">
.container {
  min-height: 100vh;
  padding: 40rpx;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  background-color: #ffffff;
}

.header {
  text-align: center;
  margin-bottom: 80rpx;

  .logo-text {
    width: 200rpx;
    height: 200rpx;
    margin-bottom: 40rpx;
    background-color: #07c160;
    border-radius: 20rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 64rpx;
    color: #ffffff;
    font-weight: bold;
  }

  .title {
    font-size: 48rpx;
    font-weight: bold;
    color: #333333;
    margin-bottom: 20rpx;
  }

  .subtitle {
    font-size: 28rpx;
    color: #999999;
  }
}

.login-box {
  width: 100%;

  .login-btn {
    width: 100%;
    height: 88rpx;
    line-height: 88rpx;
    background-color: #07c160;
    color: #ffffff;
    font-size: 32rpx;
    border-radius: 44rpx;
  }
  
  .privacy-text {
    display: block;
    text-align: center;
    font-size: 24rpx;
    color: #999999;
    margin-top: 20rpx;
  }
}
</style>
  