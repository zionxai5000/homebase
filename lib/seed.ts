import type { SqliteDb } from "@/lib/db";
import { DEVOTIONS, LESSONS, PODS } from "@/lib/catalog";
import { addDays, chicagoISO, focusWeekStart, recentSchoolDays } from "@/lib/time";

export function seedDatabase(db: SqliteDb) {
  const now = new Date().toISOString();
  const today = chicagoISO();
  const focus = focusWeekStart(today);
  const prev = addDays(focus, -7);

  seedCatalog(db);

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
    ["p_miriam_now_a", "child_miriam", "CIV-G5-U1-L02", focus, 1, "planned", 0, "Stay for the writing after the sort."],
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
        miriamOut ? "Dentist in the morning." : "",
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
    "Ruth found leaf, lamp, and lemon on labels. We stopped after three. She was still smiling.",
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
    "Caleb built 37 as three tens and seven ones with paper strips, then built 73 and explained the difference.",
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
    "Miriam explained why a city would grow by a river, then asked what our block shares. We did not finish the thought. That is fine.",
    null,
    null,
  );

  db.prepare(
    `INSERT INTO coach_messages (id, family_id, role, body, created_at) VALUES (?, ?, ?, ?, ?)`,
  ).run(
    "coach_seed",
    "fam_hale",
    "assistant",
    "June, the week is short on purpose. Ruth starts Monday with fair shares. Caleb still owes the fraction quiz from last week. Miriam's citizenship conversation is waiting; the writing after the sort is the real work. Begin with whichever child is ready. Leave the rest.",
    now,
  );
}

/** Lessons and devotions come from the catalog. Safe to run on every open. */
export function seedCatalog(db: SqliteDb) {
  const cols = [
    "title", "subject", "record_subjects", "grade", "minutes", "approaches", "age_band",
    "objectives", "video_id", "video_title", "video_credit", "worksheet", "parent_note", "quiz",
    "wisdom_title", "wisdom_body", "wisdom_verse",
  ];
  const upsertLesson = db.prepare(`INSERT INTO lessons (id, ${cols.join(", ")})
    VALUES (${["?", ...cols.map(() => "?")].join(", ")})
    ON CONFLICT(id) DO UPDATE SET ${cols.map((col) => `${col} = excluded.${col}`).join(", ")}`);
  for (const lesson of LESSONS) {
    upsertLesson.run(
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
  const upsertDevotion = db.prepare(
    `INSERT INTO devotions (weekday, title, reference, verse, body, lesson_ids) VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(weekday) DO UPDATE SET title = excluded.title, reference = excluded.reference,
       verse = excluded.verse, body = excluded.body, lesson_ids = excluded.lesson_ids`,
  );
  for (const devotion of DEVOTIONS) {
    upsertDevotion.run(
      devotion.weekday,
      devotion.title,
      devotion.reference,
      devotion.verse,
      devotion.body,
      JSON.stringify(devotion.lessonIds),
    );
  }
}

const TOUR_READING: [string, string, string, string, string, string][] = [
  ["read_ruth_1", "child_ruth", "Frog and Toad Are Friends", "Arnold Lobel", "read-aloud", "She asked for the swimming story twice."],
  ["read_caleb_1", "child_caleb", "Charlotte’s Web", "E. B. White", "finished", "Read on his own, two chapters a night."],
  ["read_caleb_2", "child_caleb", "The Boxcar Children", "Gertrude Chandler Warner", "reading", ""],
  ["read_miriam_1", "child_miriam", "Little Britches", "Ralph Moody", "finished", "Talked about work and fairness at dinner."],
  ["read_miriam_2", "child_miriam", "The Hiding Place", "Corrie ten Boom", "reading", "Reading with Mom, a chapter at a time."],
];

/**
 * Runs on every open of an existing house. It never deletes a family's own
 * rows: it refreshes the shelf and tidies the tour family's wording.
 */
export function migrateHouse(db: SqliteDb) {
  seedCatalog(db);
  const tour = db.prepare("SELECT id FROM families WHERE id = ?").get("fam_hale");
  if (!tour) return;
  const fix = db.prepare("UPDATE portfolio SET body = ? WHERE id = ? AND body LIKE 'Sample note.%'");
  fix.run("Ruth found leaf, lamp, and lemon on labels. We stopped after three. She was still smiling.", "port_ruth");
  fix.run("Caleb built 37 as three tens and seven ones with paper strips, then built 73 and explained the difference.", "port_caleb");
  fix.run(
    "Miriam explained why a city would grow by a river, then asked what our block shares. We did not finish the thought. That is fine.",
    "port_miriam",
  );
  db.prepare("UPDATE attendance SET note = 'Dentist in the morning.' WHERE note = 'Dentist in the morning. Sample parent note.'").run();
  db.prepare("UPDATE plan_items SET note = 'Stay for the writing after the sort.' WHERE note = 'The video is young. Stay for the writing.'").run();
  const addReading = db.prepare(
    `INSERT OR IGNORE INTO reading_log (id, child_id, title, author, status, note, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)`,
  );
  const hasChild = db.prepare("SELECT id FROM children WHERE id = ?");
  const now = new Date().toISOString();
  for (const row of TOUR_READING) {
    if (hasChild.get(row[1])) addReading.run(...row, now);
  }
}
