<template>
  <div class="rating-list">
    <div class="toolbar">
      <el-button type="primary" @click="showAddDialog = true">
        <el-icon><Plus /></el-icon>
        新增评级
      </el-button>
      <el-select v-model="levelFilter" placeholder="等级筛选" style="margin-left: 20px">
        <el-option label="全部" value="" />
        <el-option label="核心供应商" value="core" />
        <el-option label="优质供应商" value="high-quality" />
        <el-option label="普通供应商" value="normal" />
        <el-option label="备选供应商" value="alternate" />
        <el-option label="淘汰供应商" value="eliminated" />
      </el-select>
    </div>
    <el-table :data="ratings" border>
      <el-table-column prop="supplier_name" label="供应商名称" />
      <el-table-column prop="level" label="等级">
        <template #default="scope">
          <el-tag :type="getLevelType(scope.row.level)">
            {{ getLevelLabel(scope.row.level) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="rating_date" label="评级日期" />
      <el-table-column prop="created_at" label="创建时间" />
      <el-table-column label="操作">
        <template #default="scope">
          <el-button size="small" @click="handleEdit(scope.row)">编辑</el-button>
          <el-button size="small" type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog title="评级设置" :visible="showAddDialog" @close="handleCloseDialog">
      <el-form :model="form" label-width="100px">
        <el-form-item label="供应商" prop="supplier_id">
          <el-select v-model="form.supplier_id">
            <el-option v-for="s in supplierOptions" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="等级" prop="level">
          <el-select v-model="form.level">
            <el-option v-for="l in levelOptions" :key="l.value" :label="l.label" :value="l.value" />
          </el-select>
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
import { ref, onMounted } from 'vue';
import { Plus } from '@element-plus/icons-vue';
import { ratings as ratingsApi, suppliers as supplierApi } from '@/api';

const ratings = ref([]);
const supplierOptions = ref([]);
const levelOptions = ref([]);
const levelFilter = ref('');
const showAddDialog = ref(false);
const form = ref({
  id: null,
  supplier_id: '',
  level: ''
});

const getLevelType = (level) => {
  const types = {
    'core': 'danger',
    'high-quality': 'success',
    'normal': 'primary',
    'alternate': 'warning',
    'eliminated': 'info'
  };
  return types[level] || 'default';
};

const getLevelLabel = (level) => {
  const labels = {
    'core': '核心供应商',
    'high-quality': '优质供应商',
    'normal': '普通供应商',
    'alternate': '备选供应商',
    'eliminated': '淘汰供应商'
  };
  return labels[level] || level;
};

const fetchRatings = () => {
  ratingsApi.list({ level: levelFilter.value || undefined }).then(res => {
    ratings.value = res.data;
  });
};

const fetchSuppliers = () => {
  supplierApi.list().then(res => {
    supplierOptions.value = res.data;
  });
};

const fetchLevels = () => {
  ratingsApi.levels().then(res => {
    levelOptions.value = res.data;
  });
};

const handleEdit = (data) => {
  form.value = { ...data };
  showAddDialog.value = true;
};

const handleDelete = (id) => {
  if (confirm('确定删除该评级吗？')) {
    ratingsApi.delete(id).then(() => {
      fetchRatings();
      alert('删除成功');
    });
  }
};

const handleCloseDialog = () => {
  form.value = { id: null, supplier_id: '', level: '' };
};

const handleSave = () => {
  if (!form.value.supplier_id || !form.value.level) {
    alert('请填写完整信息');
    return;
  }
  if (form.value.id) {
    ratings.update(form.value.id, { level: form.value.level }).then(() => {
      showAddDialog.value = false;
      handleCloseDialog();
      fetchRatings();
      alert('更新成功');
    });
  } else {
    ratings.create(form.value).then(() => {
      showAddDialog.value = false;
      handleCloseDialog();
      fetchRatings();
      alert('创建成功');
    });
  }
};

onMounted(() => {
  fetchRatings();
  fetchSuppliers();
  fetchLevels();
});
</script>

<style scoped>
.rating-list {
  background: #fff;
  padding: 20px;
}

.toolbar {
  margin-bottom: 20px;
}
</style>