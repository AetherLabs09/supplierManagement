<template>
  <div class="category-list">
    <div class="toolbar">
      <el-button type="primary" @click="showAddDialog = true">
        <el-icon><Plus /></el-icon>
        新增分类
      </el-button>
      <el-select v-model="typeFilter" placeholder="分类类型" style="margin-left: 20px">
        <el-option label="全部" value="" />
        <el-option label="行业类型" value="industry" />
        <el-option label="供货品类" value="product" />
        <el-option label="合作模式" value="cooperation" />
        <el-option label="区域归属" value="region" />
      </el-select>
    </div>
    <el-tree :data="treeData" :props="treeProps" default-expand-all>
      <template #default="{ node, data }">
        <span class="tree-node">
          <span>{{ node.label }}</span>
          <span class="actions">
            <el-button size="mini" @click="handleEdit(data)">编辑</el-button>
            <el-button size="mini" type="danger" @click="handleDelete(data.id)" v-if="data.status === 'active'">删除</el-button>
            <el-button size="mini" type="warning" @click="handleDisable(data.id)" v-if="data.status === 'active'">禁用</el-button>
          </span>
        </span>
      </template>
    </el-tree>

    <el-dialog title="新增/编辑分类" :visible="showAddDialog" @close="handleCloseDialog">
      <el-form :model="form" label-width="100px">
        <el-form-item label="分类名称" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="上级分类" prop="parent_id">
          <el-select v-model="form.parent_id" placeholder="请选择上级分类">
            <el-option label="无" :value="0" />
            <el-option v-for="item in parentOptions" :key="item.id" :label="item.name" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="分类类型" prop="type">
          <el-select v-model="form.type">
            <el-option label="行业类型" value="industry" />
            <el-option label="供货品类" value="product" />
            <el-option label="合作模式" value="cooperation" />
            <el-option label="区域归属" value="region" />
          </el-select>
        </el-form-item>
        <el-form-item label="排序" prop="sort_order">
          <el-input type="number" v-model="form.sort_order" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { Plus } from '@element-plus/icons-vue';
import { categories } from '@/api';

const treeData = ref([]);
const typeFilter = ref('');
const showAddDialog = ref(false);
const form = ref({
  id: null,
  name: '',
  parent_id: 0,
  type: 'industry',
  sort_order: 0
});

const treeProps = {
  children: 'children',
  label: 'name'
};

const parentOptions = computed(() => {
  return treeData.value.flatMap(node => [node, ...(node.children || [])]).filter(n => n.id !== form.value.id);
});

const fetchCategories = () => {
  categories.tree({ type: typeFilter.value || undefined }).then(res => {
    treeData.value = res.data;
  });
};

const handleEdit = (data) => {
  form.value = { ...data };
  showAddDialog.value = true;
};

const handleDelete = (id) => {
  if (confirm('确定删除该分类吗？')) {
    categories.delete(id).then(() => {
      fetchCategories();
      alert('删除成功');
    });
  }
};

const handleDisable = (id) => {
  categories.disable(id).then(() => {
    fetchCategories();
    alert('禁用成功');
  });
};

const handleCloseDialog = () => {
  form.value = { id: null, name: '', parent_id: 0, type: 'industry', sort_order: 0 };
};

const handleSave = () => {
  if (form.value.id) {
    categories.update(form.value.id, form.value).then(() => {
      showAddDialog.value = false;
      handleCloseDialog();
      fetchCategories();
      alert('更新成功');
    });
  } else {
    categories.create(form.value).then(() => {
      showAddDialog.value = false;
      handleCloseDialog();
      fetchCategories();
      alert('创建成功');
    });
  }
};

onMounted(() => {
  fetchCategories();
});
</script>

<style scoped>
.category-list {
  background: #fff;
  padding: 20px;
}

.toolbar {
  margin-bottom: 20px;
}

.tree-node {
  display: flex;
  justify-content: space-between;
  width: 100%;
}

.actions {
  display: flex;
  gap: 5px;
}
</style>