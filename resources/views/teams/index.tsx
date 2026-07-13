import Layout from "../layout.js";

interface Props {
  teams: { id: number; name: string }[];
  current: number | null;
  projects: { id: number; name: string }[];
  invitations: { id: number; email: string; role: string }[];
}

export default function Teams({ teams, current, projects, invitations }: Props) {
  return (
    <Layout title="Teams">
      <main class="kc-page kc-page-mid">
        <span class="kc-watermark" aria-hidden="true">
          Crew
        </span>

        <div class="relative z-10 kc-rise">
          <p class="kc-kicker">Sharing</p>
          <h1 class="kc-display mt-2 text-[clamp(2.4rem,5vw,3.75rem)]">Teams</h1>
          <span class="kc-rule" aria-hidden="true" />
          <p class="mt-4 text-[var(--color-muted)]">
            Personal by default. Create a team when you need to share sites.
          </p>
        </div>

        <section class="relative z-10 kc-rise kc-rise-delay-1 mt-10">
          <div class="kc-section-label">
            <h2 class="kc-display text-xl">Your teams</h2>
          </div>
          <ul class="kc-list">
            {teams.map((team) => (
              <li class="flex items-center justify-between gap-3 px-5 py-3.5">
                <span class="font-medium">
                  {team.name}
                  {team.id === current ? (
                    <span class="ml-2 kc-badge kc-badge-pro">current</span>
                  ) : null}
                </span>
                {team.id !== current && (
                  <form method="post" action="/teams/switch">
                    <input type="hidden" name="team_id" value={String(team.id)} />
                    <button class="kc-btn kc-btn-ghost" type="submit">
                      Switch
                    </button>
                  </form>
                )}
              </li>
            ))}
          </ul>

          <form method="post" action="/teams" class="mt-4 flex flex-wrap gap-2">
            <input class="kc-input max-w-xs flex-1" name="name" placeholder="New team name" required />
            <button class="kc-btn kc-btn-primary" type="submit">
              Create
            </button>
          </form>
        </section>

        <section class="relative z-10 kc-rise kc-rise-delay-2 mt-12">
          <div class="kc-section-label">
            <h2 class="kc-display text-xl">Projects in this team</h2>
          </div>
          <p class="mb-4 text-sm text-[var(--color-muted)]">
            Scoped automatically — another team’s project isn’t hidden, it’s a 404.
          </p>
          <ul class="kc-list">
            {projects.length === 0 ? (
              <li class="px-5 py-6 text-sm text-[var(--color-muted)]">No projects listed.</li>
            ) : (
              projects.map((project) => (
                <li class="px-5 py-3.5 font-medium">{project.name}</li>
              ))
            )}
          </ul>
          <form method="post" action="/projects" class="mt-4 flex flex-wrap gap-2">
            <input class="kc-input max-w-xs flex-1" name="name" placeholder="New project" required />
            <button class="kc-btn kc-btn-ghost" type="submit">
              Add
            </button>
          </form>
        </section>

        <section class="relative z-10 kc-rise kc-rise-delay-3 mt-12">
          <div class="kc-section-label">
            <h2 class="kc-display text-xl">Invitations</h2>
          </div>
          <ul class="kc-list">
            {invitations.length === 0 ? (
              <li class="px-5 py-6 text-sm text-[var(--color-muted)]">No pending invitations.</li>
            ) : (
              invitations.map((invitation) => (
                <li class="px-5 py-3.5 text-sm">
                  {invitation.email} · <span class="kc-badge">{invitation.role}</span>
                </li>
              ))
            )}
          </ul>
          <form method="post" action="/teams/invite" class="mt-4 flex flex-wrap gap-2">
            <input
              class="kc-input max-w-xs flex-1"
              type="email"
              name="email"
              placeholder="Email"
              required
            />
            <select class="kc-select w-auto" name="role">
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
            <button class="kc-btn kc-btn-primary" type="submit">
              Invite
            </button>
          </form>
        </section>
      </main>
    </Layout>
  );
}
