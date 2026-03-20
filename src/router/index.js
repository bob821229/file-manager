import { createRouter, createWebHashHistory } from 'vue-router'
import Home from '@/views/Home.vue'
import FileList from '@/views/FileList.vue'

const routes = [
  {
    path: '/',
    redirect: '/upload'
  },
  {
    path: '/upload',
    name: 'upload',
    component: Home
  },
  {
    path: '/files',
    name: 'files',
    component: FileList
  }
]

export const router = createRouter({
  history: createWebHashHistory(),
  routes
})