import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  // 저장소 이름을 경로로 설정합니다.
  base: "/hidccombex2026/", 
  plugins: [react()],
})