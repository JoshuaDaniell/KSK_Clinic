import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../app.js';
import { env } from '../config/env.js';
import { initializeDatabase } from '../db/init.js';
import { pool, query } from '../db/pool.js';

async function runTests() {
  await initializeDatabase();
  const app = createApp();
  const server = http.createServer(app);

  await new Promise<void>((resolve) => {
    server.listen(0, '127.0.0.1', () => resolve());
  });

  const address = server.address();
  if (!address || typeof address === 'string') {
    throw new Error('Failed to bind test HTTP server');
  }
  const baseUrl = `http://127.0.0.1:${address.port}/api`;

  let createdDoctorId: number | null = null;
  const createdAppointmentIds: number[] = [];

  try {
    // 1. Departments endpoint returns all 14 departments
    const deptRes = await fetch(`${baseUrl}/departments`);
    assert.equal(deptRes.status, 200);
    const deptBody = (await deptRes.json()) as { departments: Array<{ id: number; slug: string }> };
    assert.equal(deptBody.departments.length, 14);
    const orthoDept = deptBody.departments.find((d) => d.slug === 'orthopedics');
    assert.ok(orthoDept, 'Orthopedics department must exist');

    // 2. Public endpoint must NOT expose patient appointments
    const publicListRes = await fetch(`${baseUrl}/appointments`);
    assert.equal(publicListRes.status, 401);

    // 3. Admin login
    const loginRes = await fetch(`${baseUrl}/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: env.ADMIN_DEFAULT_EMAIL,
        password: env.ADMIN_DEFAULT_PASSWORD,
      }),
    });
    assert.equal(loginRes.status, 200);
    const { token: adminToken } = (await loginRes.json()) as { token: string };
    assert.ok(adminToken);

    // 4. Create temporary verification doctor & Morning/Evening availability
    const docRes = await fetch(`${baseUrl}/admin/doctors`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        departmentId: orthoDept.id,
        fullName: 'Integration Verification Specialist',
        qualifications: 'MBBS, MS (Ortho)',
        speciality: 'Orthopaedic Evaluation',
        consultationFee: 500,
      }),
    });
    assert.equal(docRes.status, 201);
    const { doctor } = (await docRes.json()) as { doctor: { id: number } };
    createdDoctorId = doctor.id;

    // Pick tomorrow's date in IST so slots are never in the past
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const tomorrowDate = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(tomorrow);
    const [y, m, d] = tomorrowDate.split('-').map(Number);
    const tomorrowDay = new Date(Date.UTC(y, m - 1, d, 12, 0, 0)).getUTCDay();

    const schedRes = await fetch(`${baseUrl}/admin/availability`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({
        departmentId: orthoDept.id,
        doctorId: createdDoctorId,
        daysOfWeek: [tomorrowDay],
        sessionType: 'Morning',
        startTime: '09:00',
        endTime: '10:00',
        slotDurationMinutes: 30,
      }),
    });
    assert.equal(schedRes.status, 201);

    // 5. Query availability
    const availRes = await fetch(
      `${baseUrl}/availability?departmentId=${orthoDept.id}&doctorId=${createdDoctorId}&date=${tomorrowDate}`
    );
    assert.equal(availRes.status, 200);
    const availBody = (await availRes.json()) as {
      morningSlots: Array<{ time: string; available: boolean }>;
    };
    assert.equal(availBody.morningSlots.length, 2);
    assert.equal(availBody.morningSlots[0].available, true);

    // 6. Concurrent double-booking prevention test
    const makeBooking = (mobile: string, name: string) =>
      fetch(`${baseUrl}/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patientFullName: name,
          age: 42,
          gender: 'Male',
          mobileNumber: mobile,
          departmentId: orthoDept.id,
          doctorId: createdDoctorId,
          appointmentDate: tomorrowDate,
          appointmentTime: '09:00',
          reasonForVisit: 'Knee stiffness check',
          consentAccepted: true,
        }),
      });

    const [r1, r2] = await Promise.all([
      makeBooking('9876543210', 'Test Patient One'),
      makeBooking('9876543211', 'Test Patient Two'),
    ]);

    const statuses = [r1.status, r2.status].sort();
    assert.deepEqual(statuses, [201, 409], 'Concurrent booking must allow 1 and reject 1 with 409');

    const winnerRes = r1.status === 201 ? r1 : r2;
    const winnerBody = (await winnerRes.json()) as {
      appointment: { id: number; referenceId: string; status: string };
      receiptToken: string;
    };
    createdAppointmentIds.push(winnerBody.appointment.id);

    // 7. Protected receipt lookup requires token
    const unauthReceipt = await fetch(
      `${baseUrl}/appointments/${winnerBody.appointment.referenceId}`
    );
    assert.equal(unauthReceipt.status, 401);

    const authReceipt = await fetch(
      `${baseUrl}/appointments/${winnerBody.appointment.referenceId}`,
      { headers: { 'x-booking-token': winnerBody.receiptToken } }
    );
    assert.equal(authReceipt.status, 200);

    // 8. Admin confirm + Excel export
    const patchRes = await fetch(`${baseUrl}/appointments/${winnerBody.appointment.id}/status`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${adminToken}`,
      },
      body: JSON.stringify({ status: 'Confirmed', remarks: 'Verified by admin' }),
    });
    assert.equal(patchRes.status, 200);

    const exportRes = await fetch(`${baseUrl}/admin/appointments/export`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(exportRes.status, 200);
    assert.match(exportRes.headers.get('content-type') ?? '', /spreadsheetml/);

    // 9. Patient cancellation frees the slot again
    const winnerMobile = r1.status === 201 ? '9876543210' : '9876543211';
    const cancelRes = await fetch(
      `${baseUrl}/appointments/${winnerBody.appointment.referenceId}/cancel`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-booking-token': winnerBody.receiptToken,
        },
        body: JSON.stringify({ mobileNumber: winnerMobile }),
      }
    );
    assert.equal(cancelRes.status, 200);

    const availAfterCancel = await fetch(
      `${baseUrl}/availability?departmentId=${orthoDept.id}&doctorId=${createdDoctorId}&date=${tomorrowDate}`
    );
    const availAfterBody = (await availAfterCancel.json()) as {
      morningSlots: Array<{ time: string; available: boolean }>;
    };
    assert.equal(availAfterBody.morningSlots[0].available, true);

    console.log('ALL END-TO-END APPOINTMENT API & CONCURRENCY TESTS PASSED!');
  } finally {
    if (createdAppointmentIds.length > 0) {
      await query('DELETE FROM appointments WHERE id = ANY($1::int[])', [createdAppointmentIds]);
    }
    if (createdDoctorId !== null) {
      await query('DELETE FROM doctors WHERE id = $1', [createdDoctorId]);
    }
    await query(
      "DELETE FROM patients WHERE mobile_number IN ('9876543210', '9876543211')"
    );
    server.close();
    await pool.end();
  }
}

runTests().catch((err) => {
  console.error('Integration test failed:', err);
  process.exit(1);
});
