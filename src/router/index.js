import { createRouter, createWebHistory } from 'vue-router'
import Home from '@/views/Home.vue'
import FileList from '@/views/FileList.vue'

const routes = [
  {
    path: '/',
    name: 'home',
    component: Home
  },
  {
    path: '/files',
    name: 'files',
    component: FileList
  }
]

export const router = createRouter({
  history: createWebHistory(),
  routes
})