<template>
  <div class="supplier-list">
    <div class="toolbar">
      <el-button type="primary" @click="handleAdd">
        <el-icon><Plus /></el-icon>
        新增供应商
      </el-button>
      <el-select v-model="statusFilter" placeholder="状态筛选" style="margin-left: 20px">
        <el-option label="全部" value="all" />
        <el-option label="正常" value="active" />
        <el-option label="归档" value="archived" />
        <el-option label="停用" value="inactive" />
      </el-select>
    </div>
    <el-table :data="suppliers" border>
      <el-table-column prop="name" label="供应商名称" />
      <el-table-column prop="contact_name" label="联系人" />
      <el-table-column prop="phone" label="联系电话" />
      <el-table-column prop="address" label="经营地址" />
      <el-table-column prop="legal_person" label="法人" />
      <el-table-column prop="status" label="状态">
        <template #default="scope">
          <el-tag :type="getStatusType(scope.row.status)">
            {{ getStatusLabel(scope.row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="created_at" label="创建时间" />
      <el-table-column label="操作">
        <template #default="scope">
          <el-button size="small" @click="handleEdit(scope.row.id)">编辑</el-button>
          <el-button size="small" type="warning" @click="handleArchive(scope.row.id)" v-if="scope.row.status === 'active'">归档</el-button>
          <el-button size="small" type="danger" @click="handleDeactivate(scope.row.id)" v-if="scope.row.status === 'active'">停用</el-button>
          <el-button size="small" type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-pagination
      :total="total"
      :page-size="pageSize"
      :current-page="pageNum"
      @current-change="handlePageChange"
      layout="prev, pager, next"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { Plus } from '@element-plus/icons-vue';
import { suppliers as suppliersApi } from '@/api';
import { useRouter } from 'vue-router';

const router = useRouter();
const suppliers = ref([]);
const statusFilter = ref('all');
const pageNum = ref(1);
const pageSize = ref(10);
const total = ref(0);

const getStatusType = (status) => {
  const types = { active: 'success', archived: 'info', inactive: 'warning' };
  return types[status] || 'default';
};

const getStatusLabel = (status) => {
  const labels = { active: '正常', archived: '归档', inactive: '停用' };
  return labels[status] || status;
};

const fetchSuppliers = () => {
  suppliersApi.list({ status: statusFilter.value }).then(res => {
    suppliers.value = res.data;
    total.value = res.data.length;
  }).catch(err => {
    console.error(err);
  });
};

const handleAdd = () => {
  router.push('/suppliers/add');
};

const handleEdit = (id) => {
  router.push(`/suppliers/edit/${id}`);
};

const handleArchive = (id) => {
  suppliersApi.archive(id).then(() => {
    fetchSuppliers();
    alert('归档成功');
  });
};

const handleDeactivate = (id) => {
  suppliersApi.deactivate(id).then(() => {
    fetchSuppliers();
    alert('停用成功');
  });
};

const handleDelete = (id) => {
  if (confirm('确定删除该供应商吗？')) {
    suppliersApi.delete(id).then(() => {
      fetchSuppliers();
      alert('删除成功');
    });
  }
};

const handlePageChange = (page) => {
  pageNum.value = page;
};

onMounted(() => {
  fetchSuppliers();
});
</script>

<style scoped>
.supplier-list {
  background: #fff;
  padding: 20px;
}

.toolbar {
  margin-bottom: 20px;
}
</style>