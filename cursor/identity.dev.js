// Runtime copy of the simulated local viewer. identity.ts imports this path.
// The published app never reads it. Do not put a real person's identity here.

export const DEV_VIEWER = {
  sub: "user:dev",
  email: "dev@example.com",
  name: "Dev Viewer",
  teamId: 1,
  teamRole: "admin",
};
