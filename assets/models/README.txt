DRISHTI 3D Models Folder
========================
Place Akshansh's .glb files here when ready.

Required files (16 total):

KAI LOCKET (9 files):
  kai_assembled.glb      — full locket showcase model
  kai_casing.glb         — outer shell (front + back)
  kai_camera.glb         — camera module
  kai_mic.glb            — INMP441 microphone
  kai_display.glb        — SPI display
  kai_battery.glb        — LiPo battery
  kai_speaker.glb        — bone conduction speaker
  kai_pizero.glb         — Pi Zero 2WH board
  kai_chain.glb          — chain attachment

GLOVES (8 files):
  glove_left_assembled.glb   — full left glove
  glove_right_assembled.glb  — full right glove
  glove_palm.glb             — palm component
  glove_fingers.glb          — 4 finger group
  glove_esp32.glb            — ESP32 module
  glove_ads1115.glb          — ADS1115 ADC
  glove_mpu6050.glb          — MPU6050 gyro
  glove_flex.glb             — flex sensor (4 instances will be made in code)
  glove_battery.glb          — LiPo battery

After placing files:
1. Search for 'SWAP TO REAL MODELS' in three-scene.js
2. Uncomment the GLTFLoader block
3. Comment out the geometry primitive section
4. Reload — models render with real geometry
