<script setup>
import { onLaunch } from '@dcloudio/uni-app';

onLaunch(() => {
  // 检查本地 token
  const token = uni.getStorageSync('token');
  if (!token) {
    // 跳转到登录页
    uni.reLaunch({ url: '/pages/login/login' });
  }
});
</script>
