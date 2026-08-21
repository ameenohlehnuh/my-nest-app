// test-lock.js
async function sendJobRequest(workerName) {
  try {
    console.log(`🚀 [${workerName}] ส่งคำขอประมวลผล...`);
    const response = await fetch('http://127.0.0.1:3000/students/1/process-report', {
      method: 'POST',
    });
    const result = await response.json();
    console.log(`📩 [${workerName} ได้รับผล]:`, result);
  } catch (err) {
    console.error(`❌ [${workerName} Error]:`, err.message);
  }
}

async function runTest() {
  console.log('⚡ เริ่มส่งคำขอประมวลผลพร้อมกัน 2 ตัว...');
  await Promise.all([
    sendJobRequest('Worker 1'),
    sendJobRequest('Worker 2'),
  ]);
  console.log('🏁 การทดสอบเสร็จสิ้น');
}

runTest();