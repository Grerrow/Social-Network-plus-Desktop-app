<!-- pop up when user loses internet connection -->
 <template>
   <div v-if="!isOnline" class="offline-popup">
     <p>You are currently offline. Please check your internet connection.</p>
   </div>
    </template>

    <script setup>
import { useConnectionStatus } from '../composables/useConnectionStatus'

const { isOnline } = useConnectionStatus()
</script>

<style scoped>
.offline-popup {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  background-color: #ff4d4f;
  color: white;
  text-align: center;
  padding: 10px;
  z-index: 1000;
}
</style>
