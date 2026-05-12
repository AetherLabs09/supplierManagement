<template>
  <div class="approval-list">
    <div class="toolbar">
      <el-select v-model="statusFilter" placeholder="审核状态" style="margin-left: 20px">
        <el-option label="全部" value="all" />
        <el-option label="待审核" value="pending" />
        <el-option label="已通过" value="approved" />
        <el-option label="已驳回" value="rejected" />
      </el-select>
    </div>
    <el-table :data="approvals" border>
      <el-table-column prop="supplier_name" label="供应商名称" />
      <el-table-column prop="contact_name" label="联系人" />
      <el-table-column prop="phone" label="联系电话" />
      <el-table-column prop="status" label="审核状态">
        <template #default="scope">
          <el-tag :type="getStatusType(scope.row.status)">
            {{ getStatusLabel(scope.row.status) }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="reject_reason" label="驳回原因" />
      <el-table-column prop="reviewer" label="审核人" />
      <el-table-column prop="reviewed_at" label="审核时间" />
      <el-table-column prop="created_at" label="申请时间" />
      <el-table-column label="操作">
        <template #default="scope">
          <el-button size="small" type="success" @click="handleApprove(scope.row.id)" v-if="scope.row.status === 'pending'">通过</el-button>
          <el-button size="small" type="danger" @click="showRejectDialog(scope.row)" v-if="scope.row.status === 'pending'">驳回</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog title="驳回申请" :visible="showDialog" @close="showDialog = false">
      <el-form :model="rejectForm" label-width="100px">
        <el-form-item label="驳回原因">
          <el-input type="textarea" v-model="rejectForm.reason" />
        </el-form-item>
        <el-form-item label="审核人">
          <el-input v-model="rejectForm.reviewer" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showDialog = false">取消</el-button>
        <el-button type="danger" @click="handleReject">确认驳回</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { approvals as approvalsApi } from '@/api';

const approvals = ref([]);
const statusFilter = ref('all');
const showDialog = ref(false);
const rejectForm = ref({
  reason: '',
  reviewer: ''
});
const currentId = ref(null);

const getStatusType = (status) => {
  const types = { pending: 'warning', approved: 'success', rejected: 'danger' };
  return types[status] || 'default';
};

const getStatusLabel = (status) => {
  const labels = { pending: '待审核', approved: '已通过', rejected: '已驳回' };
  return labels[status] || status;
};

const fetchApprovals = () => {
  approvalsApi.list({ status: statusFilter.value }).then(res => {
    approvals.value = res.data;
  });
};

const handleApprove = (id) => {
  const reviewer = prompt('请输入审核人姓名');
  if (reviewer) {
    approvalsApi.approve(id, { reviewer }).then(() => {
      fetchApprovals();
      alert('审核通过');
    });
  }
};

const showRejectDialog = (row) => {
  currentId.value = row.id;
  rejectForm.value = { reason: '', reviewer: '' };
  showDialog.value = true;
};

const handleReject = () => {
  if (!rejectForm.value.reason || !rejectForm.value.reviewer) {
    alert('请填写完整信息');
    return;
  }
  approvalsApi.reject(currentId.value, {
    reviewer: rejectForm.value.reviewer,
    reject_reason: rejectForm.value.reason
  }).then(() => {
    showDialog.value = false;
    fetchApprovals();
    alert('已驳回');
  });
};

onMounted(() => {
  fetchApprovals();
});
</script>

<style scoped>
.approval-list {
  background: #fff;
  padding: 20px;
}

.toolbar {
  margin-bottom: 20px;
}
</style>