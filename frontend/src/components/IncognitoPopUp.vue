<template>
  <div v-if="show" class="incognito-popup">
    <p>Cannot send messages while in incognito mode or offline</p>
  </div>
</template>

<script setup>
defineProps({
  show: {
    type: Boolean,
    default: false
  }
})
</script>

<style scoped>
.incognito-popup {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  background-color: #ff9800;
  color: white;
  text-align: center;
  padding: 10px;
  z-index: 1000;
  animation: slideDown 0.3s ease-out;
}

@keyframes slideDown {
  from {
    transform: translateY(-100%);
  }
  to {
    transform: translateY(0);
  }
}

.incognito-popup p {
  margin: 0;
  font-weight: 600;
}
</style>
