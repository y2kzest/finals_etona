<script setup lang="ts">
import { ref } from 'vue'
import { navigateTo } from '#app'

const token = ref(null)
const drawer = ref(true)

const handleLogout = () => {
  token.value = null
  navigateTo('/')
}
</script>


<template>
  <v-app>
    <v-layout>
      <v-app-bar color="primary" app>
        <v-app-bar-nav-icon @click="drawer = !drawer" />
        <v-toolbar-title>Library Management System</v-toolbar-title>

        <v-spacer />

        <v-btn icon @click="handleLogout" title="Logout">
          <v-icon>mdi-logout</v-icon>
        </v-btn>
      </v-app-bar>

      <v-navigation-drawer v-model="drawer" app>
        <v-list nav>
          <v-list-item
            prepend-icon="mdi-view-dashboard"
            title="Dashboard"
            to="/dashboard"
          />
          <v-list-item
            prepend-icon="mdi-book-multiple"
            title="Books Module"
            to="/books"
          />
          <v-list-item
            prepend-icon="mdi-bookmark-multiple"
            title="Categories"
            to="/categories"
          />
          <v-list-item
            prepend-icon="mdi-history"
            title="Transactions"
            to="/transactions"
          />
        </v-list>
      </v-navigation-drawer>

      <v-main>
        <v-container fluid>
          <slot />
        </v-container>
      </v-main>
    </v-layout>
  </v-app>
</template>
