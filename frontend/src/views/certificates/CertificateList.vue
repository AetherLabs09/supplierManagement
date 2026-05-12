<template>
  <div class="certificate-list">
    <div class="toolbar">
      <el-button type="primary" @click="showAddDialog = true">
        <el-icon><Plus /></el-icon>
        上传证件
      </el-button>
      <el-button type="warning" @click="showExpiring = true">
        <el-icon><Clock /></el-icon>
        到期预警
      </el-button>
    </div>
    <el-table :data="certificates" border>
      <el-table-column prop="supplier_name" label="供应商名称" />
      <el-table-column prop="name" label="证件名称" />
      <el-table-column prop="valid_from" label="有效期起" />
      <el-table-column prop="valid_to" label="有效期至" />
      <el-table-column prop="status" label="状态">
        <template #default="scope">
          <el-tag :type="scope.row.status === 'valid' ? 'success' : 'danger'">
            {{ scope.row.status === 'valid' ? '有效' : '过期' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="created_at" label="上传时间" />
      <el-table-column label="操作">
        <template #default="scope">
          <el-button size="small" @click="handleEdit(scope.row)">编辑</el-button>
          <el-button size="small" type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog title="上传证件" :visible="showAddDialog" @close="handleCloseDialog">
      <el-form :model="form" label-width="100px">
        <el-form-item label="供应商" prop="supplier_id">
          <el-select v-model="form.supplier_id">
            <el-option v-for="s in supplierOptions" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="证件名称" prop="name">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="文件" prop="file">
          <el-upload :action="uploadUrl" :on-success="handleUploadSuccess" :before-upload="beforeUpload">
            <el-button size="small" type="primary">点击上传</el-button>
          </el-upload>
        </el-form-item>
        <el-form-item label="有效期起" prop="valid_from">
          <el-date-picker v-model="form.valid_from" type="date" />
        </el-form-item>
        <el-form-item label="有效期至" prop="valid_to">
          <el-date-picker v-model="form.valid_to" type="date" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog title="即将到期证件" :visible="showExpiring">
      <el-table :data="expiringCertificates" border>
        <el-table-column prop="supplier_name" label="供应商名称" />
        <el-table-column prop="name" label="证件名称" />
        <el-table-column prop="valid_to" label="有效期至" />
      </el-table>
      <template #footer>
        <el-button @click="showExpiring = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { Plus, Clock } from '@element-plus/icons-vue';
import { certificates as certificatesApi, suppliers as supplierApi } from '@/api';

const certificates = ref([]);
const supplierOptions = ref([]);
const showAddDialog = ref(false);
const showExpiring = ref(false);
const expiringCertificates = ref([]);
const form = ref({
  id: null,
  supplier_id: '',
  name: '',
  file_path: '',
  valid_from: '',
  valid_to: ''
});
const uploadUrl = '/api/certificates';

const fetchCertificates = () => {
  certificatesApi.list().then(res => {
    certificates.value = res.data;
  });
};

const fetchSuppliers = () => {
  supplierApi.list().then(res => {
    supplierOptions.value = res.data;
  });
};

const fetchExpiring = () => {
  certificatesApi.expiring({ days: 30 }).then(res => {
    expiringCertificates.value = res.data;
  });
};

const handleEdit = (data) => {
  form.value = { ...data };
  showAddDialog.value = true;
};

const handleDelete = (id) => {
  if (confirm('确定删除该证件吗？')) {
    certificatesApi.delete(id).then(() => {
      fetchCertificates();
      alert('删除成功');
    });
  }
};

const handleCloseDialog = () => {
  form.value = { id: null, supplier_id: '', name: '', file_path: '', valid_from: '', valid_to: '' };
};

const beforeUpload = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('supplier_id', form.value.supplier_id);
  formData.append('name', form.value.name);
  formData.append('valid_from', form.value.valid_from);
  formData.append('valid_to', form.value.valid_to);
  
  certificatesApi.create(formData).then(() => {
    showAddDialog.value = false;
    handleCloseDialog();
    fetchCertificates();
    alert('上传成功');
  });
  
  return false;
};

const handleUploadSuccess = () => {
};

const handleSave = () => {
  if (form.value.id) {
    certificatesApi.update(form.value.id, {
      name: form.value.name,
      valid_from: form.value.valid_from,
      valid_to: form.value.valid_to
    }).then(() => {
      showAddDialog.value = false;
      handleCloseDialog();
      fetchCertificates();
      alert('更新成功');
    });
  }
};

onMounted(() => {
  fetchCertificates();
  fetchSuppliers();
});
</script>

<style scoped>
.certificate-list {
  background: #fff;
  padding: 20px;
}

.toolbar {
  margin-bottom: 20px;
}
</style>