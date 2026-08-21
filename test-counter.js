// test-counter.js
async function runTest(mode) {
  console.log(`\n⚡ [กำลังทดสอบโหมด: ${mode}] ส่ง 50 Requests พร้อมกัน...`);

  // ยิงพร้อมกัน 50 ครั้ง
  const requests = Array.from({ length: 50 }, () =>
    fetch(`http://127.0.0.1:3000/students/1/view-${mode}`, {
      method: 'POST',
    }).then((res) => res.json())
  );

  await Promise.all(requests);
  console.log(`🏁 ส่งครบ 50 Requests เรียบร้อย`);
}

async function main() {
  console.log('--- เริ่มการทดสอบ Atomic Counter ---');
  await runTest('safe');
  console.log('👉 ให้ไปเช็คค่าใน Redis ด้วยคำสั่ง: docker exec -it redis redis-cli get app:student:1:views');
}

main();