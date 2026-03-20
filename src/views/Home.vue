<template>
  <div class="page-shell">
    <div class="page-heading">
      <div>
        <h1>檔案上傳</h1>
        <p>上傳檔案並設定多個標籤，讓後續管理與搜尋更方便。</p>
      </div>

      <el-button plain @click="router.push('/files')">
        前往檔案管理
      </el-button>
    </div>

    <el-row :gutter="20">
      <el-col :xs="24" :xl="16">
        <el-card class="main-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>上傳文件</span>
              <span class="card-header-desc">支援自訂標籤與既有標籤選擇</span>
            </div>
          </template>

          <div class="section-block">
            <div class="section-title">選擇檔案</div>

            <input
              ref="fileInputRef"
              type="file"
              class="hidden-file-input"
              @change="handleFileChange"
            />

            <div class="upload-dropzone" @click="triggerFileSelect">
              <div class="upload-icon">☁️</div>
              <div class="upload-title">拖曳檔案到這裡，或點擊選擇檔案</div>
              <div class="upload-subtitle">支援一般文件、圖片、PDF 等檔案格式</div>
            </div>

            <div v-if="selectedFile" class="file-preview-card">
              <div class="file-preview-header">
                <span>檔案資訊</span>
              </div>

              <div class="file-preview-grid">
                <div class="preview-item">
                  <div class="preview-label">檔名</div>
                  <div class="preview-value file-name-text">{{ selectedFile.name }}</div>
                </div>

                <div class="preview-item">
                  <div class="preview-label">類型</div>
                  <div class="preview-value">{{ selectedFile.type || '未知類型' }}</div>
                </div>

                <div class="preview-item">
                  <div class="preview-label">大小</div>
                  <div class="preview-value">{{ formatFileSize(selectedFile.size) }}</div>
                </div>
              </div>
            </div>
          </div>

          <div class="section-block">
            <div class="section-title">標籤設定</div>

            <el-select
              v-model="selectedTags"
              multiple
              filterable
              allow-create
              default-first-option
              clearable
              placeholder="請輸入標籤後按 Enter，或直接選擇既有標籤"
              style="width: 100%"
            >
              <el-option
                v-for="tag in tagOptions"
                :key="tag"
                :label="tag"
                :value="tag"
              />
            </el-select>

            <div class="helper-text">
              你可以直接輸入新標籤，也可以從既有標籤中選擇。
            </div>
          </div>

          <div class="section-actions">
            <el-button
              type="primary"
              size="large"
              :loading="loading"
              :disabled="!selectedFile"
              @click="uploadFileWithTags"
            >
              {{ loading ? '上傳中...' : '上傳檔案' }}
            </el-button>

            <el-button size="large" @click="resetForm">
              清除內容
            </el-button>
          </div>
        </el-card>
      </el-col>

      <el-col :xs="24" :xl="8">
        <el-card class="side-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>操作說明</span>
            </div>
          </template>

          <div class="tips-list">
            <div class="tip-item">
              <div class="tip-index">1</div>
              <div class="tip-content">
                <div class="tip-title">先選擇檔案</div>
                <div class="tip-text">點擊上傳區即可選取要上傳的文件。</div>
              </div>
            </div>

            <div class="tip-item">
              <div class="tip-index">2</div>
              <div class="tip-content">
                <div class="tip-title">設定標籤</div>
                <div class="tip-text">可建立多個標籤，方便後續分類與查找。</div>
              </div>
            </div>

            <div class="tip-item">
              <div class="tip-index">3</div>
              <div class="tip-content">
                <div class="tip-title">完成上傳</div>
                <div class="tip-text">上傳後可到檔案管理頁面進行搜尋、下載與刪除。</div>
              </div>
            </div>
          </div>
        </el-card>

        <el-card class="side-card success-card" shadow="never">
          <template #header>
            <div class="card-header">
              <span>系統狀態</span>
            </div>
          </template>

          <div class="status-box">
            <div class="status-dot"></div>
            <div class="status-text">
              <div class="status-title">上傳功能正常</div>
              <div class="status-desc">目前系統可正常進行檔案與標籤上傳。</div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <transition name="fade-up">
      <div v-if="message" class="toast-wrap">
        <el-alert
          :title="message"
          :type="messageType"
          show-icon
          :closable="false"
        />
      </div>
    </transition>
  </div>
