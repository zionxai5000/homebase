import type { SqliteDb } from "@/lib/db";
import { DEVOTIONS, LESSONS, PODS } from "@/lib/catalog";
import { addDays, chicagoISO, focusWeekStart, recentSchoolDays } from "@/lib/time";

export function seedDatabase(db: SqliteDb) {
  const now = new Date().toISOString();
  const today = chicagoISO();
  const focus = focusWeekStart(today);
  const prev = addDays(focus, -7);

  const insertLesson = db.prepare(`INSERT INTO lessons (
    id, title, subject, record_subjects, grade, minutes, approaches, age_band,
    objectives, video_id, video_title, video_credit, worksheet, parent_note, quiz,
    wisdom_title, wisdom_body, wisdom_verse
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);

  for (const lesson of LESSONS) {
    insertLesson.run(
      lesson.id,
      lesson.title,
      lesson.subject,
      JSON.stringify(lesson.recordSubjects),
      lesson.grade,
      lesson.minutes,
      JSON.stringify(lesson.approaches),
      lesson.ageBand,
      JSON.stringify(lesson.objectives),
      lesson.videoId,
      lesson.videoTitle,
      lesson.videoCredit,
      JSON.stringify(lesson.worksheet),
      lesson.parentNote,
      JSON.stringify(lesson.quiz),
      lesson.wisdomTitle,
      lesson.wisdomBody,
      lesson.wisdomVerse,
    );
  }

  const insertPod = db.prepare(`INSERT INTO pods (
    id, name, neighborhood, city, ages, days, meeting, size_label, open_spots, approach, about, host_note
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  for (const pod of PODS) {
    insertPod.run(
      pod.id,
      pod.name,
      pod.neighborhood,
      pod.city,
      pod.ages,
      pod.days,
      pod.meeting,
      pod.sizeLabel,
      pod.openSpots,
      pod.approach,
      pod.about,
      pod.hostNote,
    );
  }

  const insertDevotion = db.prepare(
    `INSERT INTO devotions (weekday, title, reference, verse, body, lesson_ids) VALUES (?, ?, ?, ?, ?, ?)`,
  );
  for (const devotion of DEVOTIONS) {
    insertDevotion.run(
      devotion.weekday,
      devotion.title,
      devotion.reference,
      devotion.verse,
      devotion.body,
      JSON.stringify(devotion.lessonIds),
    );
  }

  db.prepare(
    `INSERT INTO families (id, email, parent_name, city, created_at, owner_sub) VALUES (?, ?, ?, ?, ?, ?)`,
  ).run("fam_hale", "june.hale@demo.homebase.test", "June Hale", "Dallas, Texas", now, "user:dev");

  const insertChild = db.prepare(
    `INSERT INTO children (id, family_id, name, age, grade, learning_style, approach, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  insertChild.run(
    "child_ruth",
    "fam_hale",
    "Ruth Hale",
    6,
    "Kindergarten",
    "Songs, hands, and short bursts",
    "montessori",
    now,
  );
  insertChild.run(
    "child_caleb",
    "fam_hale",
    "Caleb Hale",
    9,
    "Grade 3",
    "Builds something, then explains it",
    "project",
    now,
  );
  insertChild.run(
    "child_miriam",
    "fam_hale",
    "Miriam Hale",
    13,
    "Grade 7",
    "Reads slowly and likes a discussion",
    "classical",
    now,
  );

  const insertPlan = db.prepare(
    `INSERT INTO plan_items (id, child_id, lesson_id, week_start, day_index, status, sort, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const plans: [string, string, string, string, number, string, number, string][] = [
    ["p_ruth_prev", "child_ruth", "READ-K-U1-L03", prev, 2, "done", 0, "Finished on Wednesday. She found L words on a cereal box."],
    ["p_caleb_prev_a", "child_caleb", "MATH-G3-U1-L02", prev, 0, "done", 0, "Built the tens city. Count stayed honest."],
    ["p_caleb_prev_b", "child_caleb", "MATH-G3-U2-L04", prev, 4, "planned", 1, "Still open. The quiz was not finished."],
    ["p_miriam_prev_a", "child_miriam", "HIST-G6-U1-L02", prev, 1, "done", 0, "She retold the river story at dinner."],
    ["p_miriam_prev_b", "child_miriam", "CIV-G5-U1-L02", prev, 3, "planned", 1, "Still open. Dentist morning, then the day got away."],
    ["p_ruth_now_a", "child_ruth", "MATH-G2-U3-L01", focus, 0, "planned", 0, "Monday. Use a real snack."],
    ["p_ruth_now_b", "child_ruth", "READ-K-U1-L03", focus, 2, "planned", 1, "Wednesday review. Keep it short."],
    ["p_caleb_now_a", "child_caleb", "MATH-G3-U2-L04", focus, 1, "planned", 0, "Carry the fraction lesson to Tuesday."],
    ["p_caleb_now_b", "child_caleb", "WRITE-G4-U2-L02", focus, 3, "planned", 1, "A real thank-you, not a practice name."],
    ["p_miriam_now_a", "child_miriam", "CIV-G5-U1-L02", focus, 1, "planned", 0, "The video is young. Stay for the writing."],
    ["p_miriam_now_b", "child_miriam", "SCI-G5-U2-L01", focus, 3, "planned", 1, "Thursday. One real plant."],
  ];
  for (const row of plans) insertPlan.run(...row);

  const schoolDays = recentSchoolDays(today, 10);
  const absent = addDays(prev, 3);
  const insertAttendance = db.prepare(
    `INSERT INTO attendance (id, child_id, day, present, note) VALUES (?, ?, ?, ?, ?)`,
  );
  for (const childId of ["child_ruth", "child_caleb", "child_miriam"]) {
    schoolDays.forEach((day, index) => {
      const miriamOut = childId === "child_miriam" && day === absent;
      insertAttendance.run(
        `att_${childId}_${index}`,
        childId,
        day,
        miriamOut ? 0 : 1,
        miriamOut ? "Dentist in the morning. Sample parent note." : "",
      );
    });
  }

  const insertLog = db.prepare(
    `INSERT INTO subject_logs (id, child_id, day, subject, minutes, note, lesson_id) VALUES (?, ?, ?, ?, ?, ?, ?)`,
  );
  const wed = addDays(prev, 2);
  const mon = prev;
  const tue = addDays(prev, 1);
  insertLog.run("log_ruth_r", "child_ruth", wed, "Reading", 20, "Letter L lesson.", "READ-K-U1-L03");
  insertLog.run("log_ruth_s", "child_ruth", wed, "Spelling", 10, "lap, lip, log.", "READ-K-U1-L03");
  insertLog.run("log_caleb_m", "child_caleb", mon, "Mathematics", 30, "Place value, built with paper strips.", "MATH-G3-U1-L02");
  insertLog.run("log_miriam_h", "child_miriam", tue, "History", 40, "Rivers and cities.", "HIST-G6-U1-L02");
  insertLog.run("log_miriam_c", "child_miriam", tue, "Good citizenship", 15, "Talked about fairness in a city.", "HIST-G6-U1-L02");

  const insertProgress = db.prepare(
    `INSERT INTO subject_progress (child_id, subject, status) VALUES (?, ?, ?)`,
  );
  const progress: [string, string, string][] = [
    ["child_ruth", "Reading", "ready"],
    ["child_ruth", "Spelling", "steady"],
    ["child_ruth", "Mathematics", "another-look"],
    ["child_caleb", "Mathematics", "steady"],
    ["child_caleb", "Writing", "another-look"],
    ["child_miriam", "History", "ready"],
    ["child_miriam", "Good citizenship", "another-look"],
    ["child_miriam", "Science", "steady"],
  ];
  for (const row of progress) insertProgress.run(...row);

  db.prepare(
    `INSERT INTO portfolio (id, child_id, created_at, kind, title, body, file_name, content_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    "port_ruth",
    "child_ruth",
    `${wed}T15:00:00.000Z`,
    "note",
    "L words at the store",
    "Sample note. Ruth found leaf, lamp, and lemon on labels. We stopped after three. She was still smiling.",
    null,
    null,
  );
  db.prepare(
    `INSERT INTO portfolio (id, child_id, created_at, kind, title, body, file_name, content_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    "port_caleb",
    "child_caleb",
    `${mon}T16:00:00.000Z`,
    "note",
    "Tens city",
    "Sample note. Caleb built 37 as three tens and seven ones with paper strips. Not a photograph, and not real schoolwork.",
    null,
    null,
  );
  db.prepare(
    `INSERT INTO portfolio (id, child_id, created_at, kind, title, body, file_name, content_type) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).run(
    "port_miriam",
    "child_miriam",
    `${tue}T18:30:00.000Z`,
    "note",
    "Dinner retelling",
    "Sample note. Miriam explained why a city would grow by a river, then asked what our block shares. We did not finish the thought. That is fine.",
    null,
    null,
  );

  db.prepare(
    `INSERT INTO coach_messages (id, family_id, role, body, created_at) VALUES (?, ?, ?, ?, ?)`,
  ).run(
    "coach_seed",
    "fam_hale",
    "assistant",
    "June, the week is short on purpose. Ruth starts Monday with fair shares. Caleb still owes the fraction quiz from last week. Miriam's citizenship conversation is waiting, and the video is younger than she is, so stay for the writing after it. Begin with whichever child is ready. Leave the rest.",
    now,
  );
}
