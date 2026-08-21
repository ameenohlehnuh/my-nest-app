// test-race.js
async function enroll(studentName) {
  try {
    const response = await fetch('http://127.0.0.1:3000/course/1/enroll-unsafe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ studentName }),
    });
    const data = await response.json();
    console.log(`[Response for ${studentName}]:`, data);
  } catch (err) {
    console.error(`[${studentName}] Error:`, err.message);
  }
}

async function runTest() {
  console.log('⚡ เริ่มส่ง 2 Requests พร้อมกัน (Concurrent Requests)...');
  
  // ใช้ Promise.all เพื่อส่งคำขอทั้งสองพร้อมกันในเสี้ยววินาทีเดียวกัน
  await Promise.all([
    enroll('Student A'),
    enroll('Student B'),
  ]);
  
  console.log('🏁 ทำการทดสอบเสร็จสิ้น');
}

runTest();