<template>
  <div class="supplier-form">
    <el-form :model="form" label-width="120px">
      <el-form-item label="供应商名称" prop="name">
        <el-input v-model="form.name" />
      </el-form-item>
      <el-form-item label="联系人" prop="contact_name">
        <el-input v-model="form.contact_name" />
      </el-form-item>
      <el-form-item label="联系电话" prop="phone">
        <el-input v-model="form.phone" />
      </el-form-item>
      <el-form-item label="邮箱" prop="email">
        <el-input v-model="form.email" />
      </el-form-item>
      <el-form-item label="经营地址" prop="address">
        <el-input v-model="form.address" />
      </el-form-item>
      <el-form-item label="法人" prop="legal_person">
        <el-input v-model="form.legal_person" />
      </el-form-item>
      <el-form-item label="成立时间" prop="established_date">
        <el-date-picker v-model="form.established_date" type="date" />
      </el-form-item>
      <el-form-item label="主营品类" prop="main_categories">
        <el-input v-model="form.main_categories" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleSubmit">保存</el-button>
        <el-button @click="handleCancel">取消</el-button>
      </el-form-item>
    </el-form>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { suppliers } from '@/api';

const route = useRoute();
const router = useRouter();

const form = ref({
  name: '',
  contact_name: '',
  phone: '',
  email: '',
  address: '',
  legal_person: '',
  established_date: '',
  main_categories: ''
});

const isEdit = ref(false);

const handleSubmit = () => {
  if (isEdit.value) {
    suppliers.update(route.params.id, form.value).then(() => {
      alert('更新成功');
      router.push('/suppliers');
    });
  } else {
    suppliers.create(form.value).then(() => {
      alert('创建成功');
      router.push('/suppliers');
    });
  }
};

const handleCancel = () => {
  router.push('/suppliers');
};

onMounted(() => {
  if (route.params.id) {
    isEdit.value = true;
    suppliers.get(route.params.id).then(res => {
      form.value = res.data;
    });
  }
});
</script>

<style scoped>
.supplier-form {
  background: #fff;
  padding: 20px;
}
</style>