<template>
  <div class="page-shell">
    <div class="page-heading">
      <div>
        <h1>檔案管理</h1>
        <p>集中檢視所有已上傳文件，並依檔名或標籤快速查找。</p>
      </div>

      <el-button type="primary" plain @click="$router.push('/')">
        返回上傳頁
      </el-button>
    </div>

    <el-row :gutter="20" class="kpi-row">
      <el-col :xs="24" :md="8">
        <el-card class="kpi-card" shadow="never">
          <div class="kpi-label">總檔案數</div>
          <div class="kpi-value">{{ files.length }}</div>
        </el-card>
      </el-col>

      <el-col :xs="24" :md="8">
        <el-card class="kpi-card" shadow="never">
          <div class="kpi-label">總標籤數</div>
          <div class="kpi-value">{{ allTags.length }}</div>
        </el-card>
      </el-col>

      <el-col :xs="24" :md="8">
        <el-card class="kpi-card" shadow="never">
          <div class="kpi-label">今日新增</div>
          <div class="kpi-value">{{ todayCount }}</div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="tool-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>搜尋與篩選</span>
        </div>
      </template>

      <el-row :gutter="16">
        <el-col :xs="24" :lg="8">
          <div class="tool-block">
            <div class="tool-label">檔名搜尋</div>
            <el-input
              v-model="keyword"
              placeholder="請輸入檔名關鍵字"
              clearable
            />
          </div>
        </el-col>

        <el-col :xs="24" :lg="8">
          <div class="tool-block">
            <div class="tool-label">標籤篩選</div>
            <el-select
              v-model="selectedTags"
              multiple
              filterable
              clearable
              placeholder="請選擇標籤"
              style="width: 100%"
            >
              <el-option
                v-for="tag in allTags"
                :key="tag"
                :label="tag"
                :value="tag"
              />
            </el-select>
          </div>
        </el-col>

        <el-col :xs="24" :lg="8">
          <div class="tool-block">
            <div class="tool-label">操作</div>
            <div class="tool-actions">
              <el-button type="primary" plain @click="fetchFiles" :loading="tableLoading">
                重新整理
              </el-button>
              <el-button @click="resetFilters">
                清除條件
              </el-button>
            </div>
          </div>
        </el-col>
      </el-row>

      <div class="result-summary">
        <el-tag type="info" effect="light">符合條件 {{ filteredFiles.length }} 筆</el-tag>
      </div>
    </el-card>

    <el-card class="table-card" shadow="never">
      <template #header>
        <div class="card-header">
          <span>檔案清單</span>
        </div>
      </template>

      <el-empty
        v-if="!tableLoading && filteredFiles.length === 0"
        description="目前沒有符合條件的檔案"
      />

      <el-table
        v-else
        :data="filteredFiles"
        v-loading="tableLoading"
        class="file-table"
        stripe
      >
        <el-table-column prop="file_name" label="檔案名稱" min-width="280">
          <template #default="{ row }">
            <div class="file-cell">
              <div class="file-icon">📄</div>
              <div class="file-info">
                <div class="file-name">{{ row.file_name }}</div>
                <div class="file-meta">
                  {{ row.mime_type || '未知類型' }}
                </div>
              </div>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="標籤" min-width="220">
          <template #default="{ row }">
            <div v-if="row.tags.length > 0" class="tag-list">
              <el-tag
                v-for="tag in row.tags"
                :key="tag"
                type="success"
                effect="light"
                round
              >
                {{ tag }}
              </el-tag>
            </div>
            <span v-else class="empty-text">無標籤</span>
          </template>
        </el-table-column>

        <el-table-column label="檔案大小" width="130">
          <template #default="{ row }">
            {{ formatFileSize(row.file_size) }}
          </template>
        </el-table-column>

        <el-table-column label="上傳日期" width="180">
          <template #default="{ row }">
            {{ formatDateTime(row.created_at) }}
          </template>
        </el-table-column>

        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button
                type="primary"
                link
                @click="downloadFile(row)"
                :loading="downloadingId === row.id"
              >
                下載
              </el-button>

              <el-button
                type="danger"
                link
                @click="handleDeleteFile(row)"
                :loading="deletingId === row.id"
              >
                刪除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, getCurrentInstance } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { supabase } from '@/lib/supabase'

const instance = getCurrentInstance()

const tableLoading = ref(false)
const downloadingId = ref('')
const deletingId = ref('')
const files = ref([])
const allTags = ref([])

const keyword = ref('')
const selectedTags = ref([])

const todayCount = computed(() => {
  const today = new Date().toDateString()
  return files.value.filter(f => new Date(f.created_at).toDateString() === today).length
})

const filteredFiles = computed(() => {
  return files.value.filter(file => {
    const matchKeyword =
      !keyword.value ||
      file.file_name.toLowerCase().includes(keyword.value.trim().toLowerCase())

    const matchTags =
      selectedTags.value.length === 0 ||
      selectedTags.value.every(tag => file.tags.includes(tag))

    return matchKeyword && matchTags
  })
})

