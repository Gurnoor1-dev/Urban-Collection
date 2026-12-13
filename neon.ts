import { defineConfig } from '@neon/config/v1';
export default defineConfig({
  auth: true,
  aiGateway: true,
  preview: { realtime: true },
  functions: {
    storeops: {
      name: 'Urban Collection Store Operations',
      source: './functions/storeops/index.ts',
      env: {
        RAZORPAY_KEY_ID: { value: process.env.RAZORPAY_KEY_ID, required: false },
        RAZORPAY_KEY_SECRET: { value: process.env.RAZORPAY_KEY_SECRET, required: false },
      },
    },
  },
  branch: (branch) => branch.isDefault ? {} : (!branch.exists ? { ttl: '7d' } : {}),
});
