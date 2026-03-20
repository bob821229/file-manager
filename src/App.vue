<template>
    <div class="layout">
        <aside class="sidebar">
            <div class="brand">
                <div class="brand-logo">📁</div>
                <div class="brand-text">
                    <div class="brand-title">FileSys</div>
                    <div class="brand-subtitle">檔案管理平台</div>
                </div>
            </div>

            <el-menu
                :default-active="activeMenu"
                class="sidebar-menu"
                @select="handleSelect"
            >
                <el-menu-item index="/upload">
                    <span>檔案上傳</span>
                </el-menu-item>

                <el-menu-item index="/files">
                    <span>檔案管理</span>
                </el-menu-item>
            </el-menu>
        </aside>

        <section class="main">
            <header class="topbar">
                <div>
                    <div class="page-system-title">檔案管理系統</div>
                    <div class="page-system-subtitle">
                        內部文件上傳、標籤與查詢平台
                    </div>
                </div>

                <div class="user-box">
                    <div class="user-avatar">A</div>
                    <div class="user-info">
                        <div class="user-name">Admin</div>
                        <div class="user-role">System User</div>
                    </div>
                </div>
            </header>

            <main class="content">
                <router-view />
            </main>
        </section>
    </div>
</template>

<script setup>
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";

const route = useRoute();
const router = useRouter();

const activeMenu = computed(() => route.path);

function handleSelect(index) {
    router.push(index);
}
</script>

<style scoped>
.layout {
    display: flex;
    min-height: 100vh;
    background: #f3f6fb;
}

.sidebar {
    width: 240px;
    background: #ffffff;
    border-right: 1px solid #e8edf5;
    display: flex;
    flex-direction: column;
    flex-shrink: 0;
}

.brand {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 22px 20px;
    border-bottom: 1px solid #eef2f7;
}

.brand-logo {
    width: 42px;
    height: 42px;
    border-radius: 12px;
    background: linear-gradient(135deg, #4f8cff 0%, #2b6ef3 100%);
    color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 20px;
}

.brand-title {
    font-size: 18px;
    font-weight: 700;
    color: #1f2a37;
    line-height: 1.2;
}

.brand-subtitle {
    margin-top: 2px;
    font-size: 12px;
    color: #94a3b8;
}

.sidebar-menu {
    border-right: none;
    padding: 12px 8px;
}

.main {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
}

.topbar {
    height: 76px;
    background: rgba(255, 255, 255, 0.88);
    backdrop-filter: blur(8px);
    border-bottom: 1px solid #e8edf5;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 28px;
}

.page-system-title {
    font-size: 20px;
    font-weight: 700;
    color: #1f2937;
}

.page-system-subtitle {
    margin-top: 4px;
    font-size: 13px;
    color: #94a3b8;
}

.user-box {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 8px 10px;
    border-radius: 14px;
    background: #ffffff;
    border: 1px solid #edf2f7;
}

.user-avatar {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background: linear-gradient(135deg, #4f8cff 0%, #2b6ef3 100%);
    color: #ffffff;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
}

.user-name {
    font-size: 14px;
    font-weight: 600;
    color: #1f2937;
}

.user-role {
    font-size: 12px;
    color: #94a3b8;
}

.content {
    flex: 1;
    overflow: auto;
    padding: 28px;
}

@media (max-width: 900px) {
    .sidebar {
        width: 200px;
    }

    .topbar {
        padding: 0 16px;
    }

    .content {
        padding: 16px;
    }
}

@media (max-width: 768px) {
    .layout {
        flex-direction: column;
    }

    .sidebar {
        width: 100%;
        border-right: none;
        border-bottom: 1px solid #e8edf5;
    }

    .topbar {
        height: auto;
        padding: 14px 16px;
        gap: 12px;
        align-items: flex-start;
        flex-direction: column;
    }
}
</style>