function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return '-'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(2)} MB`
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`
}

function formatDateTime(dateString) {
  if (!dateString) return '-'
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return '-'

  return new Intl.DateTimeFormat('zh-TW', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(date)
}

function resetFilters() {
  keyword.value = ''
  selectedTags.value = []
}

async function fetchAllTags() {
  const { data, error } = await supabase
    .from('tags')
    .select('name')
    .order('name')

  if (error) {
    console.error('fetchAllTags error:', error)
    ElMessage.error('讀取標籤失敗')
    return
  }

  allTags.value = data.map(item => item.name)
}

async function fetchFiles() {
  tableLoading.value = true

  try {
    const { data, error } = await supabase
      .from('files')
      .select(`
        id,
        file_name,
        original_file_name,
        stored_path,
        bucket_name,
        file_size,
        mime_type,
        created_at,
        file_tags (
          tag_id,
          tags (
            id,
            name
          )
        )
      `)
      .order('created_at', { ascending: false })

    if (error) throw error

    files.value = (data || []).map(file => {
      const tags = (file.file_tags || [])
        .map(item => item.tags?.name)
        .filter(Boolean)

      return {
        ...file,
        tags
      }
    })
  } catch (error) {
    console.error('fetchFiles error:', error)
    ElMessage.error(`讀取檔案失敗：${error.message || '未知錯誤'}`)
  } finally {
    tableLoading.value = false
  }
}

async function downloadFile(file) {
  downloadingId.value = file.id

  try {
    const { data, error } = await supabase.storage
      .from(file.bucket_name)
      .createSignedUrl(file.stored_path, 60)

    if (error) throw error

    if (!data?.signedUrl) {
      throw new Error('無法取得下載連結')
    }

    window.open(data.signedUrl, '_blank')
  } catch (error) {
    console.error('downloadFile error:', error)
    ElMessage.error(`下載失敗：${error.message || '未知錯誤'}`)
  } finally {
    downloadingId.value = ''
  }
}

async function handleDeleteFile(file) {
  try {
    await ElMessageBox.confirm(
      `確定要刪除「${file.file_name}」嗎？這個動作無法復原。`,
      '刪除確認',
      {
        confirmButtonText: '確定刪除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    deletingId.value = file.id

    const { error: storageError } = await supabase.storage
      .from(file.bucket_name)
      .remove([file.stored_path])

    if (storageError) throw storageError

    const { error: fileDeleteError } = await supabase
      .from('files')
      .delete()
      .eq('id', file.id)

    if (fileDeleteError) throw fileDeleteError

    ElMessage.success('檔案刪除成功')
    await Promise.all([fetchFiles(), fetchAllTags()])
  } catch (error) {
    if (error === 'cancel') return

    console.error('handleDeleteFile error:', error)
    ElMessage.error(`刪除失敗：${error.message || '未知錯誤'}`)
  } finally {
    deletingId.value = ''
  }
}

onMounted(async () => {
  await Promise.all([fetchFiles(), fetchAllTags()])
})
</script>

<style scoped>
.page-shell {
  min-height: 100%;
}

.page-heading {
  margin-bottom: 20px;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
}

.page-heading h1 {
  margin: 0;
  font-size: 28px;
  font-weight: 700;
  color: #1f2937;
}

.page-heading p {
  margin-top: 8px;
  font-size: 14px;
  color: #94a3b8;
}

.kpi-row {
  margin-bottom: 20px;
}

.kpi-card,
.tool-card,
.table-card {
  border: none;
  border-radius: 20px;
  box-shadow: 0 8px 30px rgba(15, 23, 42, 0.05);
}

.kpi-card {
  background: linear-gradient(180deg, #ffffff 0%, #fbfdff 100%);
}

.kpi-label {
  font-size: 13px;
  color: #94a3b8;
}

.kpi-value {
  margin-top: 10px;
  font-size: 38px;
  font-weight: 700;
  color: #1f2937;
  line-height: 1;
}

.tool-card {
  margin-bottom: 20px;
}

.card-header {
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
}

.tool-block {
  margin-bottom: 8px;
}

.tool-label {
  margin-bottom: 10px;
  font-size: 13px;
  font-weight: 700;
  color: #475569;
}

.tool-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.result-summary {
  margin-top: 14px;
  display: flex;
  justify-content: flex-end;
}

.file-table {
  width: 100%;
}

.file-cell {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.file-icon {
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: #eff6ff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  flex-shrink: 0;
}

.file-info {
  min-width: 0;
}

.file-name {
  font-size: 14px;
  font-weight: 700;
  color: #1f2937;
  word-break: break-all;
}

.file-meta {
  margin-top: 4px;
  font-size: 12px;
  color: #94a3b8;
}

.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.empty-text {
  font-size: 13px;
  color: #94a3b8;
}

.action-buttons {
  display: flex;
  align-items: center;
  gap: 8px;
}

@media (max-width: 768px) {
  .page-heading {
    flex-direction: column;
    align-items: stretch;
  }

  .kpi-value {
    font-size: 30px;
  }
}
</style>