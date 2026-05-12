import { createRouter, createWebHistory } from 'vue-router';
import Layout from '../layout/Layout.vue';
import SupplierList from '../views/suppliers/SupplierList.vue';
import SupplierForm from '../views/suppliers/SupplierForm.vue';
import CategoryList from '../views/categories/CategoryList.vue';
import ApprovalList from '../views/approvals/ApprovalList.vue';
import CertificateList from '../views/certificates/CertificateList.vue';
import RatingList from '../views/ratings/RatingList.vue';
import PerformanceList from '../views/performances/PerformanceList.vue';

const routes = [
  {
    path: '/',
    component: Layout,
    children: [
      { path: '', redirect: '/suppliers' },
      { path: 'suppliers', component: SupplierList },
      { path: 'suppliers/add', component: SupplierForm },
      { path: 'suppliers/edit/:id', component: SupplierForm },
      { path: 'categories', component: CategoryList },
      { path: 'approvals', component: ApprovalList },
      { path: 'certificates', component: CertificateList },
      { path: 'ratings', component: RatingList },
      { path: 'performances', component: PerformanceList }
    ]
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

export default router;