</template>

<script setup>
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '@/lib/supabase'

const router = useRouter()

const fileInputRef = ref(null)
const selectedFile = ref(null)
const selectedTags = ref([])
const tagOptions = ref([])
const loading = ref(false)
const message = ref('')
const messageType = ref('success')
let messageTimer = null

const normalizedSelectedTags = computed(() => {
  return [...new Set(selectedTags.value.map(tag => tag.trim()).filter(Boolean))]
})

function triggerFileSelect() {
  fileInputRef.value?.click()
}

function handleFileChange(event) {
  const file = event.target.files?.[0]
  if (!file) return
  selectedFile.value = file
}

function formatFileSize(bytes) {
  if (!bytes && bytes !== 0) return '-'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(2)} MB`
  return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`
}

async function fetchTags() {
  const { data, error } = await supabase
    .from('tags')
    .select('name')
    .order('name')

  if (error) {
    console.error('fetchTags error:', error)
    return
  }

  tagOptions.value = data.map(item => item.name)
}

async function getOrCreateTags(tagNames) {
  const tagIds = []

  for (const tagName of tagNames) {
    const { data: existingTag, error: selectError } = await supabase
      .from('tags')
      .select('id, name')
      .eq('name', tagName)
      .maybeSingle()

    if (selectError) throw selectError

    if (existingTag) {
      tagIds.push(existingTag.id)
      continue
    }

    const { data: newTag, error: insertError } = await supabase
      .from('tags')
      .insert([{ name: tagName }])
      .select('id, name')
      .single()

    if (insertError) throw insertError

    tagIds.push(newTag.id)
  }

  return tagIds
}

async function uploadFileWithTags() {
  if (!selectedFile.value) {
    message.value = '請先選擇檔案'
    messageType.value = 'warning'
    return
  }

  loading.value = true
  message.value = ''

  try {
    const file = selectedFile.value
    const tagNames = normalizedSelectedTags.value

    const fileExt = file.name.split('.').pop()?.toLowerCase() || 'file'
    const uniqueFileName = `${Date.now()}_${crypto.randomUUID()}.${fileExt}`
    const filePath = `uploads/${uniqueFileName}`

    const { error: uploadError } = await supabase.storage
      .from('documents')
      .upload(filePath, file)

    if (uploadError) throw uploadError

    const { data: insertedFile, error: fileInsertError } = await supabase
      .from('files')
      .insert([
        {
          file_name: file.name,
          original_file_name: file.name,
          stored_path: filePath,
          bucket_name: 'documents',
          file_size: file.size,
          mime_type: file.type || null,
          uploader_id: null
        }
      ])
      .select()
      .single()

    if (fileInsertError) throw fileInsertError

    if (tagNames.length > 0) {
      const tagIds = await getOrCreateTags(tagNames)

      const fileTagRows = tagIds.map(tagId => ({
        file_id: insertedFile.id,
        tag_id: tagId
      }))

      const { error: fileTagsError } = await supabase
        .from('file_tags')
        .insert(fileTagRows)

      if (fileTagsError) throw fileTagsError
    }

    message.value = '上傳成功，檔案與標籤已完成建立'
    messageType.value = 'success'
    resetForm()
    await fetchTags()
  } catch (error) {
    console.error('uploadFileWithTags error:', error)
    message.value = `上傳失敗：${error.message || '未知錯誤'}`
    messageType.value = 'error'
  } finally {
    loading.value = false
  }
}

function resetForm() {
  selectedFile.value = null
  selectedTags.value = []
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}

watch(message, (val) => {
  if (!val) return
  clearTimeout(messageTimer)
  messageTimer = setTimeout(() => {
    message.value = ''
  }, 2600)
})

