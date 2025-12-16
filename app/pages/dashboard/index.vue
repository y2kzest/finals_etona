<template>
  <v-container>
    <v-row>
      <v-col cols="12">
        <v-card>
          <v-card-title>Bar Graph</v-card-title>
          <v-card-text>
            <div class="bar-chart">
              <div class="bar-container">
                <div class="bar bar1" style="height: 75px;"></div>
                <div class="label">Item 1</div>
              </div>
              <div class="bar-container">
                <div class="bar bar2" style="height: 120px;"></div>
                <div class="label">Item 2</div>
              </div>
              <div class="bar-container">
                <div class="bar bar3" style="height: 90px;"></div>
                <div class="label">Item 3</div>
              </div>
              <div class="bar-container">
                <div class="bar bar4" style="height: 135px;"></div>
                <div class="label">Item 4</div>
              </div>
              <div class="bar-container">
                <div class="bar bar5" style="height: 105px;"></div>
                <div class="label">Item 5</div>
              </div>
            </div>
          </v-card-text>
        </v-card>
      </v-col>
    </v-row>
    <v-row>
      <v-col cols="12">
        <v-card>
          <v-card-title>Table</v-card-title>
          <v-data-table :headers="headers" :items="items" density="compact"></v-data-table>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
const headers = [
  { title: 'Name', key: 'name' },
  { title: 'Value', key: 'value' },
  { title: 'Status', key: 'status' },
];

const items = [
  { name: 'Item 1', value: 50, status: 'Active' },
  { name: 'Item 2', value: 80, status: 'Inactive' },
  { name: 'Item 3', value: 60, status: 'Active' },
  { name: 'Item 4', value: 90, status: 'Active' },
  { name: 'Item 5', value: 70, status: 'Inactive' },
];
</script>

<style scoped>
.bar-chart {
  display: flex;
  align-items: end;
  justify-content: space-around;
  height: 200px;
  margin-top: 20px;
  padding: 20px;
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  border-radius: 12px;
  box-shadow: inset 0 2px 4px rgba(0,0,0,0.1);
}

.bar-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 60px;
}

.bar {
  width: 100%;
  border-radius: 8px 8px 0 0;
  transition: all 0.3s ease;
  position: relative;
  box-shadow: 0 4px 8px rgba(0,0,0,0.2);
}

.bar:hover {
  transform: scaleY(1.05);
  box-shadow: 0 6px 12px rgba(0,0,0,0.3);
}

.bar1 {
  background: linear-gradient(180deg, #ff6b6b, #ee5a52);
}

.bar2 {
  background: linear-gradient(180deg, #4ecdc4, #44a08d);
}

.bar3 {
  background: linear-gradient(180deg, #45b7d1, #96c93d);
}

.bar4 {
  background: linear-gradient(180deg, #f9ca24, #f0932b);
}

.bar5 {
  background: linear-gradient(180deg, #6c5ce7, #a29bfe);
}

.label {
  margin-top: 10px;
  font-size: 14px;
  font-weight: 500;
  color: #333;
  text-align: center;
}
</style>
