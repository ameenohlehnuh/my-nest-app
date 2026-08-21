// test-stampede.js
async function runStampedeTest(mode) {
  console.log(`⚡ เริ่มยิง 10 Requests พร้อมกันไปที่ /students/report/${mode}...`);

  const requests = Array.from({ length: 10 }, (_, i) =>
    fetch(`http://127.0.0.1:3000/students/report/${mode}`)
      .then((res) => res.json())
      .then((data) => console.log(`  [Req ${i + 1}] ตอบกลับแล้ว`))
      .catch((err) => console.error(`  [Req ${i + 1}] Error:`, err.message))
  );

  await Promise.all(requests);
  console.log(`🏁 ทดสอบโหมด ${mode} เสร็จสิ้น\n`);
}

async function start() {
  // 1. ทดสอบแบบ Unsafe ก่อน
  await runStampedeTest('unsafe');

  // รอ 3 วินาที
  await new Promise((r) => setTimeout(r, 3000));

  // 2. ทดสอบแบบ Safe
  await runStampedeTest('safe');
}

start();