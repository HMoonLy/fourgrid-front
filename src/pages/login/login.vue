<template>
    <view class="login-page">
      <button 
        type="primary" 
        @click="handleWechatLogin"
      >微信一键登录</button>
    </view>
  </template>
  
  <script setup>
  import { post } from '@/utils/request';
  
  const handleWechatLogin = async () => {
    // 微信登录获取 code
    const { code } = await uni.login({ provider: 'weixin' });
  
    // 获取用户信息授权
    const { userInfo } = await uni.getUserProfile({
      desc: '用于完善会员资料'
    });
  
    // 发送到后端
    const res = await post('/auth/wechat', { code, ...userInfo });
    
    // 保存 token
    uni.setStorageSync('token', res.token);
    uni.reLaunch({ url: '/pages/index/index' });
  };
  </script>
  