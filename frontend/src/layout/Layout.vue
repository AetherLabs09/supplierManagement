<template>
  <el-container class="layout-container">
    <el-aside width="200px" class="sidebar">
      <div class="logo">供应商管理系统</div>
      <el-menu :default-active="activeMenu" class="menu" router>
        <el-menu-item index="/suppliers">
          <el-icon><UserFilled /></el-icon>
          <span>供应商档案</span>
        </el-menu-item>
        <el-menu-item index="/categories">
          <el-icon><FolderOpened /></el-icon>
          <span>分类管理</span>
        </el-menu-item>
        <el-menu-item index="/approvals">
          <el-icon><CircleCheck /></el-icon>
          <span>准入审核</span>
        </el-menu-item>
        <el-menu-item index="/certificates">
          <el-icon><Files /></el-icon>
          <span>资质证件</span>
        </el-menu-item>
        <el-menu-item index="/ratings">
          <el-icon><StarFilled /></el-icon>
          <span>等级评级</span>
        </el-menu-item>
        <el-menu-item index="/performances">
          <el-icon><TrendCharts /></el-icon>
          <span>绩效考核</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="header">
        <span class="title">{{ pageTitle }}</span>
      </el-header>
      <el-main class="main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { UserFilled, FolderOpened, CircleCheck, Files, StarFilled, TrendCharts } from '@element-plus/icons-vue';

const route = useRoute();

const activeMenu = computed(() => route.path);

const titleMap = {
  '/suppliers': '供应商档案管理',
  '/suppliers/add': '新增供应商',
  '/suppliers/edit': '编辑供应商',
  '/categories': '供应商分类管理',
  '/approvals': '供应商准入审核',
  '/certificates': '资质证件管理',
  '/ratings': '供应商等级评级',
  '/performances': '供应商绩效考核'
};

const pageTitle = computed(() => {
  const key = route.path.split('/').slice(0, 3).join('/');
  return titleMap[key] || titleMap[route.path] || '供应商管理系统';
});
</script>

<style scoped>
.layout-container {
  height: 100vh;
}

.sidebar {
  background: #2f4050;
  color: #fff;
}

.logo {
  padding: 20px;
  font-size: 18px;
  font-weight: bold;
  background: #1f2d3d;
}

.menu {
  border-right: none;
}

.header {
  background: #fff;
  border-bottom: 1px solid #e6e6e6;
  padding: 0 20px;
  line-height: 60px;
}

.title {
  font-size: 18px;
  font-weight: bold;
  color: #333;
}

.main {
  padding: 20px;
  background: #f3f3f4;
}
</style>