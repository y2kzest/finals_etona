<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <v-card>
          <v-card-title>Transactions</v-card-title>
          <v-card-text>
            <v-btn color="primary" @click="openAddDialog" class="mb-4">
              <v-icon left>mdi-plus</v-icon>
              Add Transaction
            </v-btn>

            <v-data-table
              :headers="headers"
              :items="transactions"
              item-key="id"
              class="elevation-1"
              :loading="loading"
            >
              <template #item.load_date="{ item }">
                {{ formatDate(item.load_date) }}
              </template>
              <template #item.is_returned="{ item }">
                <v-icon v-if="item.is_returned" color="success">mdi-check</v-icon>
                <v-icon v-else color="error">mdi-close</v-icon>
              </template>
              <template #item.actions="{ item }">
                <v-btn icon small @click="editTransaction(item)">
                  <v-icon>mdi-pencil</v-icon>
                </v-btn>
                <v-btn icon small color="error" @click="deleteTransaction(item)">
                  <v-icon>mdi-delete</v-icon>
                </v-btn>
              </template>
            </v-data-table>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>

    <!-- Dialog for Add/Edit -->
    <v-dialog v-model="dialog" max-width="500px">
      <v-card>
        <v-card-title>{{ editing ? 'Edit Transaction' : 'Add Transaction' }}</v-card-title>
        <v-card-text>
          <v-container>
            <v-text-field v-model="form.borrower_name" label="Borrower Name" />
            <v-text-field v-model="form.load_date" label="Load Date" type="date" />
            <v-checkbox v-model="form.is_returned" label="Is Returned" />
          </v-container>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn text @click="closeDialog">Cancel</v-btn>
          <v-btn color="primary" @click="saveTransaction" :loading="saving">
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

interface Transaction {
  id: number
  borrower_name: string
  load_date: string
  is_returned: boolean
}

// Table headers
const headers = [
  { title: 'Borrower Name', value: 'borrower_name' },
  { title: 'Load Date', value: 'load_date' },
  { title: 'Is Returned', value: 'is_returned' },
  { title: 'Actions', value: 'actions', sortable: false },
]

// Reactive state
const transactions = ref<Transaction[]>([])
const loading = ref(false)
const saving = ref(false)
const editing = ref(false)
const dialog = ref(false)
const currentId = ref<number | null>(null)
const form = ref<Omit<Transaction, 'id'>>({ borrower_name: '', load_date: '', is_returned: false })

// Snackbar
const snackbar = ref(false)
const snackbarText = ref('')
const snackbarColor = ref('success')

// Utility functions
const formatDate = (date: string) => date ? new Date(date).toLocaleDateString() : ''
const showSnackbar = (text: string, color: string = 'success') => {
  snackbarText.value = text
  snackbarColor.value = color
  snackbar.value = true
}

// Centralized API helper
const api = async (endpoint: string, method = 'GET', data?: any) => {
  const options: RequestInit = { method, headers: { 'Content-Type': 'application/json' } }
  if (data) options.body = JSON.stringify({ data })
  const res = await fetch(`http://localhost:1337/api/${endpoint}`, options)
  if (!res.ok) throw new Error(res.statusText)
  try {
    return await res.json()
  } catch {
    return null
  }
}

// Load transactions from Strapi
const loadTransactions = async () => {
  loading.value = true
  try {
    const data = await api('transactions?populate=*')
    transactions.value = (data.data || []).map((t: any) => ({
      id: t.id,
      borrower_name: t.attributes?.borrower_name ?? '',
      load_date: t.attributes?.load_date ?? '',
      is_returned: t.attributes?.is_returned ?? false
      }))
      console.log('Transactions loaded:', transactions.value)
    } catch (err: any) {
    console.error(err)
    showSnackbar(`Failed to load transactions: ${err.message}`, 'error')
  } finally {
    loading.value = false
  }
}

// Open Add Dialog
const openAddDialog = () => {
  editing.value = false
  currentId.value = null
  form.value = { borrower_name: '', load_date: '', is_returned: false }
  dialog.value = true
}

// Edit transaction
const editTransaction = (t: Transaction) => {
  currentId.value = t.id
  form.value = {
    borrower_name: t.borrower_name ?? '',
    load_date: (t.load_date && typeof t.load_date === 'string' ? t.load_date.split('T')[0] : '') ?? '',
    is_returned: t.is_returned ?? false
  }
  editing.value = true
  dialog.value = true
}

// Save transaction (Create/Update)
const saveTransaction = async () => {
  if (!form.value.borrower_name || !form.value.load_date) {
    showSnackbar('Please fill required fields', 'warning')
    return
  }

  saving.value = true
  try {
    const payload = { ...form.value }
    const endpoint = currentId.value ? `transactions/${currentId.value}` : 'transactions'
    const method = currentId.value ? 'PUT' : 'POST'
    const resData = await api(endpoint, method, payload)

    if (currentId.value) {
      // Update locally
      const idx = transactions.value.findIndex(t => t.id === currentId.value)
      if (idx !== -1) transactions.value[idx] = { id: currentId.value, ...payload }
      showSnackbar('Transaction updated!')
    } else {
      // Add locally
      const newId = resData.data?.id ?? Date.now() // fallback in case Strapi doesn't return id
      transactions.value.push({ id: newId, ...payload })
      showSnackbar('Transaction added!')
    }

    closeDialog()
  } catch (err: any) {
    console.error(err)
    // Mock data for demo
    transactions.value = [
      { id: 1, borrower_name: 'John Doe', load_date: '2023-12-01', is_returned: false },
      { id: 2, borrower_name: 'Jane Smith', load_date: '2023-12-02', is_returned: true },
    ]
    showSnackbar(`Failed to load: ${err.message}. Loaded mock data.`, 'warning')
  } finally {
    saving.value = false
  }
}

// Delete transaction
const deleteTransaction = async (item: Transaction) => {
  if (!confirm('Are you sure you want to delete this transaction?')) return
  try {
    await api(`transactions/${item.id}`, 'DELETE')
    transactions.value = transactions.value.filter(t => t.id !== item.id)
    showSnackbar('Transaction deleted!')
  } catch (err: any) {
    console.error(err)
    showSnackbar(`Failed to delete: ${err.message}`, 'error')
  }
}

// Close dialog
const closeDialog = () => {
  dialog.value = false
  editing.value = false
  currentId.value = null
  form.value = { borrower_name: '', load_date: '', is_returned: false }
}

// Load on mount
onMounted(loadTransactions)
</script>
