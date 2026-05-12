<template>
  <div class="performance-list">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="考核记录" name="records">
        <div class="toolbar">
          <el-button type="primary" @click="showAddDialog = true">
            <el-icon><Plus /></el-icon>
            新增考核
          </el-button>
        </div>
        <el-table :data="performances" border>
          <el-table-column prop="supplier_name" label="供应商名称" />
          <el-table-column prop="indicator_name" label="考核指标" />
          <el-table-column prop="score" label="分数" />
          <el-table-column prop="evaluation_date" label="考核日期" />
          <el-table-column prop="created_at" label="创建时间" />
          <el-table-column label="操作">
            <template #default="scope">
              <el-button size="small" @click="handleEdit(scope.row)">编辑</el-button>
              <el-button size="small" type="danger" @click="handleDelete(scope.row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      <el-tab-pane label="考核指标" name="indicators">
        <div class="toolbar">
          <el-button type="primary" @click="showIndicatorDialog = true">
            <el-icon><Plus /></el-icon>
            新增指标
          </el-button>
        </div>
        <el-table :data="indicators" border>
          <el-table-column prop="name" label="指标名称" />
          <el-table-column prop="weight" label="权重" />
          <el-table-column prop="created_at" label="创建时间" />
          <el-table-column label="操作">
            <template #default="scope">
              <el-button size="small" @click="handleEditIndicator(scope.row)">编辑</el-button>
              <el-button size="small" type="danger" @click="handleDeleteIndicator(scope.row.id)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>

    <el-dialog title="新增考核" :visible="showAddDialog" @close="handleCloseDialog">
      <el-form :model="form" label-width="100px">
        <el-form-item label="供应商" prop="supplier_id">
          <el-select v-model="form.supplier_id">
            <el-option v-for="s in supplierOptions" :key="s.id" :label="s.name" :value="s.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="考核指标" prop="indicator_id">
          <el-select v-model="form.indicator_id">
            <el-option v-for="i in indicators" :key="i.id" :label="i.name" :value="i.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="分数" prop="score">
          <el-input type="number" v-model="form.score" />
        </el-form-item>
        <el-form-item label="考核日期" prop="evaluation_date">
          <el-date-picker v-model="form.evaluation_date" type="date" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showAddDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSave">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog title="考核指标" :visible="showIndicatorDialog" @close="handleCloseIndicatorDialog">
      <el-form :model="indicatorForm" label-width="100px">
        <el-form-item label="指标名称" prop="name">
          <el-input v-model="indicatorForm.name" />
        </el-form-item>
        <el-form-item label="权重" prop="weight">
          <el-input type="number" v-model="indicatorForm.weight" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showIndicatorDialog = false">取消</el-button>
        <el-button type="primary" @click="handleSaveIndicator">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { Plus } from '@element-plus/icons-vue';
import { performances as performancesApi, suppliers as supplierApi } from '@/api';

const activeTab = ref('records');
const performances = ref([]);
const indicators = ref([]);
const supplierOptions = ref([]);
const showAddDialog = ref(false);
const showIndicatorDialog = ref(false);
const form = ref({
  id: null,
  supplier_id: '',
  indicator_id: '',
  score: '',
  evaluation_date: ''
});
const indicatorForm = ref({
  id: null,
  name: '',
  weight: 1
});

const fetchPerformances = () => {
  performancesApi.list().then(res => {
    performances.value = res.data;
  });
};

const fetchIndicators = () => {
  performancesApi.indicators.list().then(res => {
    indicators.value = res.data;
  });
};

const fetchSuppliers = () => {
  supplierApi.list().then(res => {
    supplierOptions.value = res.data;
  });
};

const handleEdit = (data) => {
  form.value = { ...data };
  showAddDialog.value = true;
};

const handleDelete = (id) => {
  if (confirm('确定删除该考核记录吗？')) {
    performancesApi.delete(id).then(() => {
      fetchPerformances();
      alert('删除成功');
    });
  }
};

const handleCloseDialog = () => {
  form.value = { id: null, supplier_id: '', indicator_id: '', score: '', evaluation_date: '' };
};

const handleSave = () => {
  if (!form.value.supplier_id || !form.value.indicator_id || !form.value.score) {
    alert('请填写完整信息');
    return;
  }
  if (form.value.id) {
    performancesApi.update(form.value.id, { score: form.value.score }).then(() => {
      showAddDialog.value = false;
      handleCloseDialog();
      fetchPerformances();
      alert('更新成功');
    });
  } else {
    performancesApi.create(form.value).then(() => {
      showAddDialog.value = false;
      handleCloseDialog();
      fetchPerformances();
      alert('创建成功');
    });
  }
};

const handleEditIndicator = (data) => {
  indicatorForm.value = { ...data };
  showIndicatorDialog.value = true;
};

const handleDeleteIndicator = (id) => {
  if (confirm('确定删除该考核指标吗？')) {
    performancesApi.indicators.delete(id).then(() => {
      fetchIndicators();
      alert('删除成功');
    });
  }
};

const handleCloseIndicatorDialog = () => {
  indicatorForm.value = { id: null, name: '', weight: 1 };
};

const handleSaveIndicator = () => {
  if (!indicatorForm.value.name) {
    alert('请填写指标名称');
    return;
  }
  if (indicatorForm.value.id) {
    performancesApi.indicators.update(indicatorForm.value.id, indicatorForm.value).then(() => {
      showIndicatorDialog.value = false;
      handleCloseIndicatorDialog();
      fetchIndicators();
      alert('更新成功');
    });
  } else {
    performancesApi.indicators.create(indicatorForm.value).then(() => {
      showIndicatorDialog.value = false;
      handleCloseIndicatorDialog();
      fetchIndicators();
      alert('创建成功');
    });
  }
};

onMounted(() => {
  fetchPerformances();
  fetchIndicators();
  fetchSuppliers();
});
</script>

<style scoped>
.performance-list {
  background: #fff;
  padding: 20px;
}

.toolbar {
  margin-bottom: 20px;
}
</style>