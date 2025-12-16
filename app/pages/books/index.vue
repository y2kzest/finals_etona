<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <v-card>
          <v-card-title>Books</v-card-title>
          <v-card-text>
            <v-btn color="primary" @click="openAddDialog" class="mb-4">
              <v-icon left>mdi-plus</v-icon>
              Add Book
            </v-btn>

            <v-data-table
              :headers="headers"
              :items="books"
              item-key="id"
              class="elevation-1"
              :loading="loading"
            >
              <template #item.is_available="{ item }">
                <v-icon v-if="item.is_available" color="success">mdi-check</v-icon>
                <v-icon v-else color="error">mdi-close</v-icon>
              </template>
              <template #item.actions="{ item }">
                <v-btn icon small @click="editBook(item)">
                  <v-icon>mdi-pencil</v-icon>
                </v-btn>
                <v-btn icon small color="error" @click="deleteBook(item)">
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
        <v-card-title>{{ editing ? 'Edit Book' : 'Add Book' }}</v-card-title>
        <v-card-text>
          <v-container>
            <v-text-field v-model="form.title" label="Title" />
            <v-text-field v-model="form.author" label="Author" />
            <v-checkbox v-model="form.is_available" label="Is Available" />
          </v-container>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn text @click="closeDialog">Cancel</v-btn>
          <v-btn color="primary" @click="saveBook" :loading="saving">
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
import { ref, onMounted } from 'vue';

interface Book {
  id: number | string;
  title: string;
  author: string;
  is_available: boolean;
}

type FormBook = Omit<Book, 'id'>;

// Vuetify 3 headers
const headers = [
  { title: 'Title', value: 'title' },
  { title: 'Author', value: 'author' },
  { title: 'Available', value: 'is_available' },
  { title: 'Actions', value: 'actions', sortable: false },
];

const books = ref<Book[]>([]);
const loading = ref(false);
const saving = ref(false);
const editing = ref(false);
const dialog = ref(false);
const currentId = ref<number | string | null>(null);
const form = ref<FormBook>({
  title: '',
  author: '',
  is_available: false,
});

// Snackbar
const snackbar = ref(false);
const snackbarText = ref('');
const snackbarColor = ref('error');


// Fetch books
const fetchBooks = async () => {
  loading.value = true;
  try {
    const apiResponse: any = await $fetch('http://localhost:1337/api/books');
    let dataArray: any[] = [];

    if (Array.isArray(apiResponse)) {
      dataArray = apiResponse;
    } else if (apiResponse.books && Array.isArray(apiResponse.books)) {
      dataArray = apiResponse.books;
    } else if (apiResponse.data && Array.isArray(apiResponse.data)) {
      dataArray = apiResponse.data.map((book: any) => book.attributes || book);
    } else {
      console.error('Unexpected response structure:', apiResponse);
      dataArray = [];
    }

    books.value = dataArray.map((book: any): Book => ({
      id: book.id || book._id,
      title: book.title,
      author: book.author,
      is_available: book.is_available,
    }));
  } catch (error) {
    console.error('Error fetching books:', error);
    // Fallback mock data
    books.value = [
      { id: 1, title: 'Mock Book 1', author: 'Author 1', is_available: true },
      { id: 2, title: 'Mock Book 2', author: 'Author 2', is_available: false },
    ];
  } finally {
    loading.value = false;
  }
};

// Add or update book
const saveBook = async () => {
  if (!form.value.title || !form.value.author) {
    snackbarText.value = 'Please fill required fields';
    snackbarColor.value = 'warning';
    snackbar.value = true;
    return;
  }

  saving.value = true;
  try {
    const data = {
      title: form.value.title,
      author: form.value.author,
      is_available: form.value.is_available,
    };

    console.log('Book Payload:', data);
    console.log('Updating book ID:', currentId.value);

    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    // Temporarily remove auth for testing
    // const token = localStorage.getItem('token');
    // if (token) {
    //   headers.Authorization = `Bearer ${token}`;
    // }
    console.log('Request headers:', headers);

    const response = await fetch(`http://localhost:1337/api/books${currentId.value ? '/' + currentId.value : ''}`, {
      method: currentId.value ? 'PUT' : 'POST',
      headers,
      body: JSON.stringify({ data }),
    });

    // Try to parse JSON body if present
    let responseData: any = null
    try { responseData = await response.json() } catch (e) { responseData = null }

    if (!response.ok) {
      // Provide clearer diagnostics for 404 or unreachable API
      console.error('Book request failed', { status: response.status, url: response.url, body: responseData })
      if (response.status === 404) {
        console.error('Book update 404', { url: response.url, id: currentId.value })
        snackbarText.value = `Update failed: book not found on server (404). Verify book ${currentId.value} exists in Strapi at /api/books/${currentId.value}`
        snackbarColor.value = 'error'
        snackbar.value = true
        // Keep dialog open so user can decide to create manually or cancel
        return
      }
      const msg = responseData?.error?.message || responseData?.message || response.statusText
      throw new Error(`Failed to save book: ${msg}`)
    }

    console.log('Book saved:', responseData)

    snackbarText.value = currentId.value ? 'Updated!' : 'Created!';
    snackbarColor.value = 'success';
    snackbar.value = true;
    dialog.value = false;
    currentId.value = null;
    form.value = { title: '', author: '', is_available: false };
    editing.value = false;
    // Refresh list (use returned id when created)
    await fetchBooks();
  } catch (error) {
    console.error('Save error:', error);
    snackbarText.value = `Failed: ${(error as Error).message}`;
    snackbarColor.value = 'error';
    snackbar.value = true;
  } finally {
    saving.value = false;
  }
};

// Edit book
const editBook = (item: Book) => {
  try {
    currentId.value = item.id;
    form.value = {
      title: item.title,
      author: item.author,
      is_available: item.is_available,
    };
    editing.value = true;
    dialog.value = true;
  } catch (error) {
    console.error('Edit error:', error);
    snackbarText.value = `Failed to load: ${(error as Error).message}`;
    snackbarColor.value = 'error';
    snackbar.value = true;
  }
};

// Delete book
const deleteBook = async (item: Book) => {
  if (confirm('Are you sure you want to delete this book?')) {
    try {
      // Temporarily remove auth for testing
      // const headers: Record<string, string> = {};
      // const token = localStorage.getItem('token');
      // if (token) {
      //   headers.Authorization = `Bearer ${token}`;
      // }

      const res = await fetch(`http://localhost:1337/api/books/${item.id}`, { method: 'DELETE' });
      if (!res.ok) {
        console.error('Delete request failed', { status: res.status, url: res.url })
        if (res.status === 404) {
          snackbarText.value = `API 404 at ${res.url} — check Strapi routes (/api/books)`
          snackbarColor.value = 'error'
          snackbar.value = true
          return
        }
        throw new Error(res.statusText)
      }
      // some APIs return no JSON on delete
      try { await res.json() } catch {}
      await fetchBooks()
    } catch (error) {
      console.error('Error deleting book:', error);
      snackbarText.value = `Failed to delete: ${(error as Error).message}`;
      snackbarColor.value = 'error';
      snackbar.value = true;
    }
  }
};

// Open add dialog
const openAddDialog = () => {
  editing.value = false;
  currentId.value = null;
  form.value = { title: '', author: '', is_available: false };
  dialog.value = true;
};

// Close dialog
const closeDialog = () => {
  dialog.value = false;
  currentId.value = null;
  form.value = { title: '', author: '', is_available: false };
  editing.value = false;
};

// Fetch books on mount
onMounted(() => {
  fetchBooks();
});
</script>
