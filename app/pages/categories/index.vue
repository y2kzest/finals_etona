<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <v-card>
          <v-card-title>Categories</v-card-title>

          <v-card-text>
            <v-btn color="primary" class="mb-4" @click="openAddDialog">
              <v-icon start>mdi-plus</v-icon>
              Add Category
            </v-btn>

            <v-data-table
              :headers="headers"
              :items="categories"
              item-key="id"
              :key="categories.length"
              :loading="loading"
              class="elevation-1"
            >
              <template #item.actions="{ item }">
                <v-btn icon size="small" @click="editCategory(item)">
                  <v-icon>mdi-pencil</v-icon>
                </v-btn>

                <v-btn
                  icon
                  size="small"
                  color="error"
                  @click="deleteCategory(item)"
                >
                  <v-icon>mdi-delete</v-icon>
                </v-btn>
              </template>
            </v-data-table>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Add / Edit Dialog -->
    <v-dialog v-model="dialog" max-width="500px">
      <v-card>
        <v-card-title>
          {{ editing ? 'Edit Category' : 'Add Category' }}
        </v-card-title>

        <v-card-text>
          <v-text-field
            v-model="form.name"
            label="Name"
            required
          />
          <v-text-field
            v-model="form.short_code"
            label="Short Code"
            required
          />
        </v-card-text>

        <v-card-actions>
          <v-spacer />
          <v-btn variant="text" @click="closeDialog">Cancel</v-btn>
          <v-btn
            color="primary"
            :loading="saving"
            @click="saveCategory"
          >
            {{ editing ? 'Update' : 'Add' }}
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <!-- Snackbar -->
    <v-snackbar v-model="snackbar" :color="snackbarColor" timeout="3000">
      {{ snackbarText }}
    </v-snackbar>
  </v-container>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'

interface Category {
  id: number
  name: string
  short_code: string
}

/* -------------------- HEADERS -------------------- */
const headers = [
  { title: 'Name', value: 'name' },
  { title: 'Short Code', value: 'short_code' },
  { title: 'Actions', value: 'actions', sortable: false },
]

/* -------------------- STATE -------------------- */
const categories = ref<Category[]>([])
const loading = ref(false)
const saving = ref(false)
const dialog = ref(false)
const editing = ref(false)
const currentId = ref<number | null>(null)

const form = ref({
  name: '',
  short_code: '',
})

/* -------------------- SNACKBAR -------------------- */
const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref<'success' | 'error' | 'warning'>('success')

/* -------------------- LOAD CATEGORIES -------------------- */
const loadCategories = async () => {
  loading.value = true
  try {
    const res = await fetch('http://localhost:1337/api/categories')
    if (!res.ok) throw new Error(res.statusText)
    const json = await res.json()

    // Safe mapping with fallback
    categories.value = (json.data || []).map((c: any) => ({
      id: c.id,
      name: c.attributes?.name ?? 'No Name',
      short_code: c.attributes?.short_code ?? 'N/A',
    }))

    console.log('Categories loaded:', categories.value)
  } catch (err) {
    console.error('Failed to load categories:', err)
    // Mock data for demo
    categories.value = [
      { id: 1, name: 'Fiction', short_code: 'FIC' },
      { id: 2, name: 'Non-Fiction', short_code: 'NF' },
    ]
    snackbarText.value = 'Loaded mock categories (API failed)'
    snackbarColor.value = 'warning'
    snackbar.value = true
  } finally {
    loading.value = false
  }
}

/* -------------------- ADD / EDIT -------------------- */
const saveCategory = async () => {
  if (!form.value.name || !form.value.short_code) {
    snackbarText.value = 'Please fill all fields'
    snackbarColor.value = 'warning'
    snackbar.value = true
    return
  }

  saving.value = true
  try {
    const payload = {
      name: form.value.name,
      short_code: form.value.short_code,
    }

    const url = currentId.value
      ? `http://localhost:1337/api/categories/${currentId.value}`
      : 'http://localhost:1337/api/categories'

    const method = currentId.value ? 'PUT' : 'POST'

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: payload }),
    })

    if (!res.ok) throw new Error(res.statusText)

    const result = await res.json()
    const saved = { id: result.data.id, ...payload }

    if (currentId.value) {
      const idx = categories.value.findIndex(c => c.id === currentId.value)
      if (idx !== -1) categories.value[idx] = saved
    } else {
      categories.value.push(saved)
    }

    snackbarText.value = editing.value ? 'Category updated!' : 'Category added!'
    snackbarColor.value = 'success'
    snackbar.value = true

    closeDialog()
  } catch (err) {
    console.error(err)
    snackbarText.value = 'Failed to save category'
    snackbarColor.value = 'error'
    snackbar.value = true
  } finally {
    saving.value = false
  }
}

/* -------------------- EDIT -------------------- */
const editCategory = (item: Category) => {
  editing.value = true
  currentId.value = item.id
  form.value = {
    name: item.name,
    short_code: item.short_code,
  }
  dialog.value = true
}

/* -------------------- DELETE -------------------- */
const deleteCategory = async (item: Category) => {
  if (!confirm('Are you sure you want to delete this category?')) return

  try {
    const res = await fetch(`http://localhost:1337/api/categories/${item.id}`, {
      method: 'DELETE',
      headers: {
        // Uncomment and set token if auth is required:
        // Authorization: `Bearer ${yourToken}`,
      },
    })

    if (!res.ok) throw new Error(`Failed to delete. Status: ${res.status}`)

    // Remove from local array
    categories.value = categories.value.filter(c => c.id !== item.id)

    snackbarText.value = 'Category deleted successfully!'
    snackbarColor.value = 'success'
    snackbar.value = true
  } catch (err: any) {
    console.error('Delete failed:', err)
    snackbarText.value = `Failed to delete category: ${err.message}`
    snackbarColor.value = 'error'
    snackbar.value = true
  }
}

/* -------------------- DIALOG HELPERS -------------------- */
const openAddDialog = () => {
  editing.value = false
  currentId.value = null
  form.value = { name: '', short_code: '' }
  dialog.value = true
}

const closeDialog = () => {
  dialog.value = false
  editing.value = false
  currentId.value = null
  form.value = { name: '', short_code: '' }
}

/* -------------------- INIT -------------------- */
onMounted(loadCategories)
</script>
