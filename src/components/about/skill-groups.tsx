/** A group of skills, such as "Languages", and the skills in it. */
export type SkillGroup = { name: string; skills: string[] };

/**
 * Renders the skills, in their groups: a mono label, then a pill per skill.
 * @param props The skill groups props.
 * @param props.groups The groups, in order.
 * @returns The list of groups.
 */
export function SkillGroups({ groups }: { groups: SkillGroup[] }) {
  return (
    <ul className="grid grid-cols-[minmax(0,1fr)] gap-8 pt-8 md:grid-cols-2 lg:grid-cols-3 lg:gap-10 lg:pt-10">
      {groups.map((group) => (
        <li key={group.name}>
          <h3 className="font-mono text-eyebrow tracking-[0.08em] text-text-muted uppercase">
            {group.name}
          </h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {group.skills.map((skill) => (
              <li
                key={skill}
                className="rounded-full border border-border-strong px-3 py-1 font-mono text-label-sm"
              >
                {skill}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}