onMounted(() => {
  fetchTags()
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
  margin: 8px 0 0;
  font-size: 14px;
  color: #94a3b8;
}

.main-card,
.side-card {
  border: none;
  border-radius: 20px;
  box-shadow: 0 8px 30px rgba(15, 23, 42, 0.05);
}

.side-card {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  font-size: 18px;
  font-weight: 700;
  color: #1f2937;
}

.card-header-desc {
  font-size: 13px;
  font-weight: 400;
  color: #94a3b8;
}

.section-block + .section-block {
  margin-top: 28px;
}

.section-title {
  margin-bottom: 12px;
  font-size: 14px;
  font-weight: 700;
  color: #475569;
}

.hidden-file-input {
  display: none;
}

.upload-dropzone {
  border: 2px dashed #d9e4f5;
  border-radius: 18px;
  padding: 36px 20px;
  text-align: center;
  cursor: pointer;
  background: linear-gradient(180deg, #f8fbff 0%, #f4f8fd 100%);
  transition: all 0.2s ease;
}

.upload-dropzone:hover {
  border-color: #4f8cff;
  background: #f5f9ff;
}

.upload-icon {
  font-size: 42px;
  margin-bottom: 10px;
}

.upload-title {
  font-size: 16px;
  font-weight: 700;
  color: #1f2937;
}

.upload-subtitle {
  margin-top: 8px;
  font-size: 13px;
  color: #94a3b8;
}

.file-preview-card {
  margin-top: 18px;
  border: 1px solid #e8edf5;
  border-radius: 16px;
  background: #fafcff;
  padding: 18px;
}

.file-preview-header {
  font-size: 14px;
  font-weight: 700;
  color: #334155;
  margin-bottom: 14px;
}

.file-preview-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 14px;
}

.preview-item {
  padding: 14px;
  border-radius: 14px;
  background: #ffffff;
  border: 1px solid #eef2f7;
}

.preview-label {
  font-size: 12px;
  color: #94a3b8;
}

.preview-value {
  margin-top: 6px;
  font-size: 14px;
  font-weight: 600;
  color: #1f2937;
}

.file-name-text {
  word-break: break-all;
}

.helper-text {
  margin-top: 10px;
  font-size: 12px;
  color: #94a3b8;
}

.section-actions {
  margin-top: 32px;
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.tips-list {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.tip-item {
  display: flex;
  gap: 12px;
  align-items: flex-start;
}

.tip-index {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: #eff6ff;
  color: #2563eb;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 700;
  flex-shrink: 0;
}

.tip-title {
  font-size: 14px;
  font-weight: 700;
  color: #1f2937;
}

.tip-text {
  margin-top: 4px;
  font-size: 13px;
  color: #64748b;
  line-height: 1.6;
}

.success-card {
  background: linear-gradient(180deg, #ffffff 0%, #f8fffb 100%);
}

.status-box {
  display: flex;
  align-items: flex-start;
  gap: 12px;
}

.status-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: #22c55e;
  margin-top: 4px;
  flex-shrink: 0;
  box-shadow: 0 0 0 6px rgba(34, 197, 94, 0.12);
}

.status-title {
  font-size: 14px;
  font-weight: 700;
  color: #166534;
}

.status-desc {
  margin-top: 4px;
  font-size: 13px;
  color: #64748b;
  line-height: 1.6;
}

.toast-wrap {
  position: fixed;
  right: 28px;
  bottom: 28px;
  width: 340px;
  z-index: 50;
}

.fade-up-enter-active,
.fade-up-leave-active {
  transition: all 0.25s ease;
}

.fade-up-enter-from,
.fade-up-leave-to {
  opacity: 0;
  transform: translateY(12px);
}

@media (max-width: 1200px) {
  .file-preview-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .page-heading {
    flex-direction: column;
    align-items: stretch;
  }

  .toast-wrap {
    right: 12px;
    left: 12px;
    bottom: 12px;
    width: auto;
  }
}
</style>