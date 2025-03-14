<script>
export default {
  onLaunch: function() {
    // 检查登录状态
    const token = uni.getStorageSync('token');
    if (!token) {
      uni.reLaunch({
        url: '/pages/login/login'
      });
    }
  },
  
  onShow: function() {
    // 检查登录状态
    const token = uni.getStorageSync('token');
    const pages = getCurrentPages();
    const currentPage = pages[pages.length - 1];
    
    // 白名单页面，不需要登录也能访问
    const whiteList = ['/pages/login/login'];
    
    if (!token && currentPage) {
      const currentPath = `/${currentPage.route}`;
      if (!whiteList.includes(currentPath)) {
        uni.reLaunch({
          url: '/pages/login/login'
        });
      }
    }
  },
  
  onHide: function() {
    console.log('App Hide');
  }
};
</script>

<style>
/* 全局样式 */
page {
  background-color: #f8f8f8;
}
</style>
